# Capture-point maps (started 2026-12-11)

User 2026-12-11: TDM maps "don't look that good for playable". Wants a capture mode with **one point** (5v5 / 6v6). The map should **lead the way to the point**, with other routes for flanking / another entrance. Marvel Rivals Domination is a reference only: that game is a shooter, ours is face-to-face casting.

## What we took from references (not copied)
- **Marvel Rivals Domination / Overwatch Control:** one point. Holding it alone fills your team's meter to 100 %; an enemy on the point stops the meter; best of 3 rounds. Maps are symmetric, so both teams are the same distance from the point.
- **Overwatch Control analysis:** most fights happen at the **chokes in front of the point**, not on it. The high ground around the point is the big prize. Flanks reward mobile heroes, but a flanker should wait before engaging. Points that are badly placed (open, one-sided) make bad maps.
- **For Honor Dominion (melee):** lanes lead to zones, and fights swing back and forth.

## What changes for us (face-to-face casters, not shooters)
- Sightlines matter less, **corners and space** matter more. The point needs room for a 6v6 scrum (r ≈ 9 m) and something in the middle to circle around and break line of sight (the big crystal).
- High ground is a place to **jump down from** (engage), not a sniper nest. The gantry has an open edge (no tall cover), and you can reach it from below by double jump (3.8 m).
- **Short respawn walk:** spawn to point ≈ 8 s on the main lane. A flank takes ≈ 1.5× longer.
- **Every route is two-way and crosses another:** one wall skill must never seal a lane.

## Crystal Quarry (`crystal-quarry`, 140×100 m, point symmetric)
- **Point:** dais r 9 (+0.4) around a 19 m crystal (landmark). Mode data for later: `CAP = { x: 70, z: 50, r: 9 }`.
- **Routes per team (red shown; blue = rotated 180°):**
  1. **Main:** spawn → staging yard (cover) → 14 m gate → point. About 8 s.
  2. **Flank:** mine alley along the map edge (8 m wide, beams, small health). It enters the point courtyard **on the enemy half**. About 12 s.
  3. **High:** stair → +3.8 gantry along the courtyard edge, over the point. The far end overlooks the team's own flank exit.
  4. **Side:** crusher house → the courtyard corner door, plus a door into the **enemy** flank exit corridor (the crossover).
- **Explanation picture:** `review/img/capture_quarry_v1.jpg` (plan + views). This is not a locked layout.
- **Look:** grey-blue rock cliffs with rock-kit faces, gravel/pebble floor, timber gantry and beams, purple crystals, watercolor pass.

## Mode rules: NOT decided (ask the user before coding)
Defaults to propose (Marvel Rivals / Overwatch style):
- point unlocks after ~20 s
- a team needs ~6–8 s alone on the point to take it
- the holder's meter rises ~1 %/s to 100 %
- an enemy on the point stops the meter
- overtime while the losing team touches the point
- best of 3 rounds

Also open:
- respawn time
- whether health on the point is allowed
- whether bots should play the objective

Building the mode = host logic + snapshot field + HUD bar + bot goal + PREFIX bump.

## Crown Hall (`crown-hall`, 120×90 m, enclosed palace): user 2026-12-11
User: wants **closed maps** (inside a castle or palace), not open-top. Either convert existing maps or build new ones; the current maps are "quite okay".

**Research takeaways:**
- **Hourglass flow:** open "combat bowls" (rooms) joined by narrow corridors (chokes). Corridors pace the fight; rooms host it (Gears of War "Knock Knock").
- **Third-person melee indoors:** keep walls and props out of the camera path. Doorway and ceiling heights are fixed metrics, so the camera never clips and players never feel boxed in (melee level-design articles, Lawbreakers).
- **Ceilings:** our engine caps players, flyers and the camera under `ceil` (`fcsCeilAt`, `camObsK`). Big rooms are 20 m tall (MAP-ROOMS rule 6). The chapel is 14 m. The corridor and spawn are 9 m, a deliberate exception: narrow passages, where flyers are capped low.

**Layout:**
- Throne hall with the point under a **skylight**, a statue to circle around, and 4 big columns.
- Each team has its own gallery (+4.5) along one long wall: open rail, columns under it.
- Antechamber per team: pillars, statue plinth, stair to the gallery.
- Flank corridor (9 m roof) with its door in the hall wall **on the enemy half**.
- Chapel with a crossover door into the enemy flank corridor.
- Explanation picture: `review/img/capture_crownhall_v1.jpg`.

**Look:**
- slate-green stone walls with marble pilasters, dark wainscot, gold trim and high stained-glass panels (generator `panel()`)
- marble checker floor (4 m tiles via paint), team carpets, watercolor pass

**Known:**
- The camera is tight under the galleries (3.9 m clearance).
- Interior light is flat: the sun only enters through the skylight, and the 7 point lights are within the 12-light budget.

## Clockwork Spire (`clock-spire`, 110×80 m, enclosed): user 2026-12-11
User: the next capture maps should be enclosed. Crown Hall plays too much like Crystal Quarry (a flat point in an open room); the user will test it. Make a third map with a different playstyle. (An enclosed Highkeep was tried and reverted on request: default Highkeep stays as it is.)

**Playstyle: king of the hill.**
- The point is a raised octagon platform (+4.5) in the middle of a tall clock hall. You cannot walk onto it.
- Ways up: each team has its own stair (west/east), a jump pad (north/south), or a drop from its own balcony (+9).
- There is no rail on the platform, so knock-back skills push people off the point.
- Under the platform is the machine room (3.9 m clearance, gear pillars): a hidden crossing to the enemy side, inside the hall.
- Flank corridor (9 m roof) enters the hall on the enemy half. Its far end opens into the enemy armory, which is the crossover.

**Look:**
- brick-red walls, bronze wall gears, iron and wood
- wood/dark checker floor
- clock dial on the point pedestal
- skylight over the platform
- watercolor pass

**Data:** `CAP = { x: 55, z: 40, r: 8, y: 4.5 }`. Picture: `review/img/capture_clockspire_v1.jpg` (explanation picture).

**Not checked:** whether bots use the stairs/pads to reach the platform. Bots only walk to enemies for now.

**Round 2 (user 2026-12-12: "add more detail and content"):**

Content:
- a scaffold perch (+2.4) next to each pad; a double jump from it reaches the platform
- gear wheels lying in the machine room and on the hall floor as half cover
- a workbench
- crates on the balcony, plus a small health pack at its far end
- small health in the armory

Detail:
- every tall wall has brick pilasters with bronze caps, an iron wainscot and round amber windows
- the hall has roof beams, hanging chains and counterweights, and brass inlay lines that radiate from the platform
- clock hands on the dial, and a tangential ring that marks the point edge
- the antechamber has a big wall clock, a chandelier, workbenches and gear racks
- the corridor has copper pipes, valves and wall lamps
- the armory has weapon racks
