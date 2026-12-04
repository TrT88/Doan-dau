// Đoán Dấu — pure game logic (no DOM), so Node can test it headlessly.
// The browser UI in main.js drives this; playtest/simtest.mjs imports it.
import { SINGLE, DOUBLE, COMBINING } from './words.js';

export const ROUNDS_PER_GAME = 10;
export const HEARTS = 3;
export const ROUND_SECONDS = 15;

// Deterministic RNG (mulberry32) so ?seed=N replays the same game.
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(arr, rng) {
  const out = arr.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Render a bare syllable with a tone mark, using a combining character on
// the marked vowel. '' leaves it untouched.
export function applyMark(syllable, vowel, mark) {
  if (!mark) return syllable;
  const combining = COMBINING[mark];
  if (!combining) return syllable;
  return syllable.slice(0, vowel + 1) + combining + syllable.slice(vowel + 1);
}

// The word as the player would spell it with `mark` on the target syllable.
export function guessWord(entry, mark) {
  if (entry.syl === undefined) return applyMark(entry.base, entry.vowel, mark);
  const parts = entry.base.split(' ');
  parts[entry.syl] = applyMark(parts[entry.syl], entry.vowel, mark);
  return parts.join(' ');
}

// Pick the rounds for one game: 6 single-syllable + 4 two-syllable entries,
// no word repeated, shuffled together. Deterministic for a given seed.
export function buildRounds(seed) {
  const rng = makeRng(seed);
  const singles = shuffle(SINGLE, rng).slice(0, 6);
  const doubles = shuffle(DOUBLE, rng).slice(0, 4);
  return shuffle(singles.concat(doubles), rng);
}

// Points for a correct answer: 100 base + time bonus + streak bonus.
export function scoreFor(timeLeftSeconds, streakBefore) {
  return 100 + Math.round(timeLeftSeconds) * 10 + streakBefore * 15;
}

export function rankFor(score, correct, total) {
  if (correct === total) return 'Bậc Thầy Dấu';
  if (score >= 1400) return 'Cao Thủ Dấu';
  if (score >= 1000) return 'Tay Đố Cừ';
  if (score >= 600) return 'Người Chơi Khá';
  if (score >= 300) return 'Tập Sự Đoán Dấu';
  return 'Mới Làm Quen';
}

export function newGame(seed) {
  return {
    seed,
    rounds: buildRounds(seed),
    roundIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correct: 0,
    hearts: HEARTS,
    mode: 'title', // title | playing | feedback | over
    lastResult: null, // { picked, correct, gained, word }
    startedAt: 0,
  };
}

// Apply one answer to the state (pure transition, no timers).
// Returns the updated state; `timeLeft` is seconds left on the clock.
export function answer(state, mark, timeLeft) {
  const entry = state.rounds[state.roundIndex];
  const correct = mark === entry.mark;
  const next = { ...state, mode: 'feedback' };
  if (correct) {
    const gained = scoreFor(timeLeft, state.streak);
    next.score = state.score + gained;
    next.streak = state.streak + 1;
    next.bestStreak = Math.max(state.bestStreak, next.streak);
    next.correct = state.correct + 1;
    next.lastResult = { picked: mark, correct: true, gained, word: entry.word };
  } else {
    next.hearts = state.hearts - 1;
    next.streak = 0;
    next.lastResult = { picked: mark, correct: false, gained: 0, word: entry.word };
  }
  return next;
}

export function nextRound(state) {
  const done = state.roundIndex + 1 >= state.rounds.length;
  const out = state.hearts <= 0;
  if (done || out) return { ...state, mode: 'over' };
  return { ...state, roundIndex: state.roundIndex + 1, mode: 'playing', lastResult: null };
}
