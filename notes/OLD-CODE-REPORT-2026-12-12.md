# Old-code report (2026-12-12, overnight task O)

The game is TDM-first now (plus the new Capture mode). This lists code and assets that only serve old modes or test maps.
**Nothing was deleted.** Each row needs a yes/no from the user first.

Total game JS: ~5.0 MB across 143 files (all files are joined and parsed on every load, so dead code still costs load time).

## Castle Siege / First Castle Strike (fcs)
| File | Size | Notes |
|---|---|---|
| js/28-fcs-build.js | 48 KB | siege view (cores, beams, loot curtain) |
| js/28-fcs-castle.js | 45 KB | code-built castle |
| js/28-fcs-forest.js | 32 KB | castle forest |
| js/15-siege.js | 32 KB | siege rules + siege bots |
| js/02-fcs.js | 29 KB | castle layout data |
| js/02-fcs-data.js | 25 KB | packed castle data (3 lines) |
| js/28-fcs-props.js | 17 KB | castle props |
| js/28-fcs-hall.js | 12 KB | castle hall |
| js/02-fcs-rooms.js, js/02-room-greathall.js | 19 KB | rooms still in code |
| js/12-fcs-bridge.js | 9 KB | bridge breaking |
| assets/maps/fcs-file.glb + .json | 13 MB + 2.5 MB | Map Builder castle |

Siege is still a mode card in the menu ("Castle Siege"). The user's 2026-12-06 focus note says TDM only. Hide the card, or keep it?

## City (old open-world map)
| File | Size |
|---|---|
| js/28-city-build.js | 48 KB |
| js/12-city-dmg.js | 34 KB |
| js/02-city.js | 21 KB |
| js/02-citytest.js | 3 KB |

## Cards / arena (old loadout systems)
| File | Size |
|---|---|
| js/09-cards.js | 17 KB (the 'card' path, off:1) |
| js/72-arena-view.js | 17 KB |
| js/09-arena-sys.js | 7.5 KB |
| js/15-arena.js | 6 KB |

## Paused or old modes still inside shared files
- MODES still lists coop (paused), quid, race, br and imp (js/02-data). Their rule branches live in js/14-mode-rules.js (~10 lines), and their helpers are spread through js/13-enemies.js (dungeon enemies, 171 lines) and other files.
- NOBROOM, RANDOM_MAPS ('castle', 'pitch', 'hogsmeade', 'greathall', 'meadow', 'lake', 'ruins') point at the old maps.

## Test / demo maps (not in MAP_PLAY, so never picked, but they ship with the site)
| Map | GLB |
|---|---|
| shibuya-demo | 37 MB |
| test-elfgate | 14 MB |
| test-elfkit | 8.3 MB |
| elf-demo | 8.1 MB |
| grand-arena | 4.4 MB |
| ruin-demo | 3.7 MB |

These are only downloaded when opened, so they do not slow normal play. They do make the repo and the Pages deploy heavy (~76 MB).

## Suggested order, if the user says yes
1. Hide the Siege card (one line in HMODES). Keep the code.
2. Move the test/demo GLBs out of assets/maps (into a folder that is not deployed).
3. Remove city + cards/arena code, in a separate branch, with a full bot-match run on every map before merging.
4. Siege code last, only if Siege is dropped for good.
