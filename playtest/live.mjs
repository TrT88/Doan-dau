// Headless playtest + screenshot capture for Đoán Dấu.
// Uses the same Chrome + puppeteer-core the Hearthwood playtests used.
// Usage: node playtest/live.mjs [--shots-only]
// - starts serve.ts on :8080, loads each ?shot= scene at 1280x720,
// - fails on any console error / pageerror,
// - captures the 4 dossier screenshots into screenshots/,
// - plays a full bot game (start, answer all 10 rounds correctly by
//   clicking the right mark button) and reports FPS.
// Exits non-zero on any failure.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { statSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('/home/hatch/workspace/custom-skills/house-plan-designer/scripts/node_modules/puppeteer-core');
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = '/home/hatch/.chrome-test/chrome-linux64/chrome';
const SHOTS = JSON.parse(readFileSync(join(ROOT, 'shots.json'), 'utf8'));

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function startServer() {
  const server = spawn('node', ['serve.ts'], { cwd: ROOT, stdio: 'ignore' });
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch('http://localhost:8080/');
      if (res.ok) return server;
    } catch { /* not up yet */ }
    await sleep(200);
  }
  throw new Error('server did not start on :8080');
}

function attachErrors(page, label, errors) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`${label} console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`${label} pageerror: ${err.message}`));
}

async function main() {
  const shotsOnly = process.argv.includes('--shots-only');
  const server = await startServer();
  let browser;
  try {
    browser = await puppeteer.launch({
      executablePath: CHROME,
      headless: 'new',
      args: ['--no-sandbox', '--disable-gpu', '--window-size=1280,720'],
    });
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720 });
    const errors = [];
    attachErrors(page, 'page', errors);

    // 1. Each staged shot loads clean and screenshots.
    mkdirSync(join(ROOT, 'screenshots'), { recursive: true });
    for (const shot of SHOTS) {
      await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'networkidle0', timeout: 30000 });
      await sleep(1200);
      const mode = await page.evaluate(() => window.__game.state.mode);
      const expected = { '1-start.jpg': 'title', '2-play.jpg': 'playing', '3-answer.jpg': 'feedback', '4-end.jpg': 'over' }[shot.name];
      check(`shot ${shot.name} mode=${expected}`, mode === expected, `got ${mode}`);
      const path = join(ROOT, 'screenshots', shot.name);
      await page.screenshot({ path, type: 'jpeg', quality: 82 });
      const size = statSync(path).size;
      check(`shot ${shot.name} size ≤256KiB`, size <= 262144, `${Math.round(size / 1024)} KiB`);
    }

    if (!shotsOnly) {
      // 2. Bot play: a full game, all answers correct, via real clicks.
      await page.goto('http://localhost:8080/?seed=7', { waitUntil: 'networkidle0', timeout: 30000 });
      await sleep(600);
      let mode = await page.evaluate(() => window.__game.state.mode);
      check('bot: title shown', mode === 'title', mode);
      await page.click('#startBtn');
      await sleep(400);
      mode = await page.evaluate(() => window.__game.state.mode);
      check('bot: game starts', mode === 'playing', mode);

      for (let round = 0; round < 10; round += 1) {
        const mark = await page.evaluate(() => {
          const s = window.__game.state;
          return s.rounds[s.roundIndex].mark;
        });
        await page.click(`.mark-btn[data-mark="${mark}"]`);
        await sleep(300);
        const fb = await page.evaluate(() => {
          const s = window.__game.state;
          return { mode: s.mode, correct: s.lastResult && s.lastResult.correct, score: s.score };
        });
        check(`bot: round ${round + 1} correct`, fb.mode === 'feedback' && fb.correct === true, JSON.stringify(fb));
        // wait for the auto-advance (2s) into the next round or the end
        await sleep(2300);
        mode = await page.evaluate(() => window.__game.state.mode);
        if (round < 9) check(`bot: round ${round + 2} begins`, mode === 'playing', mode);
      }
      const final = await page.evaluate(() => {
        const s = window.__game.state;
        return { mode: s.mode, correct: s.correct, hearts: s.hearts, score: s.score };
      });
      check('bot: game over, 10/10 correct', final.mode === 'over' && final.correct === 10 && final.hearts === 3, JSON.stringify(final));
      check('bot: score > 1000', final.score > 1000, String(final.score));

      // 3. A wrong answer costs a heart (fresh game, seed 3).
      await page.goto('http://localhost:8080/?seed=3', { waitUntil: 'networkidle0', timeout: 30000 });
      await sleep(500);
      await page.click('#startBtn');
      await sleep(300);
      const wrongMark = await page.evaluate(() => {
        const s = window.__game.state;
        const right = s.rounds[s.roundIndex].mark;
        return right === 'sac' ? 'huyen' : 'sac';
      });
      await page.click(`.mark-btn[data-mark="${wrongMark}"]`);
      await sleep(300);
      const afterWrong = await page.evaluate(() => {
        const s = window.__game.state;
        return { hearts: s.hearts, correct: s.lastResult.correct, mode: s.mode };
      });
      check('bot: wrong answer loses a heart', afterWrong.hearts === 2 && afterWrong.correct === false, JSON.stringify(afterWrong));

      // 4. FPS over 5s on the title screen.
      await page.goto('http://localhost:8080/?shot=start&seed=1', { waitUntil: 'networkidle0', timeout: 30000 });
      await sleep(400);
      const fps = await page.evaluate(async () => {
        let frames = 0;
        const t0 = performance.now();
        await new Promise((resolve) => {
          const tick = () => {
            frames += 1;
            if (performance.now() - t0 < 5000) requestAnimationFrame(tick);
            else resolve();
          };
          requestAnimationFrame(tick);
        });
        return frames / 5;
      });
      check('bot: FPS ≥ 30', fps >= 30, fps.toFixed(1));
    }

    check('no console/page errors', errors.length === 0, errors.slice(0, 5).join(' | '));
    console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
    process.exitCode = failures === 0 ? 0 : 1;
  } finally {
    if (browser) await browser.close();
    server.kill();
  }
}

main().catch((err) => {
  console.error('PLAYTEST CRASH:', err);
  process.exit(1);
});
