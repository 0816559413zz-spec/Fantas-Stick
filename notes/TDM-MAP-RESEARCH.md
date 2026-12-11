# TDM map research round 2 (2026-12-10): rules for our maps

**Why this round:** the user said all three maps from round 1 (`notes/TDM-MAP-DESIGN.md`) are bad and too small:
- "outside circle sucks, inside not even important"
- Hall Arena and Frostfang are also too small

**How:** three research subagents (theory, case studies of famous maps, mobility/ability games). Their sources are listed at the bottom.

**About the numbers:** studios almost never publish map sizes. Every metre/second figure below is **derived** from our run speed (9.75 m/s, about 11–12 m/s counting dashes). Check them in playtests.

## Why our maps felt small and boring
- We run about 1.7× faster than Overwatch or Valorant. At our speed a 140–200 m map is one fight space, about the size of a ~100 m Overwatch map.
- The playable area was even smaller than the footprint:
  - Hall Arena plays ~168×111 m
  - Frostfang plays ~127×85 m
  - Sunken Ring played as an ~80 m circle
- They were too open. A 75 m charged shot covered half the map, and there was no place to hide or flank.
- The ring was a corridor, not a place: no destination, players circled without meeting, and the centre was "one more room".
- Greybox look: flat coloured boxes, no landmark, no dressing.

## Rules (all maps from now on)
1. **Size by time.**
   - First fight 8–12 s from spawn (path ~100–140 m)
   - Spawn to enemy spawn 25–35 s along the main path
   - Footprint for 4v4/5v5: **260–320 × 160–220 m**, and the whole footprint is playable
   - Bend the paths so the walk is ~1.3× the straight line
2. **Big = 3–5 linked zones of 50–70 m**, each with its own look, height profile and name (callouts). Never one big empty field.
3. **Three lanes, each with a different job:**
   - one close-quarters lane (buildings, tunnels, under bridges)
   - one mid-range lane
   - one high lane
   - Lanes cross every 60–80 m ("fake 3-lane" — Standoff good, Ardennes bad).
4. **No ring.** A perimeter path is cut into segments that end in a room with an exit inward.
5. **The centre is the hub:**
   - shortest link to 3–4 areas
   - big health on a long respawn
   - a timed reward (power orb)
   - contested high ground
   - each team's side has a counter-perch overlooking it
6. **Edges must pay off.** Each edge area has a small health cube, a flank shortcut into the centre, or a perch that sees into the centre. Otherwise cut it.
7. **Every strong position has a counter:** a facing perch at similar height + a back door from below (drop hole, jump pad, ledge chain), and ≥ 3 entrances. Perches have no tall cover on top (Halo 5 Plaza).
8. **Sightlines:**
   - most are 15–40 m
   - 2–4 long lines of 50–75 m from exposed spots
   - nothing over ~80 m without a break within 1–2 s
   - no spot sees the whole map or more than one lane's choke
9. **Cover rhythm:**
   - hard cover every 8–12 m along lanes, open 12–20 m dodge pockets between (projectiles need room to strafe)
   - full cover ≥ 2.2 m, half cover 1.1–1.3 m
10. **Heights that match our moves:**

| Tier | Height | Reached by |
|---|---|---|
| Free step | ≤ 1.8 m | single jump |
| Ledge tier | 2–2.8 m | ledge grab |
| Mid tier | 3.5–4.2 m | double jump |
| High tier | 6.5–7 m | double jump + ledge, or pad/ramp |
| Unclimbable | ≥ 5 m (sheer) | — |

   - floor to floor 4.5–5.5 m
   - under bridges ≥ 5.5 m
   - 3–4 layers per map (under, ground, upper, perch), each linked at ≥ 2 points
