# Đoán Dấu — game design

## Idea

A small, complete Vietnamese word game that fits on one screen. The player
is shown a clue in Vietnamese and a word with its tone mark (*dấu*) missing,
and must pick the right mark from six buttons. The twist is the language
itself: in Vietnamese the mark *is* the meaning, so one bare syllable hides
six different words.

- *ma* — ghost; *má* — mother; *mà* — but; *mả* — grave; *mã* — horse;
  *mạ* — rice seedling.
- *cá* — fish; *cà* — eggplant; *cả* — all.
- *quá* — too much; *quà* — gift; *quả* — fruit; *quạ* — crow.

## Loop

1. Read the clue (*Gợi ý*) and the bare word on the big tile. In
   two-syllable rounds the syllable missing its mark is underlined.
2. Click a mark button (or press 1–6): không dấu, sắc, huyền, hỏi, ngã,
   nặng. The tile immediately shows the word that mark makes.
3. Correct: +100 points, +10 per second left on the 15-second clock, +15
   per step of the current streak. Wrong or timed out: lose one of 3 hearts,
   streak resets.
4. 10 rounds per game (6 one-syllable, 4 two-syllable), drawn from a
   69-word pool (54 one-syllable, 15 two-syllable) with no repeats inside a game. Win by finishing all 10;
   lose when the hearts run out. Final screen gives a rank
   (Bậc Thầy Dấu down to Mới Làm Quen) and saves the best score locally.

## What the screenshots show

- `1-start.jpg` — title screen with the rules.
- `2-play.jpg` — round 3 in progress: clue, bare word *QUA TÁO* with the
  target syllable underlined, six mark buttons, score/hearts/round HUD and
  the timer bar.
- `3-answer.jpg` — feedback moment after a correct answer, showing the
  completed word and the points gained.
- `4-end.jpg` — final results screen with score, rank and best score.

## Tech

Vanilla ES modules + DOM/CSS, no libraries, no network requests, no assets
— every sound is a WebAudio beep generated in code. `?shot=<name>&seed=1`
stages a deterministic scene for screenshots; the game is fully playable
without it. `main.ts` (Node 22, stdlib only) copies `game/` and
`screenshots/` into the output and writes `dossier.json` with the vendored
make.fun helper.

## Verification

- `node playtest/live.mjs` — headless Chrome: all four shots load with no
  console/page errors, bot starts the game, answers rounds by clicking the
  mark buttons, sees feedback, reaches the results screen, ~60 FPS.
- `node playtest/simtest.mjs` — Node-level simulation of full games:
  scoring, streaks, hearts, win/lose paths and the seeded round picker.
