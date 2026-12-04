# Word City — Playtest & Verification Note

## How It Was Verified

Run: `node scripts/verify_game.mjs` (deterministic, seeded). All checks passed.

1. **Syntax & Static Hygiene Check**
   - Ran `node --check` on `game/words.js`, `game/skyline.js`, and `game/app.js` (exit code 0).
   - Verified zero external network URLs, zero emojis, and zero `TODO`/`FIXME`/placeholder strings in `game/`.
2. **Rack Solvability Stress Test (3,200 deals)**
   - Tested all 16 constraint types across 200 deterministic seeds each (`3,200` total 9-letter rack deals) using `scripts/verify_game.mjs`.
   - Result: **3,200 / 3,200 racks solvable (100%)**, with a minimum of **2** and an average of **10.82** playable matching dictionary words per rack.
3. **Validation, Generosity, and Scoring Checks**
   - Verified scoring formula: `JOY` (10), `GLAD` (12), `SWIFT` (14), `MERRY` (19 with +5 double-letter Clever!), `BRIGHT` (21 with +5 6-letter Clever!), `BALLOON` (23 with +5 Clever!).
   - Verified generous pattern/length acceptance (e.g., `BREEZED` for double-letter, `ZORBA` for 5-letter) and gentle rejection message (`"Try another word..."`) for mismatches.
4. **Full Start-to-Finish 3-City Playthrough (`seed = 424242`)**
   - **Day 1 — Sunnyvale** (Wonder: *The Sun Clock Tower*, `+45` coins):
     - Market Square (*means HAPPY*) — spelled **`ELATED`** (`+21` Clever!)
     - Lantern Lane (*exactly 5 letters*) — spelled **`LAPSE`** (`+14`)
     - Bell Plaza (*rhymes with DAY*) — spelled **`BAY`** (`+10`)
   - **Day 2 — Riverton** (Wonder: *The Great River Bridge*, `+50` coins):
     - Harbor Quay (*has a double letter*) — spelled **`DOOR`** (`+17` Clever!)
     - Canal Row (*a colour*) — spelled **`COBALT`** (`+21` Clever!)
     - Pier Terrace (*means FAST*) — spelled **`PACE`** (`+12`)
   - **Day 3 — Mountview** (Wonder: *The Sky Observatory*, `+41` coins):
     - Pine Ridge (*an animal*) — spelled **`DONKEY`** (`+21` Clever!)
     - Summit Terrace (*starts with S*) — spelled **`SET`** (`+10`)
     - Starlight Walk (*means BRIGHT*) — spelled **`RAY`** (`+10`)
   - **Final Outcome**: **Master Architect** screen reached (`Total Coins = 136`, `Words Spelled = 9`, `Wonders Unlocked = 3 / 3`, `Clever Bonuses = 4`).
5. **SVG Art Render Checks**
   - Verified `renderWorldMapSvg` names all 3 cities, `renderSkylineSvg` and `renderMasterPanoramaSvg` produce valid SVG.
6. **Packager & Screenshots**
   - Verified `node main.ts --out ./dist` packages `game/`, `screenshots/`, and `dossier.json` cleanly (5 screenshots, 5 game files).
   - Verified all 5 PNGs in `screenshots/` are exact `1280x720` and under `256 KiB` (`110.7 KiB` – `170.7 KiB`).
   - Screenshots were rendered with `scripts/render_screenshots.py` (PIL, 2x supersampling, system Noto fonts) and visually reviewed: cover skyline, play screen, world map, Wonder reveal, and master panorama are all legible and cohesive.