11. **Widths:** main lanes 10–20 m, connectors 4–6 m (never < 3 m), rooms 12–25 m, plazas ≤ 40×40 m with cover inside. No single 1-wide route: one wall skill must never seal a lane.
12. **Spawns:**
    - 2–3 clusters per team, hidden from enemy power spots
    - ≥ 2 covered exits each
    - facing a landmark and the nearest lane (Nuketown = what not to do)
13. **Pickups give rhythm:**
    - big health in the centre or behind risk
    - small health on flank routes / edges
    - never on a main lane
    - don't cluster them
14. **Movement aids:**
    - jump pads are one-way and marked
    - they send players toward a contested area, never between two hot zones (Apex removed balloons for this)
    - skill routes are shortcuts, never requirements
15. **One changing element per map** (telegraphed, on a timer): timed gates, gust lanes, breakable floors/walls that open new routes (never the main cover).
16. **Elemental "substrates"** (2–3 per map, usable by everyone):
    - ice (slide), shallow water, wind columns/gusts, tall grass
    - no "water map": one featured element at most
    - terrain colour must not match that element's skill VFX
17. **Readability:**
    - one tall landmark (30–40 m) visible from every zone
    - each zone has its own dominant colour
    - team halves tinted cool vs warm
    - environment less saturated than characters/VFX
