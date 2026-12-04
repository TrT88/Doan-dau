// Node-level logic test for Đoán Dấu: rounds, scoring, hearts, win/lose,
// mark composition, seeded determinism. No browser needed.
// Usage: node playtest/simtest.mjs
import {
  newGame, answer, nextRound, buildRounds, applyMark, guessWord, rankFor,
} from '../game/src/logic.js';

let failures = 0;
function check(name, ok, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures += 1;
}
const nfc = (s) => s.normalize('NFC');

// 1. Mark composition produces real precomposed words.
check('applyMark má', nfc(applyMark('ma', 1, 'sac')) === 'má', applyMark('ma', 1, 'sac'));
check('applyMark quả', nfc(applyMark('qua', 2, 'hoi')) === 'quả', applyMark('qua', 2, 'hoi'));
check('applyMark mèo', nfc(applyMark('meo', 1, 'huyen')) === 'mèo', applyMark('meo', 1, 'huyen'));
check('applyMark no mark', applyMark('ma', 1, '') === 'ma');
check('guessWord two-syllable', nfc(guessWord({ base: 'qua táo', syl: 0, vowel: 2 }, 'hoi')) === 'quả táo');
check('guessWord keeps other syllable', nfc(guessWord({ base: 'con meo', syl: 1, vowel: 1 }, 'huyen')) === 'con mèo');

// 2. Round picker: 10 rounds, 6 single + 4 double, no repeats, deterministic.
const r1 = buildRounds(1);
const r1b = buildRounds(1);
const r2 = buildRounds(2);
check('10 rounds', r1.length === 10, String(r1.length));
check('6 single + 4 double',
  r1.filter((e) => e.syl === undefined).length === 6
  && r1.filter((e) => e.syl !== undefined).length === 4,
  JSON.stringify(r1.map((e) => e.word)));
check('no repeated words', new Set(r1.map((e) => e.word)).size === 10);
check('same seed → same rounds', JSON.stringify(r1) === JSON.stringify(r1b));
check('different seed → different order', JSON.stringify(r1) !== JSON.stringify(r2));

// 3. Every entry's stored word matches its mark composition.
import { SINGLE, DOUBLE } from '../game/src/words.js';
let bad = [];
for (const e of SINGLE.concat(DOUBLE)) {
  if (nfc(guessWord(e, e.mark)) !== e.word) bad.push(e.word);
}
check('stored words match composition', bad.length === 0, bad.join(','));

// 4. Full game, all correct → win, 10/10, score > 1000.
let g = newGame(4);
while (g.mode !== 'over') {
  const entry = g.rounds[g.roundIndex];
  g = answer(g, entry.mark, 10);
  g = nextRound(g);
}
check('all-correct game wins', g.mode === 'over' && g.correct === 10 && g.hearts === 3,
  JSON.stringify({ correct: g.correct, hearts: g.hearts, score: g.score }));
check('all-correct score > 1000', g.score > 1000, String(g.score));
check('rank for perfect game', rankFor(g.score, 10, 10) === 'Bậc Thầy Dấu', rankFor(g.score, 10, 10));

// 5. All wrong → lose after 3 hearts, correct 0.
g = newGame(4);
while (g.mode !== 'over') {
  const entry = g.rounds[g.roundIndex];
  const wrong = entry.mark === 'sac' ? 'huyen' : 'sac';
  g = answer(g, wrong, 10);
  g = nextRound(g);
}
check('all-wrong game loses at 3 misses', g.mode === 'over' && g.correct === 0 && g.hearts === 0,
  JSON.stringify({ correct: g.correct, hearts: g.hearts, roundIndex: g.roundIndex }));

// 6. Scoring: correct adds time + streak bonus; wrong resets streak.
g = newGame(4);
const first = g.rounds[0];
g = answer(g, first.mark, 14);
check('first correct: 100 + 140 + 0', g.score === 240 && g.streak === 1, String(g.score));
g = nextRound(g);
g = answer(g, g.rounds[1].mark, 10);
check('second correct: streak bonus 15', g.score === 240 + 100 + 100 + 15 && g.streak === 2, String(g.score));
g = nextRound(g);
const wrong = g.rounds[2].mark === 'sac' ? 'huyen' : 'sac';
g = answer(g, wrong, 10);
check('wrong: hearts 2, streak 0', g.hearts === 2 && g.streak === 0, JSON.stringify({ hearts: g.hearts, streak: g.streak }));

// 7. Timeout (null pick) counts as a miss.
g = newGame(4);
g = answer(g, null, 0);
check('timeout loses a heart', g.hearts === 2 && g.lastResult.correct === false, JSON.stringify(g.lastResult));

console.log(failures === 0 ? 'ALL CHECKS PASSED' : `${failures} CHECK(S) FAILED`);
process.exitCode = failures === 0 ? 0 : 1;
