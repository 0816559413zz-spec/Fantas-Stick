# TDM map design: research and three new maps (2026-12-10)

The user's overnight request: research how map design and pacing work, then make maps that are not plain rectangles, have more ways to play inside, and use a second floor or an underground level. Every choice needs a reason that fits our game. These three maps are built in Map Builder and are **in the game** (map picker, TDM/FFA/Duel). They are first versions for play-testing, not locked layouts.

| Map | id | Picture |
|---|---|---|
| Sunken Ring (วงแหวนจม) | `sunken-ring` | `designs/tdm-maps/sunken-ring.jpg` |
| Twin Bridges (หุบสองสะพาน) | `twin-bridges` | `designs/tdm-maps/twin-bridges.jpg` |
| Hex Keep (ป้อมหกเหลี่ยม) | `hex-keep` | `designs/tdm-maps/hex-keep.jpg` |

To try one: `index.html?nosw&playmap=<id>`, or pick it in the lobby. The sources are `tools/map-<id>.mjs`, which write `maps/build/<id>.json`. They can be opened and edited in Map Builder like any other map.

## 1. What our game needs (the numbers everything below is based on)

- **Walk speed:** 195 px/s, about **9.75 m/s** (`PLAY.walk`). That is fast; Valorant walks about 5.4 m/s. A 100 m crossing takes about 10 s.
- **Vertical reach:**
  - Single jump: about 2.0 m.
  - Double jump: peaks at about 4.3 m.
  - Ledge grab: catches lips up to about 2.8 m above you, plus the hang.
  - Rule used in these maps: **2.4 m** = grab-only ledge, **3.5–4.5 m** = double-jump or ramp, **≥ 6 m** = wall (no climbing).
- **Respawn:** 3 s. Fights restart fast, so the spawn exit must not be shootable from the middle (spawn-camping).
- **Mobility:** every class has a dash, and many have more (Fire Dash, Rock Ride, Leafveil, glides). Players cross open ground quickly. Long empty lines therefore hurt less than in a slow shooter, but **total exposure still has to be broken up** every 10–15 m.
- **Ranges:**
  - Most skills: 20–45 m.
  - Nature charged shots / Storm beams: up to ~60–77 m.
  - Design rule: the **longest clean sightline is about 60 m**, and only on purpose (high ground, a bridge). Most lines are cut at 25–40 m.
- **Health cubes:** small = +25%, back in 20 s; big = +60%, back in 45 s. They are the reason to go somewhere risky.

## 2. Research: what good arena / TDM maps do

Sources (read 2026-12-10; summaries in my own words):

- Game Developer, *"Deathmatch Map Design: The Architecture of Flow"*: flow comes from **loops**. A good deathmatch map has no dead ends. Every area has at least two ways out, so a player who is losing can retreat and come back from another angle.
- Arena-map writing on Quake III: maps built around a **central point with circular paths**, so movement is continuous. The designers used **jump pads and drops instead of doors and ladders** to keep players moving.
- Epic's *Gears of War multiplayer map theory*: use **height differences** to force movement around a map without relying on tall walls. Each power position needs a weakness.
- Roblox dev-forum map guidelines: **verticality** gives vantage points, landmarks, cover and focal points. **Whoever holds high ground gains an advantage, so that advantage needs a cost** (exposure, one-way access, distance from health).
- Valorant TDM (Riot interviews about Drift, Piazza, District and Kasbah): TDM aims for **high uptime and low commitment**. The newer maps carve out **more isolated lanes so fights are more predictable**, and spawns sit behind protected exits.
- Overwatch designers (Game Developer on their arena work): **long sightlines favour long-range heroes and tight spaces favour close-range ones**. A map should offer both so every kit has a place to win.
- Level-design workflow articles (MY.GAMES, The Mind Studios): for team modes, keep the map **symmetric or nearly so** and iterate toward a 50/50 win rate. Test the flow as early as possible with blockouts.

### How that turns into rules for us

1. **Point symmetry (180°)** on every map: red's left side equals blue's right side. TDM is fair, yet the two flanks of one team still feel different (unlike a mirror, where both flanks look alike).
2. **Three routes between the spawns:**
   - left flank
   - right flank
   - a centre route that is faster but riskier
   
   Every route connects to the others at least twice, so there are no dead ends.
3. **Three height layers on every map:**
   - low: underground, pit or gorge
   - mid: ground level
   - high: platforms or gallery
   
   Each layer has its own pros and cons, matching the class philosophy (every skill has a pro and a con).
4. **Power position = health or high ground, never both free.**
   - The big health always sits on the **low** layer: you must go down into a spot everyone can shoot into.
   - High ground has small health, but **one-way access or open sides**.
