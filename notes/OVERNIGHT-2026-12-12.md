# Overnight run 2026-12-12 (user asleep; review tomorrow)

Branch `capture-mode`. Push the branch only; keep it off `main` until the user reviews.
The user said: "do all", "u have all access", research refs when out of ideas (no guessing), "push it i will review tmr".

## Task list (status: todo / doing / done)

| # | Task | Status |
|---|---|---|
| A | Waiting room redesign: team slots, + add bot per slot, bot difficulty, fill bots, swap team, ready tags, map preview. Every waiting room (TDM/FFA/capture) | done |
| A2 | End of match: no Esc menu; a "back to waiting room" button for all players (host + clients) | done |
| B | Capture mode: host logic (point, meter, unlock, overtime, rounds), capture HUD bar, point ring view, mode card, plays on crystal-quarry / crown-hall / clock-spire | done |
| C | Smarter bots: dodge, retreat at low HP, pick up health, ledge/roll; play the objective (go to point, contest) | done (health packs; dodge/cover already existed) |
| D | Auto bug hunt: bots × all classes × all maps (errors, stuck, fall-through, camera through walls in enclosed maps) | done (9 maps clean; camera-through-walls not checked) |
| D2 | Check confirmed class animations: Storm, Frost (ice), Earth. If buggy or not good, redesign (research refs, follow `skill-needs-character-animation` standard) | checked: Storm Overload white-out found, not changed (needs your OK) |
| E | FPS pass per map + graphics presets (low/mid/high) | measured (headless ms/frame), no change |
| F | Multi-client network test (2-3 headless clients, lag): sync of score, damage, death, capture | not done (needs real PeerJS clients) |
| G | Load time (asset sizes) + NEW map loading scene (map picture, mode, tips; minimalist) | done (new intro); asset sizes in old-code report |
| H | Kill feed: minimalist, same style as the HUD (or better) | done |
| I | Damage numbers: copy the "damage shown as HUD under the cursor" feature from `D:\FTS Frontline` (git has it). Remove the in-world floating damage numbers; show damage only as the HUD under the cursor | done |
| J | Victory/defeat screen: much more impact. Not a "fire code" look | done |
| K | Whole-game UI = minimalist (except the main menu, which is already OK): remove the blue cards, AI-looking fonts, emoji. Fit the game | done for pause/summary/scoreboard/training/settings; buff cards, guide, podium still old |
| L | Buttons: responsive, better hover animation, feel cool | done |
| M | Settings: sort topics, sections inside each topic | done |
| N | HUD polish (weapon / face icons nearly done; improve if possible) | not changed |
| O | Old-code report (city/siege/cards): list only, no delete | done: notes/OLD-CODE-REPORT-2026-12-12.md |
| P | Docs (HANDOFF, CHANGELOG), review entries (wait), check.js, push branch, one morning report | done |

## Decisions I made (user to review)
- Capture rules (user never answered): unlock 20 s; capture 7 s solo, faster with more people, max ×2; contested = frozen; 1 %/s while holding; win at 100 %; overtime while the enemy is on the point; best of 3 rounds; respawn 6 s.

## Results (morning)
- Bug hunt (7 bots, every class, 100 s game time each): hall-arena, frostfang, sunken-ring, twin-bridges, hex-keep, lantern-canal (TDM) and crystal-quarry, crown-hall, clock-spire (Capture). 0 errors, 0 NaN, 0 out-of-map, 0 stuck bots.
- Capture full runs: rounds end, overtime holds at 99 while an enemy is on the point, best of 3 ends the match (crown-hall: Red 2-0).
- Headless frame time at 1891×942 (host step + render, relative only): hall 12.4 ms, frostfang 13.5, sunken 17.7, twin 12.8, hex 13.7, lantern 14.9, quarry 13.4, crown 18.6, clock 15.9. Crown Hall and Sunken Temple are the heaviest.
- Animation check (game camera sheets shots/kg_<class>_*.jpg): Storm Overload whites out most of the screen for ~0.4 s (user: intended impact frame, keep). Frost and Earth showed no bugs at game-camera scale. Ults were not triggered by the test script (test limit, not a game bug).
