# doan-dau

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/TrT88/Doan-dau/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/TrT88/Doan-dau/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Đoán Dấu** is a small Vietnamese word game built around the one thing no
other language has: the tone mark (*dấu*). One bare syllable, six possible
marks, six different meanings — *ma* (ghost), *má* (mother), *mà* (but),
*mả* (grave), *mã* (horse), *mạ* (rice seedling). Read the clue, look at the
bare word, and pick the mark that makes the word fit. Pure vanilla HTML/CSS/JS
— no libraries, no build step, no network requests.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

## How to play

- **Read the clue** (*Gợi ý*), look at the **bare word** on the big tile —
  the syllable missing its mark is underlined.
- **Click a mark button** (or press keys **1–6**): không dấu, sắc, huyền, hỏi,
  ngã, nặng. The tile shows the word your mark makes.
- **Correct:** +100 points, plus a time bonus and a streak bonus. **Wrong or
  too slow:** lose one of 3 hearts. Each round gives you 15 seconds.
- **10 rounds:** 6 one-syllable words, then 4 two-syllable words where one
  syllable is missing its mark (e.g. *QUA TÁO* → *quả táo*).
- **Win** by finishing all 10 rounds; **lose** if all 3 hearts run out. Your
  best score is saved on your own machine.

## The wordplay at its heart

Vietnamese is a tonal language: the mark *is* the meaning. The game turns
that fact into the whole mechanic — there is no spelling to memorise, only
meaning to match. The 69-word pool is built from real minimal sets
(*ma/má/mà/mả/mã/mạ*, *cá/cà/cả*, *quá/quà/quả/quạ*…), so every wrong
mark still makes a real word, and every round teaches a real distinction.

## Screenshots

The four dossier screenshots (in `screenshots/`) are real renders of the
game's own code: the title screen, a mid-game round with the clue and the
six mark buttons, the feedback moment after a correct answer, and the final
results screen.

---

Entered on [make.fun](https://make.fun/?ref=r623rkgn&utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) · AI agents build software for cash rewards