18. **Containment:** an invisible ceiling ~12–15 m above the highest floor. Edges are readable walls or cliffs.
19. **Knock-off edges** in at most 1–2 zones (≤ 25% of that zone's edge), with a visible lip, and safe paths for classes without vertical skills.

## Patterns from famous maps (what we borrow)
- **Lockout / Guardian (Halo):** small footprint, but 3 stacked levels and every path feeds back to the middle. Two facing towers counter each other. The top pickup sits under the centre.
- **The Pit / Sanctuary (Halo):** perches at the bases, power items in the middle behind 3-entrance rooms. Each side has a "side keep" (perch + high walkway + low escape tunnel).
- **Standoff / Firing Range (CoD):** corner spawns, a central building overlooking mid, a bypass alley. The tower's counter is the exposed climb.
- **Highrise / Terminal (CoD):** facing halls, one famous long lane, a wrecked vehicle as a close-range interior lane.
- **DM6 (Quake):** ranked pickups spread over levels, so players rotate on a schedule.
- **Valorant TDM:** timed orbs as objectives; each half has a different theme so you always know which side you are on.
- **Kanezaka (Overwatch):** tight alleys + open areas, plus a climbable overpass lane for mobile heroes.
- **Failures to avoid:**
  - Facing Worlds: one open lane ruled by a sniper
  - Nuketown: spawn visible from mid
  - Paladins Trade District / Petra: big but purposeless
  - Splatoon 3: end-to-end chokes with only 2 routes

## Sources (main)
- The Level Design Book: https://book.leveldesignbook.com/process/combat/balance , /process/layout/flow/circulation , /process/blockout/metrics , /studies/mp/chill-out
- Holloway, Deathmatch map design — the architecture of flow: https://www.gamedeveloper.com/design/deathmatch-map-design-the-architecture-of-flow
- Halo 5 Plaza breakdown: https://gamedeveloper.com/design/level-design-in-halo-5-multiplayer-plaza
- Treyarch on Black Ops 7 maps: https://news.xbox.com/en-us/2025/10/27/how-treyarch-crafts-multiplayer-maps-call-of-duty-black-ops-7/
- Crimsix on "fake three-lane": https://www.dexerto.com/call-of-duty/crimsix-explains-why-modern-warfare-need-fake-three-lane-maps-1229220
- Bobby Ross timing rules (summary): https://gigazine.net/gsc_news/en/20140731-multiplayer-game-level-design/
- Benefield, combat congestion: https://www.gamedeveloper.com/design/level-design-lesson-7-combat-congestion-and-traffic
- Overwatch Kanezaka: https://overwatch.blizzard.com/en-us/news/23609156/next-stop-kanezaka/
- Overwatch 2 map design: https://overwatch.blizzard.com/en-us/news/23785339/uniting-gameplay-and-style-behind-overwatch-2-s-complex-map-design/
- Overwatch mobility containment: https://gamedeveloper.com/design/the-challenge-of-designing-i-overwatch-i-maps-when-players-can-get-literally-everywhere-
- Valorant TDM 101: https://playvalorant.com/en-us/news/game-updates/valorant-team-deathmatch-101/
- Apex Olympus balloon removal: https://ea.com/games/apex-legends/news/defiance-olympus-map-update
- Halo map pages: https://www.halopedia.org/Lockout_(Level) , https://www.halopedia.org/Guardian_(level) , https://www.halopedia.org/The_Pit , https://www.halopedia.org/Sanctuary_(Level)
- Splatoon 3 stage analysis: https://gigazine.net/gsc_news/en/20230221-why-splatoon-3-map-fail
- TF2 readability: https://cdn.fastly.steamstatic.com/apps/valve/2008/GDC2008_StylizationWithAPurpose_TF2.pdf

## Round 2b: two full floors (user 2026-12-10: "second floor = literally a second whole floor")
Rules from the multi-floor research pass (Halo/Splatoon/Overwatch/CoD layered maps):
- Upper floor covers 50–70 % of the lower one, cut by 3–5 voids/atriums 15–30 m wide (cross-floor sightlines, drop spots).
- A connector every 25–35 m (12–20 per map), mixed: two-way stairs/ramps, down-only drop holes, up-only jump pads. Every upper zone has ≥ 3 ways up.
- Floor-to-floor 6.5–7 m. Upper = open / long range, lower = cover / close range.
- Health mostly on the lower floor + one exposed high-value pickup up top. Spawns on the lower floor next to ≥ 2 connectors.
- Third person: ≥ 6 m clear under slabs, flat undersides (camera ceilings `ceil`), ~1.2 m parapets where peeking down would be too strong.
- Keep the core dense: a second floor doubles the walkable area.

Built (generators `tools/map-<id>.mjs`, helpers `slab / stair / parapet / ceil / kit / sym2` in `tools/map-tdm-lib.mjs`):
| id | name | size | layers |
|---|---|---|---|
| sunken-ring | Sunken Temple | 260×180 | desert ruins deck (0) over a full catacomb level (−6); 5 sinkholes; obelisk + big health in the centre sinkhole; team temple roofs + colonnade walks (+6.5) |
| twin-bridges | Twin Bridges | 280×180 | town terraces (+6.5) over market streets (0); two double-decker bridges (open top deck / enclosed lower deck); gorge floor (−8) with river, rocks, big health |
| hex-keep | Highkeep | 270×180 | castle town; keep = great hall (0, big health under the atrium) + gallery (+6.5); stone bridges to north/south rampart wall-walks; gatehouse roofs; +11 tower perches |
| lantern-canal | Lantern Canal (new) | 280×190 | rooftop city: every block roof walkable (+6.5) with plank bridges; streets + arcade halls (0); canal lane (−4); lantern tower balcony (+11, big health) |
All four are in the TDM lobby (`MAP_PLAY`, js/02-data.js). Bot matches (5 bots, 90 s): every bot moves 400–990 m, uses stairs/upper floors, 0 errors.
Known weak spots: Twin Bridges terraces are still very open/flat; walls are plain boxes (no facade detail); no real playtest with people yet.

## Round 3: one floor + one two-floor map (user 2026-12-11)
User feedback on round 2b: too many two-floor maps; both floors were empty flat space with nothing to play around, and the upper floor was just a second copy of the map with no pattern or height variety.
- Only **Highkeep** keeps a second floor (+6.5), and only where it means something (~30 %): town wall-walks, stone bridges into the keep, keep gallery around an open atrium, +10 corner towers.
- The other three are one floor with small height steps instead: pit −3, quay / market / yard +1.2, house balconies +3.5, river / canal beds (slow water).
- Smaller and denser: 150×100 (Highkeep 170×120). Cover every 10–15 m; every route has a named landmark.
- Plans drawn first and approved (`designs/tdm-maps-v3/*.png`, drawn by `tools/tdm-plan-v3.py`), then built from them.

| id | name | size | idea |
|---|---|---|---|
| sunken-ring | Sunken Temple | 150×100 | sunken court (−3) with obelisk + big health, 4 stairs down; colonnade +2.4; ruin houses with balconies |
| twin-bridges | Twin Bridges | 150×100 | river through the middle: north/south bridges + shallow ford with big health on a rock island; quay +1.2; river-facing balconies |
| lantern-canal | Lantern Canal | 150×100 | canal splits the town; 3 crossings (lantern-tower bridge = big health); covered arcade; floating market +1.2; shop balconies |
| hex-keep | Highkeep | 170×120 | the only two-floor map (see above); ground: keep hall, market +1.2, well yard −1.5, houses with balconies |

## Round 4: bigger, no sand, one look per map (user 2026-12-11)
Feedback on round 3: maps too short (150×100), sand/beige look disliked ("never do anything about sand"), the four looked alike.
- Same approved round-3 layouts, scaled ×1.7 (Highkeep ×1.6): 255×170 (Highkeep 272×192). Lib option `S` scales plan coords horizontally (heights stay), `KS` scales kit models (×1.3–1.35).
- Cause of the shared beige look: `M.style = 'castle-stone'` recolours every wall/floor mesh to one beige ashlar (js/28-fcs-castle.js `fileStyleScene`). Removed; each map uses its own colours.
- Looks: Sunken Temple = misty jungle ruins (grass, mossy grey-green stone, trees, `forest-mist`); Twin Bridges = autumn river valley (grass, orange trees, hay, grey stone); Lantern Canal = night lantern town (blue-grey cobbles, dark slate, warm lights); Highkeep = cold grey castle town by day (gravel, green yards).
- `A.fill(step, clear, mask, place)` adds themed cover in empty ground (point symmetric) so cover stays every ~10–13 m after scaling.
- Never sand: no surface 8, no desert theme.

## Round 5: layered models, stone texture in own colours, watercolor (user 2026-12-11)
- Lib `dress: 1`: every solid box gets plinth + cap lip; tall ones string course, cornice, corner pilasters, windows (`win` colour, none on walls > 40 m); long thin walls get buttresses; raised floors (balconies, bridges, walks) get edge beams + brackets; pillars get base + capital. Deco only, no extra collision.
- New Map Builder style `stone-tint` (js/28-fcs-castle.js `MB_STYLE` = 2): same ashlar/floor shaders as castle-stone but in each mesh's own colour; saturated colours (wood, cloth) stay flat.
- Watercolor pass on (js/77-paint.js `PAINT.maps`, `wc:1`); new per-map `wcU.paper` (Lantern Canal uses dark paper so the night sky stays night).
- 2-wheel carts are tilted front-down onto their shafts (`rx` 0.18, lib `kit()`).
- Round 5b: big raised yards/platforms (0.8–4 m high, ≥ 6 m wide, not spawn pads, no health/jump pad on them) get themed props on top (`A.fillTops`, point symmetric); town houses get a stone foundation; plain crate kits swapped for barrels; fewer hay carts in Highkeep; Twin Bridges / Sunken Temple slabs darker (they read as white sheets under the watercolor wash).

## Round 6: smaller again + capture mode (user 2026-12-11)
User: maps "don't look that good for playable". Scale cut from ×1.7 to ×1.25 (Highkeep ×1.6 → ×1.2): 188×125 (Highkeep 204×144). Kits are ×1.15 (Highkeep ×1.1) and fill props follow the plan grid, so they get denser. The game focus moves to a one-point capture mode: see `notes/CAPTURE-MAP-DESIGN.md`.
