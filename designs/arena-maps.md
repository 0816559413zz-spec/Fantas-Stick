# Arena maps (TDM, 5v5 / 6v6) — plan and rules

User 2026-12-06: drop the sand arena look; cover must have a reason to be where it is; study arena maps from class-skill
arena games (Critical Strike on Roblox) and make our own; 4–5 maps, each a different theme; big maps with separate areas that
take time to walk between; some maps with clearly split levels (fight below / fight above).

## What we took from the reference genre (ideas only, our own layouts)
- Islands over a void: falling off is not death, you are thrown back and lose 15 % HP → edges and narrow bridges are risky,
  knock-back skills matter.
- Boosters: straight up to high ground; some high spots have stairs, some are booster-only.
- Health cubes: small ones off to the side (a detour), one big one in the most exposed spot (risk vs reward). They give
  players a reason to move, so cover is placed around the routes to them.
- Several heights: low centre, middle islands, a few tall perches. High ground is open on top (strong but seen by everyone)
  and is reached by stairs, a jump pad or a grab ledge.

## Systems (code: js/09-arena-sys.js host, js/72-arena-view.js view; Map Builder objects `jpad`, `hpc`, map field `vd`)
| System | Rule (first numbers, tune later) |
|---|---|
| Void | map `vd` = lowest standing height. Falling 6 m under it = thrown back onto the last ground you stood on (arc 3.5 m over it), −15 % max HP |
| Booster | `jpad`: shoots you straight up `up` m (user 2026-12-06: up only); you steer onto the high ground in the air. Put it at the foot of a high spot |
| Health cube | `hpc`: small +25 % HP, back in 20 s • `big:1` +60 %, back in 45 s |

## Cover rules (every piece needs a job)
1. Break the straight line from a spawn exit to the middle (no shots into the spawn).
2. Guard the walk to each health cube.
3. Give defenders of a high spot something to hide behind only on the side they defend; tops of towers stay open.
4. Long bridges stay bare: they are the fast but exposed route.

## The five maps
| # | Map | Theme | Shape | Status |
|---|---|---|---|---|
| 1 | hall-arena (ห้องโถงประลอง) | closed hall like class-skill arena games (user pictures 2026-12-07) | v3 140×92 m, 12 m walls with team banners, 6-tier crowd above, plain grey-blue floor (`nosurf`), no balconies. Two watch towers 7 m (north + south-west, booster on the back side only), red two-step terrace 2.4 grab → 4.5 stairs, blue 4.5 platform with a ramp from the floor; small health only on the highest spots (2 tower tops, 2 × 4.5 tops), big in the green centre circle; extra cover round the middle; sides not the same. Top view designs/arena-maps/hall-plan-v3.png, generator tools/map-hall-arena.mjs | built, waiting for review |
| 2 | Frost Temple (วิหารหิมะ) | snow, ice, grey stone | lower ice court vs upper temple terraces all round, bridge over the void in the middle | planned |
| 3 | Arcane Stadium (สนามเวทมนตร์) | stadium, crowd, lights | flat pitch for close fights, raised walkways to the corners, jump pads | planned |
| 4 | Ruined Keep (ซากปราสาทกลางป่า) | forest ruins | broken walls as cover, tall keep in the middle, half indoors | planned |
| 5 | The Pit (หลุมประลอง) | grey stone, torches | fight down in the pit, upper rim fights shoot down | planned |
