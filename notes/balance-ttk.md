# Time-to-kill per class (2026-12-02)

Tool: `tools/bal-ttk.js` (see the header for commands; `&only=storm,pyro` limits classes). Target = 200 HP, stunned in place at 150 units, never fights back. Ult blocked. Average of 3 runs. Output `who` = damage per source function.
Script = aim + click basic + press every skill off cooldown. Bot = the normal bot brain. Use the better of the two (some classes need inputs the script does not do).
User target (2026-12-02): **about 4 s** with full skills; tune skill by skill (not a class multiplier).

**Target relaxed (2026-12-03, user):** 5–10 s per class is fine, because the real game is mostly team fights. Light (11.5 s) is the only class above that range.

Run 2 (after the Storm beam click-spam fix, ult blocked):

| Class | Script (s) | Bot (s) | Use (s) | Main damage |
|---|---|---|---|---|
| Darkness | 5.8 | 10.8 | **5.8** | `darkTick` actions (basic/skills) |
| Pyro | 5.9 | 15.0 | **5.9** | fire projectiles, Dragonfall, big boom |
| Water | 6.4 | — | **6.4** | projectiles + Tidecaller familiar |
| Frost | — | 7.2 | **7.2** | frost cut + slam 3 |
| Nature | 9.3 | 7.4 | **7.4** | whip basic + pea/projectiles |
| Wind | 8.6 | 9.2 | **8.6** | wind orb boom + projectiles |
| Storm | 9.3 | 15.3 | **9.3** | beam + Storm Dome/Thunder Line |
| Light | — | 11.5 | **11.5** | light basic |
| Earth | — | 13.9 | **13.9** | rock basic splash |

Run 1 had Storm at 2.0 s: bug — clicking fast restarted the beam tick so it hit every other frame. Fixed in js/08-storm.js (`stormBasic` keeps `bTk` across clicks).

## Rule (user 2026-12-02)
Not every class must hit 4 s. Playmaker/control classes (Earth) are meant to kill slower.

## Earth pass (2026-12-02, user: stop here)
Basic rock (`EROCK`, js/09-earth.js; Stone Barrage uses the same rocks): dmg 10→15, rate 0.7→0.5 s, refill 1.8→1.0 s per rock. TTK 13.9 → script (Barrage + held basic) 5.6 s (best 4.2), bot 6.9 s. Tool flags used: `&hold&skills=stonebarrage`.

Re-check after the 9-rock ring / reload (2026-12-02): `&hold&skills=stonebarrage,stonemark` = **6.0 s**. Do not let the script cast Rampart: it walls off the target for 12 s and the rocks hit the wall (TTK looks broken, 0/3 kills). Bot runs same day: Storm 13.8 (script 9.3), Wind 8.7, Light 11.5.

## Run 3 (2026-12-05, after Storm orb kit / Light + Earth TDM reworks; target ~6 s, user: more or less is fine)
Best of script/bot: Light 2.3 (fixed below), Earth 5.1, Pyro 5.9, Water 6.4, Darkness 6.9, Frost 7.2, Nature 7.3, Wind 7.8, Storm orb 13.2 (Storm numbers are placeholders, user will set them).
Light after user numbers (burst 15/20/23, Lance 20, Empower bullet 4) + click-spam fix: script 6.4, hold 6.4, bot 3.1 s.
Storm orb with user numbers (2026-12-06: throw 15/1 s, line 6/0.7 s, Orb Shot 20, Overload 40, Aura 10/s 5 s): script 8.1, hold 9.1, bot 11.9 s.