5. **Spawn shield:** a stone wall with a team stripe in front of each spawn. It blocks the straight line from the centre route into the spawn. Spawns sit 50+ m from the centre.
6. **Cover heights:**
   - 2.2–2.6 m (stops bodies, can be grabbed)
   - 3.4–3.5 m (full cover, double-jump to climb)
   - 1.0–1.1 m parapets on high ground (partial cover only, which is the high ground's cost)
7. **Readable outlines:** each map has its own outline shape (circle, lens, hexagon) and its own colour per height layer, so you can tell where you are at a glance.
8. **Size from our speed:** spawn to spawn is 95–110 m, about 10 s of walking. First contact comes 3–5 s after spawning (Hall Arena's crossing is ~17 s).

## 3. The three maps

### Map 1: Sunken Ring (`sunken-ring`)
Round arena, Ø117 m, in a 14 m wall, at sunset.

| Layer | Where | Pro | Con |
|---|---|---|---|
| Pit −4 m | centre, Ø25 m | **big health**, rune circle, 2 low stones | everyone on the inner ring can shoot down into it; 4 ramps + 2 tunnel mouths only |
| Inner ring 0 m | r 14–30 | fast circling, crates/stones | shot from the raised ring above |
| Raised ring +3.5 m | r 30–40 | sees the pit and inner ring; 2 small health | parapets are broken and low; reached by 4 diagonal ramps or a double jump, so enemies can reach you from many sides |
| Outer ring 0 m | r 40–58 | safe rotation, 12 pillars | long way round |
| **Underground trench** | W–E axis, spawn side → pit | straight, covered under the raised ring (blue rune light) | it is a corridor with 2 ends: one grenade-style skill fills it |

Routes from your spawn:
- **Left or right:** around the outer ring to the N/S gaps in the raised ring.
- **Up:** the ramps onto the raised ring.
- **Down:** the trench straight into the pit.

Why it is round: a circle has no corners to camp in. The loop is the map, so the "always moving" feel from the research comes for free.

### Map 2: Twin Bridges (`twin-bridges`)
Lens-shaped canyon, 140×96 m, with a winding gorge (−5 m) between the teams.

- **Two bridges** (north and south) are the fast crossings. The gorge passes **under** them, so a small health under each bridge sits on a covered low route.
- **Gorge middle = big health.** Each team has one long shelf ramp down into it (red from the west bank, blue from the east bank). Low ground means both banks can shoot in.
- **One high plateau per team (+4.5 m, ramp, low parapets), and each one overlooks only one bridge:**
  - red north-west → north bridge
  - blue south-east → south bridge
  
  So each bridge is "home" for one team. The natural fight is: hold your bridge, push theirs.
- A **small rock ledge (+2.4 m, grab only)** on each team's other flank gives a cheap height option with no ramp.
- Why a lens and a gorge: the gorge turns one wide field into **separate lanes** (the Valorant Drift idea), and its curve stops one long line from covering the whole length.

### Map 3: Hex Keep (`hex-keep`)
Hexagon, 104 m across (flat sides west/east = the spawns), with a keep in the middle.

- **The keep** (26×26, 6 m walls, 6 doors) is the centre route.
  - Inside is an **open atrium with an upper gallery ring (+4.5 m)**. The gallery sees over the keep walls into the whole courtyard, which makes it strong.
  - The gallery is reached only by the 2 ramps inside the atrium (point copies). Holding it means you can be pushed from below and from the other ramp.
- **Cellar (−4 m) under the keep = big health.** Two ways in:
  - a **covered tunnel** from each courtyard side, starting near your spawn side
  - **dropping through the 3×3 hatch** in the atrium floor: the fastest entry, but you cannot climb back out the same way
- **Courtyard:** one **watch platform per team (+4 m, ramp, small health)** on its own side (red north-west, blue south-east), plus stones and crates.
- Why a hexagon: it has corners like a square, but the corners are wide (120°), so they are not camp pockets. The keep gives the second floor + underground the user asked for, in one landmark.

## 4. Checks done
- **Map Builder check list:**
  - no ✗
  - team spawns 4/4
  - FFA spawns 8–10
  - colliders 446–~900
  - .glb 1.2–1.8 MB
- **Health cube heights are absolute** (`hpc.y` = world height; picked up within 1.8 m). Pit, gorge and cellar cubes use −4/−5/−4, and high cubes use the top height.
- **Bot match (90 s, 5 bots, TDM)** on each map: no errors, every bot moves around the map (path 470–990 m).
  - Kills were lower on Twin Bridges and Hex Keep (1–3 in 90 s) than on Sunken Ring (12). The bot navigation handles the gorge/cellar less well than open ground. Real players will tell more.
- **Open questions for play-testing:**
  - Is the 3.5 m raised ring in Sunken Ring too strong?
  - Should the Twin Bridges plateaus each get a second way down?
  - Is the keep gallery too safe?

## Sources
- [Deathmatch Map Design: The Architecture of Flow (Game Developer)](https://www.gamedeveloper.com/design/deathmatch-map-design-the-architecture-of-flow)
- [Gears of War Multiplayer Map Theory (Epic UDN)](https://udn.epicgames.com/Three/GearsMultiplayerMapTheory.html)
- [Map Design Guidelines (Roblox DevForum)](https://devforum.roblox.com/t/map-design-guidelines-make-your-maps-superior/1293781)
- [Valorant dev on the TDM map Drift (Sportskeeda)](https://sportskeeda.com/valorant/news-get-recon-darts-haunts-ready-valorant-dev-shares-goals-inspirations-behind-new-tdm-map-drift)
- [Valorant Team Deathmatch design (ONE Esports)](https://www.oneesports.gg/valorant/valorant-team-deathmatch-mechanics-devs/)
- [Applying lessons from Warcraft's world to Overwatch arenas (Game Developer)](https://gamedeveloper.com/design/applying-lessons-from-i-warcraft-i-s-world-to-i-overwatch-i-arenas)
- [How to create interesting levels for online shooters (MY.GAMES)](https://medium.com/my-games-company/how-to-create-interesting-levels-for-online-shooters-a-workflow-description-de2118325fa8)
- [Multiplayer level design techniques (The Mind Studios)](https://themindstudios.com/blog/multiplayer-level-design-techniques)
