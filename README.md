# Word City

[![Word Game Bounty](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alucardjajang-droid/word-city-20261204/rank.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/alucardjajang-droid/word-city-20261204/reward.svg)](https://make.fun/bounties/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard)

**Build a city one word at a time.**

Word City is an offline, static golden-hour city-building word game. As a traveling Word Architect, you visit three cities across three days, fulfill open-ended district word requests from a 9-letter rack, raise buildings onto a persistent skyline, and unlock each city's Wonder.

## How to Play

1. Choose or launch a city from the **World Map** (`Sunnyvale`, `Riverton`, or `Mountview`).
2. Each city has **3 districts**. Each district posts an open constraint (for example: *means HAPPY*, *exactly 5 letters*, *has a double letter*, *rhymes with DAY*, *a colour*, *an animal*, *starts with S*, *means BRIGHT*).
3. **Click letter tiles** on the 9-letter rack (or **type on your keyboard**) to spell any matching English word of 3 or more letters.
4. Press **Build Word** (or `Enter`) to raise that district's building onto the golden-hour skyline and earn coins:
   - Base reward: **10 coins** + **2 coins per letter beyond 3**
   - **Clever! bonus (+5 coins)**: words with a double letter or 6+ letters
5. Complete all 3 districts in a city to reveal its **Wonder** and travel to the next city. Unlock all 3 Wonders to earn the **Master Architect** title.

## Cities & Wonders

| Day | City | Theme Accent | Wonder |
| --- | --- | --- | --- |
| 1 | **Sunnyvale** — Sunny Market Town | Warm Amber | The Sun Clock Tower |
| 2 | **Riverton** — River Port City | Harbor Teal | The Great River Bridge |
| 3 | **Mountview** — Mountain City | Dusk Violet | The Sky Observatory |

## Project Structure

- `game/index.html` — Static 4-screen game shell (World Map, Play, City Complete, Master Architect)
- `game/style.css` — Golden-hour layout & animations designed for 1280x720 using system fonts
- `game/words.js` — Built-in English dictionary, 16 constraint types, generous validation, scoring, and guaranteed-solvable 9-letter rack generator
- `game/skyline.js` — Code-drawn inline SVG icons, stylized World Map, 5 building types, 3 city Wonders, and Master Panorama
- `game/app.js` — Interactive game state machine with mouse and keyboard controls
- `main.ts` — Offline stdlib packager that copies `game/` and `screenshots/` to the output directory and writes `dossier.json` (including a `verification` section with the playtest results)
- `screenshots/` — Five 1280x720 PNG screenshots (`01-cover-skyline.png` through `05-master-panorama.png`)
- `scripts/verify_game.mjs` — Automated verification: scoring, validation, rack solvability (3,200 deals), full 3-city playthrough, SVG art renders, screenshot sizes
- `scripts/render_screenshots.py` — PIL renderer for the 5 marketing screenshots (2x supersampling, system Noto fonts)
- `PLAYTEST.md` — Automated playtest and solvability verification notes

## Running Locally

Open `game/index.html` directly in any modern browser, or package the static output with Bun or Node:

```bash
bun main.ts --out ./dist
# or
node main.ts --out ./dist
```

## Verification

Run the automated checks with:

```bash
node scripts/verify_game.mjs
```

Result: 3,200/3,200 racks solvable (100%), full 3-city playthrough completes as Master Architect (136 coins, 9 words, 3/3 Wonders), all 5 screenshots 1280x720 and under 256 KiB. See `PLAYTEST.md` and the `verification` section of `dossier.json` for details.
