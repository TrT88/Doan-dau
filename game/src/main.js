// Đoán Dấu — browser UI driver (DOM, no libraries, no network).
// Game logic lives in logic.js; this file renders it and runs the clock.
import { MARKS, SINGLE, DOUBLE } from './words.js';
import {
  ROUNDS_PER_GAME, HEARTS, ROUND_SECONDS,
  newGame, answer, nextRound, guessWord, rankFor,
} from './logic.js';

const screen = document.getElementById('screen');
const statusEl = document.getElementById('status');
const BEST_KEY = 'doan-dau-best';

let state = newGame(1);
let timeLeft = ROUND_SECONDS;
let timerId = null;
let advanceId = null;
let audioCtx = null;

function best() {
  try { return Number(localStorage.getItem(BEST_KEY) || 0); } catch { return 0; }
}
function saveBest(score) {
  try {
    if (score > best()) localStorage.setItem(BEST_KEY, String(score));
  } catch { /* storage unavailable: ignore */ }
}

function beep(kind) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    const notes = kind === 'good' ? [523, 659, 784] : kind === 'bad' ? [196, 147] : [440];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = kind === 'bad' ? 'sawtooth' : 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, audioCtx.currentTime + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + i * 0.09 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + i * 0.09 + 0.22);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + i * 0.09);
      osc.stop(audioCtx.currentTime + i * 0.09 + 0.25);
    });
  } catch { /* audio unavailable: ignore */ }
}

function stopTimer() {
  if (timerId) { clearInterval(timerId); timerId = null; }
}
function stopAdvance() {
  if (advanceId) { clearTimeout(advanceId); advanceId = null; }
}

function heartsHtml() {
  return '♥'.repeat(state.hearts) + '♡'.repeat(Math.max(0, HEARTS - state.hearts));
}

function tileHtml(entry, showMark) {
  // Show the base word; the target syllable is underlined. When showMark is
  // a mark key, render the guessed word instead (feedback).
  if (showMark !== undefined && showMark !== null) {
    const word = guessWord(entry, showMark);
    return `<div class="tile ${state.lastResult && state.lastResult.correct ? 'correct' : 'wrong'}">${escapeHtml(word)}</div>`;
  }
  if (entry.syl === undefined) {
    return `<div class="tile"><span class="target">${escapeHtml(entry.base)}</span></div>`;
  }
  const parts = entry.base.split(' ');
  const html = parts.map((p, i) => (i === entry.syl
    ? `<span class="target">${escapeHtml(p)}</span>`
    : `<span class="other">${escapeHtml(p)}</span>`)).join(' ');
  return `<div class="tile">${html}</div>`;
}

function escapeHtml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function hudHtml() {
  return `<div class="hud">
    <span>Điểm <b id="hud-score">${state.score}</b></span>
    <span class="hearts" id="hud-hearts">${heartsHtml()}</span>
    <span>Vòng <b>${Math.min(state.roundIndex + 1, ROUNDS_PER_GAME)}/${ROUNDS_PER_GAME}</b></span>
  </div>`;
}

function renderTitle() {
  stopTimer(); stopAdvance();
  screen.innerHTML = `<div class="card">
    <div class="rules"><ol>
      <li>Đọc <b>gợi ý</b>, nhìn <b>từ chưa có dấu</b> — ví dụ <b>MA</b>.</li>
      <li>Chọn <b>đúng dấu</b> để được từ hợp với gợi ý: <b>má</b> là mẹ, <b>mà</b> là nhưng, <b>mả</b> là mộ, <b>mã</b> là ngựa, <b>mạ</b> là lúa non.</li>
      <li>Đúng được điểm, càng nhanh càng nhiều; sai mất một tim. Hết 3 tim là thua.</li>
      <li>10 vòng: 6 từ một tiếng, 4 từ hai tiếng. Phím <b>1–6</b> cũng chọn được dấu.</li>
    </ol></div>
    <p class="muted">Kỷ lục của bạn: <b>${best()}</b> điểm</p>
    <button class="big-btn" id="startBtn">Bắt đầu chơi</button>
  </div>`;
  document.getElementById('startBtn').addEventListener('click', startGame);
  statusEl.textContent = 'Đoán Dấu. Bấm Bắt đầu chơi.';
}

