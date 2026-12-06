# Arena maps (TDM, 5v5 / 6v6) — plan and rules

User 2026-12-06: drop the sand arena look; cover must have a reason to be where it is; study arena maps from class-skill
arena games (Critical Strike on Roblox) and make our own; 4–5 maps, each a different theme; big maps with separate areas that
take time to walk between; some maps with clearly split levels (fight below / fight above).

## What we took from the reference genre (ideas only, our own layouts)
- Islands over a void: falling off is not death, you are thrown back and lose 15 % HP → edges and narrow bridges are risky,
  knock-back skills matter.
- Jump pads: fast routes across gaps / up to high ground.
- Health cubes: small ones off to the side (a detour), one big one in the most exposed spot (risk vs reward). They give
  players a reason to move, so cover is placed around the routes to them.
- Several heights: low centre, middle islands, a few tall perches. High ground is open on top (strong but seen by everyone)
  and is reached by stairs, a jump pad or a grab ledge.

## Systems (code: js/09-arena-sys.js host, js/72-arena-view.js view; Map Builder objects `jpad`, `hpc`, map field `vd`)
| System | Rule (first numbers, tune later) |
|---|---|
| Void | map `vd` = lowest standing height. Falling 6 m under it = thrown back onto the last ground you stood on (arc 3.5 m over it), −15 % max HP |
| Jump pad | `jpad`: Rotation = direction, `dist` m, `up` peak m, `dh` landing higher by m. No walking during the flight |
| Health cube | `hpc`: small +25 % HP, back in 20 s • `big:1` +60 %, back in 45 s |

## Cover rules (every piece needs a job)
1. Break the straight line from a spawn exit to the middle (no shots into the spawn).
2. Guard the walk to each health cube.
3. Give defenders of a high spot something to hide behind only on the side they defend; tops of towers stay open.
4. Long bridges stay bare: they are the fast but exposed route.

## The five maps
| # | Map | Theme | Shape | Status |
|---|---|---|---|---|
| 1 | sky-garden (สวนลอยฟ้า) | floating garden, sea below | spawn islands → forecourt → sunken bowl (big cube), orchard north / tower south, mid flank islands, jump pads over the gaps | built, waiting for review |
| 2 | Frost Temple (วิหารหิมะ) | snow, ice, grey stone | lower ice court vs upper temple terraces all round, bridge over the void in the middle | planned |
| 3 | Arcane Stadium (สนามเวทมนตร์) | stadium, crowd, lights | flat pitch for close fights, raised walkways to the corners, jump pads | planned |
| 4 | Ruined Keep (ซากปราสาทกลางป่า) | forest ruins | broken walls as cover, tall keep in the middle, half indoors | planned |
| 5 | The Pit (หลุมประลอง) | grey stone, torches | fight down in the pit, upper rim fights shoot down | planned |
