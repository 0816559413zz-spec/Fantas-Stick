# Storm wave mark — design (2026-12-02)

User picked this direction in chat ("ชิด 2 almost good") and approved the in-game v3 ("ok approve", 2026-12-02).

Reference picture: `notes/storm-mark-ref.svg` (explanation, not the game asset).

- 3 pieces above the head, light up in order left → middle → right (1, 2, 3 stacks).
- Left and right: same lightning bolt, mirrored. Top sits outward, bottom strikes diagonally down toward the middle (slight tilt, about 10°).
- Side bolts sit at the arrow's height, slightly lower than its centre, and almost touch the arrow.
- Middle: arrowhead pointing DOWN at the character's head (different shape from the sides).
- Colour: gradient, white-hot core fading to gold/orange at the edge (polish idea 3, user picked 2026-12-02). Glow lives inside the picture, no big outer bloom.
- Full (3 marks = primed, waits `SIPH.v.primeT` 1 s then booms): small arcs start crackling on the mark, crackle gets faster/bigger/brighter over the 1 s, mark shakes harder, then it bursts outward (pieces fly out + flash) exactly when the boom hits. Effect = fx.json (VFX Studio), timed to primeT.
- Unlit = grey outline. Lit = gold. Open question: whole set turns cyan at 3 stacks?
- Must be an asset, not code-drawn: PNG in `assets/fx/tex/` (side + middle), glow/pop as fx.json in VFX Studio. Code only says which slot is lit.
- Open: where the PNG comes from (studio `.tex.json` / watercolor prompt / user-drawn).