function renderPlaying() {
  const entry = state.rounds[state.roundIndex];
  const pct = Math.max(0, (timeLeft / ROUND_SECONDS) * 100);
  screen.innerHTML = `<div class="card">
    ${hudHtml()}
    <div class="timer ${timeLeft <= 5 ? 'low' : ''}"><div id="timer-bar" style="width:${pct}%"></div></div>
    <div class="streak">${state.streak >= 2 ? `🔥 Chuỗi đúng: ${state.streak}` : ''}</div>
    <div class="clue"><span><span class="q">Gợi ý</span>${escapeHtml(entry.clue)}</span></div>
    ${tileHtml(entry)}
    <div class="marks" id="marks">
      ${MARKS.map((m, i) => `<button class="mark-btn" data-mark="${m.key}" data-index="${i}">
        <span class="sample">${m.sample}</span>
        <span class="name">${m.label}</span>
        <span class="key">phím ${i + 1}</span>
      </button>`).join('')}
    </div>
    <div class="feedback" id="feedback"></div>
  </div>`;
  screen.querySelectorAll('.mark-btn').forEach((btn) => {
    btn.addEventListener('click', () => pick(btn.dataset.mark));
  });
  statusEl.textContent = `Vòng ${state.roundIndex + 1}. Gợi ý: ${entry.clue}`;
}

function renderFeedback() {
  const entry = state.rounds[state.roundIndex];
  const r = state.lastResult;
  const pickedWord = r.picked === null ? null : guessWord(entry, r.picked);
  screen.innerHTML = `<div class="card">
    ${hudHtml()}
    <div class="timer"><div style="width:100%"></div></div>
    <div class="clue"><span><span class="q">Gợi ý</span>${escapeHtml(entry.clue)}</span></div>
    ${tileHtml(entry, r.picked === null ? '' : r.picked)}
    <div class="feedback ${r.correct ? 'good' : 'bad'}" id="feedback">
      ${r.correct
        ? `Đúng rồi! +${r.gained} điểm`
        : r.picked === null
          ? `Hết giờ! Đáp án là <span class="word">${escapeHtml(entry.word)}</span>`
          : `Sai rồi — bạn chọn <span class="word">${escapeHtml(pickedWord)}</span>, đáp án là <span class="word">${escapeHtml(entry.word)}</span>`}
    </div>
    <button class="big-btn" id="nextBtn">${state.roundIndex + 1 >= ROUNDS_PER_GAME || state.hearts <= 0 ? 'Xem kết quả' : 'Vòng tiếp theo →'}</button>
  </div>`;
  document.getElementById('nextBtn').addEventListener('click', advance);
  statusEl.textContent = r.correct ? `Đúng. Cộng ${r.gained} điểm.` : `Sai. Đáp án là ${entry.word}.`;
}

function renderOver() {
  saveBest(state.score);
  const won = state.hearts > 0;
  const rank = rankFor(state.score, state.correct, ROUNDS_PER_GAME);
  screen.innerHTML = `<div class="card">
    <h1 style="font-size:32px">${won ? 'Hoàn thành!' : 'Hết tim rồi!'}</h1>
    <div class="rank">${rank}</div>
    <p class="score-line">Điểm của bạn<br><b>${state.score}</b></p>
    <p class="muted">Đúng ${state.correct}/${ROUNDS_PER_GAME} câu · Chuỗi dài nhất ${state.bestStreak} · Kỷ lục ${Math.max(best(), state.score)}</p>
    <button class="big-btn" id="againBtn">Chơi lại</button>
    <button class="big-btn ghost" id="titleBtn">Về màn hình chính</button>
  </div>`;
  document.getElementById('againBtn').addEventListener('click', () => {
    state = newGame((Math.random() * 1e9) | 0);
    startGame();
  });
  document.getElementById('titleBtn').addEventListener('click', () => {
    state = newGame(1);
    renderTitle();
  });
  statusEl.textContent = `Kết thúc. ${state.score} điểm, hạng ${rank}.`;
}

