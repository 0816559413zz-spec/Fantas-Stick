# Overnight run 2026-12-12 (user asleep; review tomorrow)

Branch `capture-mode`. Push the branch only; keep it off `main` until the user reviews.
The user said: "do all", "u have all access", research refs when out of ideas (no guessing), "push it i will review tmr".

## Task list (status: todo / doing / done)

| # | Task | Status |
|---|---|---|
| A | Waiting room redesign: team slots, + add bot per slot, bot difficulty, fill bots, swap team, ready tags, map preview. Every waiting room (TDM/FFA/capture) | todo |
| A2 | End of match: no Esc menu; a "back to waiting room" button for all players (host + clients) | todo |
| B | Capture mode: host logic (point, meter, unlock, overtime, rounds), capture HUD bar, point ring view, mode card, plays on crystal-quarry / crown-hall / clock-spire | todo |
| C | Smarter bots: dodge, retreat at low HP, pick up health, ledge/roll; play the objective (go to point, contest) | todo |
| D | Auto bug hunt: bots × all classes × all maps (errors, stuck, fall-through, camera through walls in enclosed maps) | todo |
| D2 | Check confirmed class animations: Storm, Frost (ice), Earth. If buggy or not good, redesign (research refs, follow `skill-needs-character-animation` standard) | todo |
| E | FPS pass per map + graphics presets (low/mid/high) | todo |
| F | Multi-client network test (2-3 headless clients, lag): sync of score, damage, death, capture | todo |
| G | Load time (asset sizes) + NEW map loading scene (map picture, mode, tips; minimalist) | todo |
| H | Kill feed: minimalist, same style as the HUD (or better) | todo |
| I | Damage numbers: copy the "damage shown as HUD under the cursor" feature from `D:\FTS Frontline` (git has it). Remove the in-world floating damage numbers; show damage only as the HUD under the cursor | todo |
| J | Victory/defeat screen: much more impact. Not a "fire code" look | todo |
| K | Whole-game UI = minimalist (except the main menu, which is already OK): remove the blue cards, AI-looking fonts, emoji. Fit the game | todo |
| L | Buttons: responsive, better hover animation, feel cool | todo |
| M | Settings: sort topics, sections inside each topic | todo |
| N | HUD polish (weapon / face icons nearly done; improve if possible) | todo |
| O | Old-code report (city/siege/cards): list only, no delete | todo |
| P | Docs (HANDOFF, CHANGELOG), review entries (wait), check.js, push branch, one morning report | todo |

## Decisions I made (user to review)
- Capture rules (user never answered): unlock 20 s; capture 7 s solo, faster with more people, max ×2; contested = frozen; 1 %/s while holding; win at 100 %; overtime while the enemy is on the point; best of 3 rounds; respawn 6 s.