function render() {
  if (state.mode === 'title') renderTitle();
  else if (state.mode === 'playing') renderPlaying();
  else if (state.mode === 'feedback') renderFeedback();
  else renderOver();
}

function startGame() {
  beep('start');
  state.mode = 'playing';
  timeLeft = ROUND_SECONDS;
  render();
  startTimer();
}

function startTimer() {
  stopTimer();
  timerId = setInterval(() => {
    timeLeft = Math.max(0, timeLeft - 0.1);
    const bar = document.getElementById('timer-bar');
    if (bar) bar.style.width = `${(timeLeft / ROUND_SECONDS) * 100}%`;
    const wrap = bar && bar.parentElement;
    if (wrap) wrap.classList.toggle('low', timeLeft <= 5);
    if (timeLeft <= 0) {
      stopTimer();
      pick(null); // timeout counts as a miss
    }
  }, 100);
}

function pick(mark) {
  if (state.mode !== 'playing') return;
  stopTimer();
  state = answer(state, mark, timeLeft);
  beep(state.lastResult.correct ? 'good' : 'bad');
  render();
  advanceId = setTimeout(advance, 2000);
}

function advance() {
  stopAdvance();
  if (state.mode !== 'feedback') return;
  state = nextRound(state);
  if (state.mode === 'playing') {
    timeLeft = ROUND_SECONDS;
    render();
    startTimer();
  } else {
    render();
  }
}

// Keyboard: 1–6 pick a mark, Enter starts / continues.
document.addEventListener('keydown', (e) => {
  if (state.mode === 'playing' && ['1', '2', '3', '4', '5', '6'].includes(e.key)) {
    pick(MARKS[Number(e.key) - 1].key);
  } else if (e.key === 'Enter') {
    if (state.mode === 'title') startGame();
    else if (state.mode === 'feedback') advance();
  }
});

// Deterministic staged scenes for screenshots: ?shot=start|play|answer|end&seed=N
// (the game is fully playable without any query string).
function stageShot(name, seed) {
  state = newGame(seed);
  if (name === 'start') {
    state.mode = 'title';
  } else if (name === 'play') {
    state = answer(state, state.rounds[0].mark, 12);
    state = nextRound(state);
    state = answer(state, state.rounds[1].mark, 9);
    state = nextRound(state);
    state.mode = 'playing';
    timeLeft = 11;
  } else if (name === 'answer') {
    state = answer(state, state.rounds[0].mark, 12);
    state = nextRound(state);
    state = answer(state, state.rounds[1].mark, 8);
    state.mode = 'feedback';
  } else if (name === 'end') {
    // A finished game: 8 correct, 2 wrong, 2 hearts left.
    for (let i = 0; i < 10; i += 1) {
      const entry = state.rounds[state.roundIndex];
      const pickMark = i === 3 || i === 7 ? (entry.mark === 'sac' ? 'huyen' : 'sac') : entry.mark;
      state = answer(state, pickMark, 10 - (i % 5));
      state = nextRound(state);
      if (state.mode === 'over') break;
    }
    state.mode = 'over';
  }
  render();
}

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const shot = params.get('shot');
if (shot) stageShot(shot, seed);
else render();

// Exposed for playtests (mirrors the colony-sim build).
window.__game = {
  get state() { return state; },
  get timeLeft() { return timeLeft; },
  startGame, pick, advance,
  words: { SINGLE, DOUBLE },
};
