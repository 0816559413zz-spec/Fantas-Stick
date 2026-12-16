# CODEMAP — where everything is (auto-generated: `node tools/codemap.js`, re-run after editing js/)
Game = `index.html` (HTML only + loader) + `css/game.css` + `js/NN-*.js`. The loader fetches the js files **in number order and joins them into ONE module** → every file sees every other file's top-level names (no import/export). Code that runs at load time may only use things from earlier files. New file = add its name to `FILES` in index.html.
Format: `name:line` = top-level function/const/let in that file. `§line title` = section header comment. Errors show `game.js:N` → `srcAt(N)` in the console gives file:line.

## js/01-core.js (68) — แกนกลาง: import Three.js + ฟังก์ชันพื้นฐาน ($ rnd clamp lerp store to…
FLAT_GEO:13 FLAT_ON:13 flatMark:14 MXC:23 INSTZ:42 instz:43 instzSync:48 instzTick:52 $:58 rnd:59 clamp:60 lerp:61 dist2:62 lerpAng:63 esc:64 shuffle:65 store:66 toastT:67 toast:68

## js/02-city.js (165) — เมืองมักเกิ้ล — กล่องเทา (designs/city-bot-battle.md ขั้น 3)
CITY_PLAN:6 CITY_ZN:11 CITY_PLAZA:12 genCity:13 cityProps:126
§138 เล่นได้ทุกโหมด (ขั้น 6): พื้นที่เล่นต่อโหมด (กำแพงล่องหน AREA) + จุดเ…
CITY_MID:140 CITY_C2:140 cityModeData:141 mapArea:157 AREA:158 areaClamp:160

## js/02-citytest.js (28) — แมพทดสอบเมืองใหญ่ (กล่องเทา) — ใช้วัดความลื่นของเครื่องยนต์ก่อนสร้างเ…
CITY_N:4 CITY_B:4 CITY_ROAD:4 genCityTest:5 cityTestProps:19

## js/02-data.js (415) — 
W:4 H:4 PR:4 PILLARS:6 SPAWNF:7 mulberry:9 genForest:10 genPitch:27 genHogsmeade:36
§54 แผนที่โล่ง 3 แบบ (ผู้ใช้: ป่ามืดไม่สนุก อยากได้ที่โล่งๆ)
genMeadow:55 genLake:61 genRuins:66
§73 Test Place (ห้องฝึก): พื้นโล่งไม่มีสิ่งกีดขวาง
TEST_W:75 TEST_H:75 TEST_C:75 TEST_VIL:75 TEST_GW:77 TEST_Z:78 TEST_ST:85 TEST_PH:86 testWalls:88 testDummySpots:90 testFences:92 genTest:105 testProps:120 trZone:133 trBotPad:134 trFixSpots:136 trShow:138 genGreatHall:139 MAPS:147 MAP_OFF:160 MAP_ONLY:162 MAP_PLAY:162 MAP_TEST:166 MAP_LOBBY:167 PLAYMAP:168 RANDOM_MAPS:169 MAPID:170 MW:170 MH:170 OBS:170 setMapVars:171
§172 แผนที่จากไฟล์ (Blender → assets/maps/<id>.json + .glb, สคริปต์ assets…
FMAPS:175 b64i16:176 regFileMap:177 loadMapData:202 loadAllMapData:210 mapReady:213 modeMap:214 CAPPTS:216 mapOkFor:217
§218 ของประกอบฉากที่พังได้ / ใช้ได้ (prop)
PROPDEF:222 PROP_OFF_MODES:229 PROP_USE:231 PROPS:232 PROPON:232 genProps:233
§253 ตัวละคร: บ้านฮอกวอตส์ + หน้าตา
HOUSES:255 HAIRC:260 HAIRSTY:262 WOODC:265 WOODN:266 WCOREC:267 WCOREN:268 WANDSTY:269 WANDN:274 WANDNN:289 EYEC:290 SKINC:291 CLOAKC:292 TIESTY:293 GENDERN:294 LOOKK:295 LOOKN:295 lookStr:296 parseLook:297 randLook:298 LOOKS:299 LOOKP:299 KITS:299 getKit:300 getLook:301 CREST_SH:302 CREST_PAT:303 starPts:308 CREST_ANI:310 crestSVG:316 houseColor:324 TEAMC:325 TEAMN:325 NOBROOM:327 ROOM_MAX:329 MODES:330 hostModeEnabled:343 PLAY:345 djBoostK:347 PDEF:348 EDEF:379 POOLS:392 CDK:402 BUFFS:405 BRAR:414 rollRar:415

## js/02-fcs-data.js (3) — 
FCS_DATA:3

## js/02-fcs-rooms.js (100) — 
FCS_ROOMS:11 fcsRoomAdd:12 FCS_C0:13 fcsRoomOf:14 fcsCut:15
§16 gen context (called from genFcs)
fcsRoomK:17 roomWall:27 roomCol:36 roomFloor:38 roomCeil:44 fcsCeilAt:46 fcsCeilClamp:54
§55 breakable room props (user 2026-11-20): BRK groups (js/12-buildings.j…
RPK:59 roomProp:67 roomsFromFile:77 roomsCur:89 RWH:91 roomWallEnv:92

## js/02-fcs.js (266) — 
FCS_C:7 FCS_WH:8 genFcs:9
§196 พื้นที่เล่นตามเฟส (กำแพงล่องหน) + เขตจุดเกิดปลอดภัย — ใช้ทั้งโฮสต์ (G…
SGPH:197 SGTR:197 SGLT:197 SG_SPR:198 sgFD:200 _sgAreaC:201 sgArea:202 _sgAreaT:209 sgAreaT:210 sgClamp:216 _sgAreaL:227 sgAreaL:228 sgInArea:233 sgAttach:236 sgFromFile:246

## js/02-room-greathall.js (105) — 


## js/03-spells-core.js (286) — 
SHIELD_OFF:2 REGEN:4 FROST_GUARD:7 FROST_SWAP_T:9 shieldAllowed:10 ICONS:18 ICOALIAS:19 hasIco:20 ICOBASE:22 icoURL:23 ICO:24 icoTint:25 icoHTML:34 PATHS:35 SPELL_LIST:44 SPELLS:44 defSpell:45 SLOTK:46 BRMAP:46 KITP:47 parseKit:48 cardOk:71 cardFor:72 hasPath:74 cardList:75 arcKit:77 cleanKit:78 setKit:79 pathReset:83
§85 สถานะ (ใช้ได้ทั้งผู้เล่นและศัตรู)
isBig:86 ccScale:88 ccTouch:89 addStun:90 addRoot:91 addFreeze:92 addSlow:97 addChill:98 ignite:103 FX_SHOCK_CYAN:111 FX_ONFIRE:111 shock:112 knock:117 addWard:118 addFrostSlow:120 frostSlow:121 moveMul:128 BRN:131 BRN_MAX:131 addBurn:132 addOnFire:134 addXBurn:135 addPoison:136 addSil:137 addFear:138 addBlind:139 addMark:140 healT:142 tickStatus:147 clearStatus:170 fxMask:171
§173 วัตถุในสนามที่คาถาสร้าง: โซน / ฟ้าผ่าหน่วงเวลา / กำแพง / ช่องร่ายต่อเ…
foesIn:174 SHIELD_BREAK_LOCK:182 shieldFaces:184 frostGuardFaces:185 shieldFacesRaw:186 aoeHit:196 addZone:203 updateZones:208 addStrike:219 updateStrikes:220 addWall:221 updateWalls:222 updateChan:233 updateSpells:237 surfH:242 aimPoint:246 aimWall:258
§260 ตัวช่วยคอมโบ (ทุกสายใช้หลักเดียวกัน: ตั้งต้น → ต่อยอด → ปิดจบ)
ROLE_N:262 takePoison:263
§265 ความสามารถพื้นฐาน (คลิกซ้าย) ของแต่ละสาย: สะสมสถานะตั้งต้นให้เองทุกๆ …
PBASIC:266

## js/04-frost-mech.js (174) — สายน้ำแข็ง: ประชิด/ไกล (V) • ฟันดาบ/ขวาน • ไถลน้ำแข็ง • พื้นน้ำแข็ง/ภ…
FROSTV:3 FROST_SWING3_HIT:9 frostContactTime:11 frostShieldPitch:12 frostBoom:17 meleeHit:24 mirrorPos:35 frostGuardGain:39 frostGuardSync:41 frostBasic:42 frostCutTick:68 frostSlam3:78 frostSlam:87 frostDash:93 addIce:98 pfIceProj:102 updateIces:106 frostWavePitch:123 frostWaveSolid:126 updateWaves:132 _stN:150 OBS_STEP:150 groundH:151 frostSlashWave:170

## js/05-terrain.js (45) — พื้นสูงต่ำ (แผนที่จากไฟล์ Blender — กติกาฝั่งคนปั้นใน guides/MAP-DESI…
TERR:5 TSTEP:6 TSLOPE:6 terrT:7 floorAt:12 terrSolid:14 terrMove:21 updateGlaciers:30

## js/06-pyro.js (413) — สายไฟ — ความร้อน: สะสมด้วยลูกไฟ/กำแพง/พุ่งเพลิง แล้วจุดระเบิดด้วยระเบิดความร้อน/อุกกาบาต
§1 สายไฟ: ร่างปกติ (ระยะกลาง) / ร่างหมัดไฟ (ระยะใกล้, Flame Fist) • ไม่ม…
PYV:3 pyroBigBoom:11 pyroBall:17
§18 Pyro two forms (user 2026-12-09 round 2, notes/pyro-tdm.md "Two forms…
SPKA:27 sparkPick:28 sparkHome:42 pyroSpark:46 pyroTdmReset:47
§48 Fire v2 (user 2026-12-15, designs/fire-v2.md): right click = Hot Arm
HOTARM:53 hotArmReset:54 hotArmGain:55 hotArmInput:56 hotArmHit:62 hotArmTick:68 pyroBasic:72 PHEAT:92 PHEAT_ON:93 pyroHeatLv:94 pyroHeatGain:95 pyroHeatTick:96 pyroHeatDmg:97 pyroHeatSpd:98 pyroDash:101 pyroPathEnd:121 updateFirePaths:126
§147 Kindle volley (user 2026-11-14): one click = 3 fireballs. The big mid…
pyroKindlePunch:152 pyroAimAt:158 pyroKindleVolley:161 pyroKindleCurve:164 KINDLE:166 DRAGONF:169 dragonfallDiveT:178 dragonfallDive:179 dragonfallTick:180 dragonfallBoom:196 LANCE:205 pyroLance:208 pyroLanceGrp:220 pyroLanceTick:223
§234 Flame Fist (user 2026-12-09 round 2, notes/pyro-tdm.md "Two forms"): …
FISTF:243 pyroFistReset:253 pyroFistEnd:254 pyroFistTick:258 pyroFistBasic:273 pyroFistFoesNear:284 pyroFistWhirl:286 pyroFistWhirlTick:289 pyroFistWhirlEnd:300 pyroFistStep:302 pyroFistLand:304 pyroFistFoe:306 pyroFistPunch:307 pyroFistSlam:312 pyroFistDash:317 pyroFistDashTick:321 pyroFistDashHit:327 RINGE:339 BLAZEF:347 SNAP:349 COLOS:356 pyroNova:359 pyroSnap:364 colossusTick:377 updateERings:396

## js/07-frost-spells.js (64) — 
FROSTF:4 GREND:6 frostGlacier:11 FWALL:21 fwallTick:27 fwallH:30 fwallR:32 fwallPt:33 fwallLen:34 fwallBuild:35 PERMA:45 CRYO:48 FAURA:55 MIRROR:57 mirrorStart:60

## js/08-storm.js (346) — 
STORMV:6 stGain:10 stSpend:11 stormCone:13 stormLineFoes:18 stormBasic:22 stormTri:56 stormClawStrike:64 stormDash:69 stormDashTick:82 stormShieldBlast:99 stormTick:108 TLINE:127 stormLine:129
§139 สกิล 2 (1 stack): ดูดความเร็ว
SIPH:140 stormWaveShoot:142 stormWaveTargetLive:143 stormWaveMark:149 clearStormWaveMarks:160 updateStormWaveMarks:164 STPULSE:178 stormPulse:180
§188 สกิล 4 (1 stack): ออร์บสายฟ้าคู่ — ลอยหลังเรา Dash โดนศัตรู = ออร์บพุ…
SORBS:189 stormOrbLaunch:192 STMARK:201 stormAllyMarkAim:204 updateStormAllyMark:249
§264 อัลติ: ร่างเทพสายฟ้า 10 วิ
GODL:265
§267 ลูกสายฟ้าโดม: รวมไฟที่พื้น → ทะยานขึ้น → เล็ง → ฟาดไม้ยิงและค้างชี้เป…
stormDomeCost:268 stormDomeLaunch:269 stormDomeTick:278 stormDomeFire:298 stormDomeSlam:304 updateStorm:309

## js/09-arena-sys.js (94) — 
ARS:20 arsMapId:21 arsMap:22 arsT:23 arsLoop:25 arsGust:26 arsGateOpen:27 arsHzOn:28 arsGates:30 arsIce:36 arsCubes:42 arsTick:43 arsSnap:44 arsFly:46 arsPlayer:48 arsNearSpawn:94

## js/09-cards.js (219) — Basic cards (Castle Strike arcade loadout, user 2026-12-05, notes/arc…
CARDP:7 CARD_SLOT:8 CARD_CAT:9 CARDV:11 ccol:20 cdef:21 CARDS:37
§39 host
cardGrenade:40 cardGrenadeBoom:50 cardSeek:62 cardHome:71 cardLanceFire:77 cardBarrier:96 cardWallProj:105 cardWallRay:115 cardBlink:125 cardScout:143 cardTick:149 cardWorldTick:157 cardSnapW:163 cardRandIds:165 cardBotWant:167
§181 client: lasting visuals
CVW:182 cardViewWalls:183 cardViewWard:197 cardLanceFx:204 cardHudSpots:213

## js/09-darkness.js (481) — 
DARKP:2 DARK_V:6 DARK_BA:7 DARK_LONG_DASH:8 DARK_CHASE_FLOW:9 DARK_MAW:10 DARK_VEIL_PULL_CLEAR:11 DARK_NF:13 DARK_CHASE_T:14 DARK_LIFT:16 darkNFRoute:18 DARK_WALTZ_ORB:26 darkFlow:27 darkOrbImmune:28 darkAlive:36 darkReset:37 darkState:38 darkEvent:39 darkAim:42 darkTarget:49 darkCone:53 darkBAFloor:60 darkBATargets:64 darkMoveHeading:81 darkClearCooldown:84 darkMark:88 darkReveal:95 darkQueue:96 darkGainFlow:97 darkKill:103 darkTick:106 darkShieldTick:140 darkShieldCrossAt:157 darkShieldCross:166 darkBeamStop:167 darkDash:176 darkBasic:199 DARK_MARK:229 darkWaveTick:247 DARK_CHASE:272 darkMoveWaltz:324 DARK_WALTZ:349 DARK_WARD:371 DARK_VEIL:386 DARK_ULT:394 darkUltBite:409 darkMoveChase:419 darkSnap:459 darkMarked:478

## js/09-dash2.js (63) — 
DASH2:11 dash2:16 dash2End:51 dash2Reset:53 rollProf:56 ROLL_F:59 rollSp:59 ROLL_MEAN:60 dash2Sp:61 dash2Snap:63

## js/09-earth.js (522) — 
EARTH:9 ERV:12
§24 ตัวช่วย
eOn:25 eStand:26 eNoStand:27 eSegD:29 eAdd:30 eCollide:32 eProjHit:53 eKill:56
§58 ทุกเฟรมของผู้เล่นสายดิน (เรียกจาก updatePlayer หลังส่วนโล่)
earthTick:59 earthSpd:86 earthShHit:88 earthBreak:89 earthReset:91
§93 ท่าพื้นฐาน (คลิกซ้าย)
EROCK:98 earthRockTick:100 earthRockUsed:105 earthRockAim:107 earthRockFan:111 earthRockSeq:114 earthRockRelease:123 earthRockSplash:125 earthBasic:130 earthFistStart:147 earthCBStart:148 earthFistAim:149 earthFistFire:150 earthFistBreak:157
§169 Dash: Stand Rampage / Rock Boost Escape
EKICK:170 earthDash:172 earthRampEnd:207
§212 สกิล 1: Stonebreaker
earthStoneAim:213 STONEB:223
§224 สกิล 1: Stone Mark — ชาร์จไม้สั้น ๆ แล้วยิงเส้นสเปลหัก ๆ ถึงทันที (ไม…
SMARK:229 earthMarkFire:235 earthSpikeLineTick:239 earthStoneHit:248 earthStoneSnap:253
§255 สกิล 2: Mud Swamp
MUDS:257 earthInCone:263
§266 สกิล 3: Tectonic Crush
TECT:269
§270 สกิล 3: Stone Barrage — ปาหินทั้งวงหลังตัวออกไปรัว ๆ รวมเข้าจุดเล็ง (…
BARRAGE:274 earthBarrageTick:279 earthCrush:286
§297 สกิล 4: Dust Burst
DUSTB:299 ISLE:302
§311 สกิล 4: Rock Surf (TDM rework, user 2026-12-04) — replaces Terra Isle…
ESURF:314 earthSurfDir:323 earthSurfTick:327 earthSurfThrow:345 earthFlipTick:351 earthSurfEnd:354 earthIsleTick:358
§370 สกิล 5: Terra Auger
AUGER:373
§374 สกิล 5: Rampart (ผู้ใช้ 2026-11-23 v2) — เลือกจุด (โฮโลแกรม) แล้วคลิก…
RAMPART:376 earthRampAimUpd:381 earthRampAimTick:383 earthRampPlace:389 eAugAim:401 earthAugFire:402 earthMound:413
§416 อัลติ: Wrath — ชาร์จบนพื้น หินดันผู้เล่นขึ้นฟ้า Stand ปาเสาลงจุดเล็ง
WRATH_READY_T:417 WRATH_THROW_SWING_T:418 WRATH_DRAW_T:419 WRATH_HEAD:420 WRATH:421 earthWrathAim:427 earthWrathFlightAngles:428 earthPillarThrow:434 earthPillarImpact:440 earthWrathTick:448 earthWrathEnd:472 E_WRS:476 earthSpikeTick:477
§483 ทั้งสนาม: สิ่งก่อสร้างพัง / ฝุ่นหมดเวลา / Stonebreaker ชนกำแพง
updateEarth:484 earthSnapP:498 earthSnapW:514

## js/09-earth2.js (114) — 
RIDE:13 rrEnd:21 rrTick:23 rrRegen:31 rrSnap:32
§34 Rock Spikes
RSP:35 RSP_UP:46 RSP_HK:47 rspWall:49 rspWallOff:51 rspMask:52 rspBase:54 rspAimUpd:56 rspTick:61 RSP_ORD:69 RSP_ANIM:69 rspPress:70 rspFireOne:73 rspBoom:81 rspSnap:83 earth2Tick:85
§87 kit (user 2026-12-10): Stone Barrage (BA buff) • Terra Isle • Rock Ri…
EBS:97 ebsTick:104 ebsBoom:112

## js/09-glide.js (91) — 
FDASH:12 FLUNGE:16 glDir:32 glStart:35 glEnd:38 FDTR:42 fdTrail:43 glTick:48 flgTick:65 flgHit:82 flgEnd:87 glSnap:88 flgSnap:90 glReset:91

## js/09-ledge.js (75) — 
LEDGE:9 ledgeFind:11 ledgeTry:25 ledgePlace:37 ledgeLet:38 ledgeTick:40 _ldgE:73 _ldgS:74 ledgeSnap:75

## js/09-light.js (743) — 
LIGHTP:8 LTV:12 lgOn:19 lightShieldPitch:20 lightShieldGauge:21 lightClearBond:22 lightReset:26 lightAlly:32 lightLinkPos:33 lightUnlink:34 lightReleaseAlly:52 lightBondTarget:59 lightBondTap:79 lightRecall:94
§95 ทุกเฟรม
lightTick:96 lightSlotOf:114
§115 BA Prism Ray: กดค้าง = ลำแสง • 0 ชิ้น = ลำบางทะลุ 5/1 วิ • 1/2/3 ชิ้น…
lightBeamAng:116 lightBeamPitch:118 lightBeamLength:120 lightHeatTick:135 lightBeamHits:143 lightTapShot:150 lightBasic:159
§188 Dash Light Step: วาร์ป 250 ตามทิศเดิน • เล็งคู่หู (ไม่เกิน 900) = วาร…
lightStepBehind:189 lightBlink:204 lightDash:212 lightDmgOut:242 lightDmgIn:243 lightLanceSnap:245 lightSnapP:246
§255 สกิล
lightSkillsTick:256 LIGHT_FORM_BASE:281 LIGHT_FORM_SCALE:282 LIGHT_FORM_PIVOT:283 LIGHT_FORM_PALM:284 LIGHT_FORM_PALM_DEPTH:284 LIGHT_FORM_HEART_Y:285 LIGHT_FORM_HEART_Z:285 lightFinishDrive:286 lightFinishPitch:287 lightFinishPush:288 lightFormAngles:289 lightFormRecoil:294 lightFormHand:298 LIGHT_FORM_ARMS:309 lightArmRest:318 _lightArmWork:319 lightArmPose:321 lightFormOpenPalm:349 lightArmAim:361 lightUltSnap:368 lightXGuard:377 lightHexAbsorb:380 lightUltEnd:385 _lightFormAngles:400 _lightFormTurn:400 _lightFormHand:400 _lightFormAimLocal:401 _lightFormUpLocal:401 lightUltOrigin:402 lightUltRay:419 lightUltBeamHit:426 lightUltFinish:441 lightUltTick:452 lightUltCircle:526 lightUltVolley:527 lightBallTick:550 lightPopTick:571 lightAimPt:574 LT_BOND:576 LT_VO:579 LT_GD:582 LT_LN:588 LT_LNS:596 lightLanceSlots:597 lightLanceAim:600 lightLanceOrigin:602 lightLanceFire:603 lightLanceBoom:611 lightLanceTick:617 lightGuardOwner:620 lightGuardHit:622 LT_EM:632 lightEmpVolley:638 lightEmpAllyTick:646 LT_SC:658 lightSipPos:664 lightSipTick:665 LG_SIPS:674 lightSipList:675 lightSipProj:676 LT_VS_RELEASE:685 LT_VS_TRAVEL:685 LT_VS_S:686 LT_VS:689 LT_UL:692 lightAllyHit:712 lightQueueTick:716

## js/09-nature-ba.js (184) — 
NATURE_BA_TEST:2 NATURE_WHIP:3 natureWhipEnabled:4 NAT_SLAM:8 NAT_LINE:8 natureEmpNear:9 natureEmpHit:10 natureWhipHit:19 natAimPitch:43 natureWhipBasic:44 NATURE_READY_YAW:68 NW_RINGS:69 NW_SIDES:69 nwCounterTurn:70 nwAimTurn:70 nwArmAim:70 nwRootAim:71 nwUp:71 nwPhase:72 nwEase:73 nwSwingAngle:74 nwRightRelease:80 natureWhipPose:83 natureWhipVisualMake:122 nwWandTipWorld:144 natureWhipWand:145 natureWhipView:165

## js/09-nature-kit.js (194) — 
NK_ON:11 NK:12 NK_R:31 NK_R1:31 nkOn:32 nkHpFix:33 nkTR:35 nkDrawT:36 nkStart:38 nkStage:39 nkShoot:40 nkHomeLock:64 nkHome:68
§80 Mark: full draw / Verdant Draw only
nkMark:81
§89 basic attack + draw
nkBasic:90
§107 per tick (js/11 hasPath NATUREP)
nkTick:108 nkLvCd:120 nkReset:121 nkMove:122
§123 skills
NK_VD:125 NK_TRS:129 NK_LVS:133 nkVeilBreak:136 nkLvPass:140 nkVeiled:145 NK_TLS:147 nkTreePos:151 nkTLTick:152 nkTLGo:157 nkTreesTick:166 nkTreeBoom:178
§183 basic attack hookup
§187 snapshot p.nk = [draw 0..100 (1000..1100 = Thornrush self-charge whil…
nkSnap:188 nkAimPitch:191

## js/09-nature.js (486) — 
NATUREP:2 NAT:3 natureDist:5 natureItems:6 natureLive:7 naturePlants:8 natureY:9 natureHead:10 natureTreeReady:11 natureEmit:12 natureWallLocal:15 natureWallContains:21 natureWallPush:28 natureBurnWall:36 natureWallDamage:43 natureWallTick:48 natureTrace:57 natureSight:75 natureGround:76 natureAimPoint:82 naturePlace:89 naturePlant:97 natureCastPlant:107 natureLotusToggle:123 natureMovePlants:131 natureAimSpot:142 natureAimStart:143 natureAimDone:144 natureAimTick:148 natureWallBuild:159 natureCastWall:160 NAT_WALLS:167 natureWallUse:168 natureWallCharges:169 naturePoison:176 natureStatus:181 natureSpore:193 natureSendSpore:200 NAT_SHIELD_HIT:210 natureShield:211 natureHookCandidates:225 NAT_DASH:230 natureDashCharge:231 natureHookPick:233 natureDash:249 natureHookMove:265 natureBall:300 natureBallTick:308 natureTree:327 natureTreeReach:332 natureGuardian:337 natureGuard:343 natureDamage:352 natureEnd:358 natureTurret:364 naturePeaSplash:397 NAT_TREE:404 natureTreeTick:405 natureUpdate:414 natureReset:448 natureSnapP:453 natureLotusCooldown:466 natureSnapW:471

## js/09-other-paths.js (181) — 
§44 สัตว์เวท (minion): AI ฝั่งโฮสต์
MIND:45 summonMin:51 minTarget:60 minShoot:67 updateMins:72 aimTarget:112 SDOME:149
§159 ร่ายคาถา
castSlot:160 castUlt:180

## js/09-storm-flash.js (28) — 
TFLASH:8 tfTime:13 tfSlamAt:13 tfStart:14 tfTick:19

## js/09-storm-orb.js (193) — 
SORB_ON:8 SOV:9 SO_R:18 SO_R1:18 soState:19 soHeld:20 soOut:21 soShoulder:22 soAimH:23 soAimPt:24 soSegFoes:28 soBurst:33 soFly:35 soAim3:40 soHome:41
§44 per tick (from stormTick, js/08)
stormOrbTick:45
§77 basic attack
soThrow:78 stormOrbBasic:84 soLine:95
§108 skills
OSHOT:110 soShotFire:116 OVLD:120 soTpTick:126 soOverloadTick:132 soOverloadBoom:135 SAURA:140 soAuraTick:145 LSHLD:152 soShieldIn:155 stormOrbDR:156 AIMM:158 stormOrbMove:164 soAimLock:166 soLaser:169
§187 snapshot p.so = [mode, x, y, h, parked s×10, aim s×10 (+1000 = laser …
stormOrbSnap:188 stormOrbReset:191

## js/09-water.js (267) — 
WATERP:7 WAV:11 wtOn:17 WT_BEAM_H:18 waterBeamPitch:19 waterBeamTarget:25 waterBeamWindLimit:32
§38 ทุกเฟรมของผู้เล่นสายน้ำ (เรียกจาก updatePlayer หลังส่วนโล่)
waterTick:39 waterSpd:59 waterCageBusy:60 waterReset:61 waterCageLaunch:63 waterCageSteer:71
§103 BA: สะบัดไม้ → ยิงเข็มน้ำ 3 นัดทันที ห่างกันนิดเดียว ตามเมาส์ (ผู้ใช้…
WT_BA_SIDE:104 WT_BA_H:104 waterBasic:105 waterLineTick:112 waterMoonBeam:122
§127 Dash: จมดิน ทิ้งร่างโคลน → โผล่ห่าง 300 ทิศที่หัน • 6 วิกดอีกที = กลั…
waterDash:128 waterSinkTick:138
§144 ดาเมจใดๆ ของเรา → ลูกผู้ช่วยยิงตาม (เรียกจาก damage() ใน js/12)
waterOnHit:145 waterFamTick:147
§152 Riptide: คลื่นยักษ์วิ่งไปข้างหน้า พัดศัตรูติดไปจนสุดทาง
waterWaveTick:153
§161 Abyssal Beam: ร่าย 1.5 วิ → ยิงลำน้ำ 2.2 วิ (ยืนนิ่ง ลอยนิดหน่อย หมุน…
waterBeamStop:163 waterBeamTick:173 waterMBTick:195
§203 อัลติ Dragon of the Deep
waterDragonTick:204
§218 ทุกเฟรม (ทั้งเกม)
updateWater:219 waterSnapP:225 waterSnapW:229 WT_RP:232 WT_HEAL:237 waterHealTick:240 WT_FM:246 WT_CG:248 WT_AB:253 WT_MW:256 WT_UL:258

## js/09-weapons.js (39) — Arcade weapon types (Castle Strike, user 2026-12-04, notes/arcade-str…
WEAP:6 WEAP_N:12 ARCV:14 EBA:15 arcElemBA:16 elemBoltTick:17 weaponTick:19 weaponReset:37 wpnName:39

## js/09-wind.js (602) — 
WINDP:8 WNV:12
§19 ตัวช่วย
wOn:20 wGain:21 wSeg:23 wFoeNear:24
§26 ทุกเฟรมของผู้เล่นสายลม (เรียกจาก updatePlayer หลังส่วนโล่)
windTick:27 windSpd:60 windFlyZ:62 windGliding:71 windOrbStance:72 windLandCheck:73 windTakeoffDash:78 windReset:87
§89 ท่าพื้นฐาน (คลิกซ้าย): ใบมีดลม / ดูดลมชาร์จเกจ / GaleBurst
windBasic:90 windEnh:121 windEnhExtra:122 windFeatherShoot:123 windCurveStep:134 windShieldShoot:138 windWallBlast:141 windStreamStart:145 windStreamEnd:146 windStreamTick:147
§157 โล่ปีก
windShieldBurst:158
§162 Dash: ผลักศัตรูข้างหน้า + ดีดตัวเราถอยหลังลอยกลางอากาศ
windDashGo:163 windDash:166
§173 กำแพงลม Aegis Gale
windWallMake:174 windWallStop:182 windWallBoom:183 windDmg:188 windRay:192 windBlockLen:201 windProjHit:206 windWallHurt:210 windCollide:212
§218 ทั้งสนาม: GaleBurst / กำแพงลม / ชนกำแพง
updateWind:219
§256 Windrift: ชาร์จปีก 0.2 → พุ่ง 400 (20 ม. ใน 0.09 วิ) แบบ Jett → ลงท่า…
windDriftTick:257 windDriftWind:264
§271 Vortex Bind: ทอร์นาโด 3 อันโค้ง 45° ห่าง 200 → 0.6 วิ ดึงกลับมาหยุด 6…
windVortexTick:272
§284 Void Spheres: หลุมดำลูกเดียว (ผู้ใช้ 2026-10-31, designs/wind.md)
windVoidCast:287 windVoidTick:289
§300 รูปแบบการเล่นสายลม (ผู้ใช้ 2026-11-08): บนพื้น = อ่อนลงทันที • บิน (F…
windAir:303 windSpin:303 windAirborne:304 windLift:305 windSink:306 windSlam:307 windSinkZ:309 windTargetZ:310 windSlotOf:314 windCdCut:315 windSlow:316
§318 Featherwing: กด → หมุนตัวบินวนขึ้น → บิน 8 วิ (ผู้ใช้ 2026-11-08)
windFlyTick:322 windFastOn:334 windFastOff:337 windFocusEnd:340 windAirMove:342 windFlick:351 windFocusAct:357 windOrbLaunch:361 windOrbBoom:366
§369 Downburst (ผู้ใช้ 2026-11-08): ลมกดจากฟ้าลงพื้นต่อเนื่อง — วงดาเมจ + …
§370 Tailwind (เดิม Windblade): ร่องลมจากตัวเราไปตามทิศเล็ง — เพื่อน+ตัวเร…
windTailCast:371 windTailIn:374 windTailTick:375 windDownCast:380 windPressDown:387 windDownTick:390
§397 Windup (เดิม Aegis Gale): ลมพัดขึ้น — วางวงลมตรงจุดเล็ง รอ 0.45 วิ แล…
windUpCast:399 windUpTick:406
§413 Wind Push (เดิม Windrift): ยิงลมแรงไปทางที่เล็ก
§416 Plume Volley (ผู้ใช้ 2026-11-09): ขนนกนีออนจากสองปีกสลับกันทีละอันเร็…
windVolleyCast:417 windVolleyTick:418 windPlumeShoot:419 windFeatherBoom:429 windPlumeBoom:430 windPushCast:432 windPushHit:435
§441 Windforce (เดิม Vortex Bind): พุ่งด้วยลม
§444 Slipstream (ผู้ใช้ 2026-11-08): แดชหมุนหลบตามทิศเดิน • 2 ชาร์จ 5 วิ/อ…
windSlipCast:445 windSlipTick:450 windForceCast:451 windSmash:457 windAheadHit:461 windForceTick:467
§487 Windblade (เดิม Void Spheres): ใบมีดลมเล็ก ๆ รัว ๆ
windBladeCast:489 windBladeTick:491 windBladeHit:495
§501 อัลติ Sonic Boom Strike (เดิม Eye of Heaven)
windUltCast:505 windUltTick:508 windUltSweep:533 windFloatZ:541 windShieldPitch:544 windSnapP:548 windSnapW:549
§552 สกิล (ผู้ใช้ 2026-11-08: รีดีไซน์ทั้งชุด — id เดิมไว้ให้ชุดสกิล/tune/…
W_WL:554 W_DR:560 W_VX:566 W_VO:572 W_FW:578 W_UL:588

## js/10-net.js (211) — 
PREFIX:4 NET:5 RC:9 TURN_SERVERS:12 ICE:13 PEER_OPT:14 TURN_URL:16 ICE_READY:18 JN:22 LAG:24 lagDo:25 hostSend:26 LOBBY:27 genCode:28 sendAll:29 NETD_KEYS:33 NETD:33 netDeltaReset:34 netDelta:35 NET_MAX:49 _netTE:49 netSendSnap:50 NET_QMAX:70 NETU:72 netUndelta:73 setStatus:79 hostGame:81 hostPeer:90 netConnect:110 joinWatch:121 joinFail:136 netLost:142 joinGame:157 joinPeer:168 clientOnData:183 leave:199 leaveRoom:201

## js/11-host.js (598) — 
G:4 EVL:4 EVN:4 hostLast:4 tickN:4 emit:5 feed:6 banner:7 plist:8 cleanName:9 SKBUF:11 freshStats:12 newPlayer:19 djOk:23 emptyInput:24 frameOk:26 addPlayer:27 initHostLobby:36 lobbyMsg:43 lobbyTeam:45 broadcastLobby:46 INPN:48 hostOnData:49 hostDrop:84 hostRemove:93 validate:109 hostMapNext:125 hostStart:137 PSTAMP:164 matchReset:166 hostToLobby:167 MIDJOIN:174 modeCap:175 midJoin:176 CHATT:195 chatRelay:196 emoHost:204 resetBody:206 fmap:213 spawnPts:214 teamPts:216 spSpread:218 placeAll:219 respawn:231
§250 ลูปหลักฝั่งโฮสต์
hostTick:251 angDiff:268 cH:270 vR:271 updatePlayer:273 hitProp:529 damagePropsIn:536 nearUseProp:537 useProp:538
§544 Squads (Castle Strike arcade, user 2026-12-04, notes/arcade-strike.md)
SQ_NAMES:548 sqSize:549 sqCount:550 sqMembers:551 sqLeader:552 sqPut:553 sqFix:555 sqToast:569 sqCmd:571
§592 Arcade loadout (Castle Strike, notes/arcade-strike.md)
arcMode:594 kitFor:595 kitModeFix:598

## js/12-buildings.js (476) — environment damage / rays / collision shared by breakable things
BLDON:4 bldMoundH:5 damageEnv:7 bldRay:16 aimClip:21 aimLineH:29 aimRay3:30 projEl:57 bldPush:62 updateBldg:68
§69 ของบังในแผนที่ไฟล์ที่พังได้ (หิน เสา รูปปั้น ต้นไม้ โคมไฟ ลัง ...) — …
BRKDEF:73 BRK_M:73 BRK_MCOL:73 BRK:74 genBrk:75 brkApply:82 brkStage:87 hitBrk:88 damageBrkIn:96 brkSnap:102 brkParse:103
§104 ตารางช่อง (spatial grid) สำหรับแมพใหญ่: หาเฉพาะของใกล้ ๆ แทนวนทุกชิ้น…
SG:107 OCX:110 OCY:110 obsD2:112 obsLo:113 obsRR:114 obsOut:116 obsEach:118 obsBox:119 sgObs:120 sgProps:120 sgGrid:121 sgNear:128 _sgCR:133 _sgCW:133 _sgCB:133 _sgCO:133 _sgPO:133 _sgPB:133 _sgPP:133 _sgM:133 _sgE:133 _sgA:133 _cwLast:135 collideWorld:136 shoot:177 eShoot:205 foesOf:212 breakShield:220 ULT_RATE:227 ultActive:228 NO_ULT:231 ULT_COST:232 ULTG:233 ULT_CHG:234 ultMax:235 ultPts:236 lifesteal:237 impactProjectile:239 damage:240 playerDown:320 killProj:346 explode:363 hitTarget:375 hitProjectileTarget:379 updateProjectiles:397 projStep:405

## js/12-city-dmg.js (270) — เมืองพังได้ (designs/city-bot-battle.md ขั้น 4) — ข้อมูลที่ทุกเครื่อง…
CITY_FL:8 CITY_PW:8 CDMG:9 CITYD:16 cityOn:17 cityLayout:19 cityReset:29 cityApplyBox:45 cityApplyItem:46 cityHex:47 cityMark:48 cityRampSync:49 cityPanelAt:51 cityHitPanel:56 cityTowerStart:70 cityTowerStrip:76 cityTowerFall:80 cityHitItem:91 cityHitObs:100 _sgCD:105 cityDamageIn:107 cityTick:118 _sgCM:129 cityMoundH:130 cityMounds:140
§146 ข้างในตึก (2026-10-28 ผู้ใช้: เดินเข้าได้ 1–3 ชั้น มีทางขึ้น • ผนังนอ…
CIN:150 cityInterior:151 cinSlabOn:180 cinOpenPanel:182 cityIwHit:184 cityRampHit:186 cinIwSegs:189 cinIwRects:190 cinSecAt:191 citySecHit:193 cinIn:195 cinHole:196 cinRampH:197 _sgCI:198 cityBoxGrid:199 cityRoomAt:200 cityFloorH:202 cityCeilH:207 cinWallRect:211 cityCollideIn:214 cityProjIn:224 _sgCS:242 citySolidAt:243 cityRay:252 cityRoomBox:255 citySnapB:256 citySnapS:257 cityParse:259

## js/12-efs.js (78) — 
EFSV:9 EFS:10 efsLv:11 efsBuild:12 efsBreak:28 efsRepair:29 efsDist:30 efsHeat:31 efsProj:36 efsEnv:42 _efsHit:46 efsTick:47 efsSnap:67 efsParse:71 efsHostView:78

## js/12-fcs-bridge.js (113) — 
BSKV:10 BSKN:11 bskBuild:14 bskGround:38 bskOutline:40 bskSegs:53 bskInPoly:63 bskCut:65 bskStage:70 bskSetSt:71 bskHit:75 bskEnv:84 bskSnap:93 bskParse:97 bskRepair:104 bskExport:106

## js/12-launch.js (39) — 
LAUNCH:4 launch:10 launchTick:22 launchWall:31 launchWallHit:39

## js/12-pnl.js (226) — Breakable panels (แผ่นพัง) — Map Builder pn_wall → data.pnl (guides/D…
PNDEF:13 PN_BODY:17 PN_CH:18 PNL:19 PNG:19 pnGT:20 sgPnl:21 _sgPN:22 _sgPN2:22 _sgPN3:22 pnlGen:23 pnTP:37 pnTopF:38 pnLoc:39 pnWorld:40 pnCU:41 pnL3:43 pnP3:45 pnCellPos:46 pnCellUW:47 pnSolid:48 pnMark:49 pnlLinks:51 pnlSupport:69 pnEmit:77 pnBreakAll:81 pnStage:82 pnlHit:84 pnDmgCell:98 pnHitFx:103 pnlEnv:105 pnSeg:115 pnlRay:122 pnlSolidAt:127 pnlProj:130 pnlCollide:136 pnPileCols:154 pnPileAt:158 pnlTopH:163 pnlMoundH:172 pnlTick:174 pnlSnap:180 pnlParse:185
§191 old houses → panel groups (same footprint as BLDDEF: walls wh m, gabl…
PN_HOUSE:194 pnHouse:195 pnlHouseConv:223

## js/13-enemies.js (171) — ศัตรู (โหมด Co-op)
spawnEnemy:2 setupWave:19 bossPhase:36 enemySlam:44 updateEnemies:55

## js/14-mode-rules.js (112) — กติกาของแต่ละโหมด
hostPick:2 clearField:10 modeLogic:11 endMatch:85 matchOver:112

## js/15-arena.js (71) — 
AR_SIDE:7 AR_TEAM:7 AR_MAX:7 arPads:8 arOn:9 arState:10 arBusy:11 arReady:13 arNames:21 arenaTick:22 arStart:43 arEnd:51 arReset:57 arAddBots:64

## js/15-bot.js (405) — 
BOT_LV:8 BOT_SKIP:16 botKit:17 botPersona:24 BOT_TEAM:25 BOT_MAX:25 bots:26 humans:27 botInZone:29 spawnBot:36 OWNED_K:50 clearOwned:51 removeBots:52 TDML_V:57 TDML:58 tdmLanes:59 tdmLaneTick:70 tdmLat:77 tdmAlong:77 tdmLaneGoal:79 botPickTarget:86 BOT_PB:109 botPlay:111
§236 บอทยืนนิ่ง (ห้องฝึก): หุ่นผู้เล่น = ไม่ทำอะไร • บอทโชว์สกิล (ai.show)…
showName:237 showBot:238 stillBot:239 trShowCmd:254 aiBot:278 trBotCmd:356
§365 บอทในห้องรอ (ผู้ใช้ 2026-10-31 "สร้างห้องเล่นกับบอทได้")
BOT_MODES:369 lobbyBots:370 lobbyBotAdd:371 lobbyBotFill:380 lobbyBotCmd:385 lobbyBotAddTeam:390 lobbyBotSet:391 lobbyShuffle:395 botAiFresh:399 lobbyBotsStart:403 botDebug:405

## js/15-botnav.js (178) — 
NAV_MAPS:14 NAV_EYE:14 NAV:15 navOn:17 navSig:18 navEnsure:27 navBuild:33 navCell:56 navWalk:57 navRay:59 navFree:64 NAV_BRK:71 navBrkPen:72 navPath:80 _navFoe:98 botThink:101 BOT_ARC:108 botArcade:109 botThink0:118 botNav:132

## js/15-botplay.js (338) — 
BOT_RANGE:7 botMem:10 botWallBehind:12 _bspd:22 botSave:24 botFireCanNova:25 botFireCanSnap:29 botWant:42 botLightSupport:108 botClassPlanFor:132 botClassAim:133 botClassGround:138 botClassTarget:139 botClassLane:145 botClassPlan:148 botWindPlan:164 botNaturePlan:239 botCombo:309

## js/15-modes.js (441) — 
sendPriv:5 TASKF:9 taskPts:10 raceRings:11 modeInit:17 spawnDummy:66 trainTick:71 TR_KEYS:90 trTeams:92 trCmd:106 hostEndTraining:139
§141 ควิดดิช
quidThrow:142 quidDrop:148 quidArea:154 quidTick:155 snitchTick:191
§214 แข่งไม้กวาด
raceTick:215 raceRank:237
§247 แบทเทิลรอยัล
brTick:248 ITEMN:262 brPick:263
§272 หาลอร์ดโวลเดอมอร์
impActions:273 startMeeting:311 hostVote:318 meetTick:323 impCheck:342
§350 ระเบิดที่ตั้งเวลาไว้ (ลูกไฟมังกร / คลื่นไฟ)
bombTick:351 modeSnap:364
§389 สร้าง snapshot ส่งให้ทุกเครื่อง
r1:390 DEFP:392 packP:393 unpackP:394 makeSnap:395 PROF:413 pf:414 hostSent:415 hostLoop:416 HLW:431 pingN:441

## js/15-siege.js (353) — 
SGV:14 SG_TEAM:28
§29 loot-phase items (designs/castle-gameplay-concept.md "ลำดับแมตช์ใหม่"…
SG_ITEMS:34 SG_ITEM_T:37 SG_CARRY:38 sgF:39 sgCore:40 sgZone:42 sgPolyBB:44 sgPolyIn:45 sgPolyD:46 sgZoneIn:48 sgInZone:49 sgZonePt:51 sgCapT:53 sgCapMul:54 sgCapBack:55 sgSpawn:56 sgInit:57 sgWallsApply:66 sgWallDmg:71 sgWallHit:77 sgWallEnv:78 sgStop:83 sgTick:84 sgCoreDown:126 sgPhaseGo:140
§148 loot phase (after core b = S.ph-1 fell, between the retreat and the n…
sgLootR:149 sgHasLoot:150 sgLootGo:151 sgLootEnd:159 sgItemsTick:164 sgEnd:176 sgResult:178 sgSnap:184 SGB:195 sgBotTarget:197
§207 team plan (user 2026-11-22: don't trickle in one by one)
SGT:210 sgTeamPlan:211 sgBotMode:232 sgBreachAim:246 sgBotGoal:253 sgBotIn:272 sgBotLoot:281 sgUnstick:293 sgBotThink:306

## js/16-voice.js (89) — ไมค์ (WebRTC audio แบบ mesh: ทุกคนโทรหากันตรงๆ)
VOICE:4 rosterIds:5 toggleMic:6 voiceSync:20 teamOn:37 teamOf:38 applyVoiceGates:39 VAC:49 onIncomingCall:50 voiceLevels:62 speakingIds:70 updateVoiceUI:76

## js/17-input.js (66) — 
INPUT:4 mouseX:5 mouseY:5 showBoard:5 SET_DEF:6 SET:7 KEYACT:9 KMAP:10 PMAP:10 SKORD:11 rebuildKeys:12 keyName:22 _rebind:24 MSANE:50 mouseSane:51 cvEl:66

## js/18-audio.js (315) — 
AC:4 MASTER:4 SFXBUS:4 REVERB:4 NB:4 WIND:4 TOOL_CTX:6 toolSoundOn:7 masterGain:8 toolSoundApply:9 sfxLast:11 ac:12 outNode:33 tone:48 noiz:54 snd:61 sfx:124
§126 ไฟล์เสียงจริง (โฟลเดอร์ audio/) — เริ่มโหลดเมื่อ ac() ถูกเรียกครั้งแร…
SFXN:128 SFXV:129 SFXR:130 SFXSYN:131 BUF:132 AUD:132 loadBuf:133 loadSfx:134 playBuf:139 AMB:147 ambKey:148 ambLoad:149 ambTick:150 MUSF:161 MUSF_VOL:162 STINGERS:162 musicEl:163 fadeMusic:171 stopFileMusic:175 isWin:176 wantTrack:184 mapTrack:193 audioPrefetch:195 fileMusicTick:201
§218 "เพลงของฉัน": เลือกไฟล์เพลงจากเครื่องตัวเอง เล่นแค่ในเครื่องนี้ (ไม่อ…
MY:219 myDB:220 mySave:221 myLoad:224 myDecodeReady:230 myPlay:231 myNext:243 myClear:244 myInfo:245 windUpdate:251
§265 เพลงประกอบ (สร้างสดตามแผนที่)
MUSIC:266 THEMES:267 padNote:272 musicTick:279 toggleMusic:308

## js/19-client.js (381) — 
cv:4 cx:4 DPR:5 SW:5 SH:5 resize:6 VIEW:12 screen:13 lastBuffKey:13 overShown:13 lastCount:13 PARTS:14 TEXTS:14
§15 งบเอฟเฟกต์ (VFX budget)
VFXB:20 combatFxParams:21 FULL_COMBAT_VFX:22 combatVfxReduced:23 _apush:24 vfxQual:33 vfxBegin:35 vfxEnd:39 vfxOnce:41 vfxExtra:43 FXERR:45 PCOL:46 setScreen:48 onLobby:62
§68 ภาพของโฮสต์ลื่น (ผู้ใช้ 2026-10-31 "ขี่ไม้กวาด/กระโดด กล้องสั่น")
HVB:72 HBOLD:72 hbReset:73 hbPush:74 hbPair:77 onSnap:81 snapApply:85
§97 บัฟเฟอร์ snapshot (ลูกข่าย, ผู้ใช้ 2026-10-22 "เล่นออนไลน์ให้ลื่น")
SBUF:100 NETOLD:101 sbufReset:102 sbufPush:103 sbufAdvance:113
§125 ทำนายตัวเอง (ลูกข่าย): ตัวเราขยับทันทีที่กด ไม่ต้องรอโฮสต์ตอบ
PRED:128 predictMe:129 myPos:151
§153 เอฟเฟกต์
SMOKE_K:156 burst:157 smoke:170 ring:171 floatText:172 shake:173 weaponContactAge:174 weaponImpactAge:190 wandPos:195 impactFX:197 explosionFX:220
§232 เอฟเฟกต์คาถาใหม่
ZV:233 COLB:233 WVV:233 GLV:233 ICEV:233 SLV:233 ULTV:233 OBV:233 _iceDisc:235 _iceEdge:236 _iceSpk:237 iceFloorMat:238 _icePlane:239 _icePathMat:240 _iceWvM:240 iceWvMat:242 _iceShardGeo:255 _isM:258 _isQ:258 _isP:258 _isS:258 _isY:258 iceShardTrail:259 _iceShardMat:264 PFSL:268 PF_PATHS:268 PF_CUR:268 pfPathAdd:269 pfLead:275 pfChaikin:279 pfPathBuild:281 pfPathTick:292 makeIceFloor:295 ICE_WV:330 updateIceFloors:331 FLASHM:344 FLASHING:345 flashModel:346 endFlash:359 tickFlash:360 GHOSTM:362 SOLIDM:362 ghostOf:363 setGhost:369 hitSparks:377

## js/20-vfx-pyro-storm.js (1221) — Dragonfall (ภาพ)
makeDfCircle:3 stormCircleCyan:21 DFV:26 dfCracks:27 updateDfCracks:37 _domeAim:38 domeChargeOrb:39 _spearUp:47 _spearDir:47 _spearA:47 _spearB:47 DOME_SPEAR_LEN:48 stormDomePath:49 stormDomeSpearFX:53 stormDomeHoverFX:84 stormDomeReadyFX:108 stormDomeGroundPoint:129 stormDomeFracture:132 stormDomeFloorPullFX:178 stormDomeFieldFX:205 SDOME_POSE:242 stormDomePose:243 dragonfallFX:307
§377 สายฟ้า (ภาพ)
TBN:380 TBA:380 TBF:380 TBMAX:380 _tv:381 _tt:381 _ts:381 _tw:381 tbFalloff:384 tbLayer:387 TBL:393 TBO_MAX:395 tbOrbLayer:396 TBC:399 _tcc:400 domeCyan:401 domeGold:402 tbGet:403 TBLUE:406 TBFIRE:406 tboltB:407 tbolt:408 tboltP:420 _tbW:423 _tbA:423 _tbC:423 _tbS:423 _tbF:423 tbWrite4:424 tbSet:432 updateBolts:433 LATER:464 STV:464 SBV:464 SDV:464 TSV:464 CLV:464 stTgPos:466 STCLAW:470
§474 รอยกรงเล็บ (อัลติสายฟ้า): รอยข่วน 3 เส้นโค้งปลายแหลมขนานกัน ตั้งขวางห…
clawGeo:477 clawRakes:482 updateClaws:496 later:504 stFade:505 stBeam:506 STHIT:512 STBASH:512 stBashLean:514 shellPt:521 stormReworkField:522 stormAllyBranchFx:550 updateStormV:568 _ev:616 GODPTS:618 bWorld:620 stormClawStop:624 CLAWFX:630 stormClawRangeFX:631 updateClawFX:661 stormClawSwipe:674 stormAllyMarkTexture:722 stormAllyMarkGlyph:734 STBEAM:749 stormFX:750 STHUD:906
§907 Lightning Mark target pick HUD (user 2026-12-01)
SMKP:911 smkPickTarget:912 aimBrackets:918 smkPickDraw:924 SMKP_ICO:932 smkPickDom:938 drawStormHud:958
§1005 Storm round 2 (user 2026-11-28): Thunderbomb charge/burst, Storm Dome…
STORM_BOMB_CAM:1006 stShellMat:1007 stBranches:1013 STRING:1022 stRing:1023 stRingTick:1027 STSHELL:1030 stShell:1031 stShellTick:1037 stormPulseCharge:1042 stormPulseBurst:1054 stormDomeAim:1062 stormDomeMuzzle:1069 SMK3:1080 smkMats:1081 smkBolt:1086 smkOutMat:1093 smkOutline:1095 stormMarkArea:1100
§1115 Thunder Flash (Storm ult, js/09-storm-flash.js): the body vanishes an…
TF_KEYS:1122 TF_UP:1122 tfRng:1123 tfPath:1124 TF_MAT:1128 tfMat:1129 tfCoat:1130 TF_TAIL:1142 TF_BOX:1143 tfBar:1144 tfStarTex:1147 tfStar:1151 _tfA:1154 _tfB:1154 _tfX:1154 tfSetBar:1155 tfTails:1158 tfView:1166 tfZap:1172 tfTailZap:1174 tfPop:1177 TF_CAM:1180 tfGap:1181 tfBarTo:1182 tfBody:1186

## js/21-vfx-frost.js (228) — น้ำแข็ง (ภาพ): ชิ้นผลึก/หนาม/แผ่นน้ำแข็งชั่วคราว (โผล่ → ค้าง → หด) •…
FRV:2 _cryG:3 _spkG:3 _plateG:3 _hexG:3 _iceFxM:4 _frostM:4 iceFxM:5 frostM:6 ICEP:8 _im4:8 _iq:8 _ie:8 _ip:8 _is:8 icePool:9 iceBit:10 iceChips:13 updateFRV:14 iceRing:24 chillFX:25 makeSlash:41 _wbGeo:49 crescentGeo:51 makeWaveBlade:54 WGH:68 updateSlashes:69 _glGeo:82 _glMat:82 _glMat2:82 makeGlacier:83 updateGlacierVis:114 updateOrbShots:123
§133 คลื่นดาบน้ำแข็ง (ผู้ใช้ 2026-11-11): เส้นเสี้ยวบางคม ขอบหน้าขาว หางเป…
_fsl:135 FSL:135 frostSlashGeo:136 frostSlashGet:141 frostSlashPut:151 updateZV:152 WM3:228

## js/22-models.js (397) — โมเดลจากไฟล์ (.glb จาก Blender) — ข้อตกลงฝั่งคนปั้นอยู่ใน guides/ASSE…
classicStudent:5 MODELS:6 modelManifest:7 gltfLoader:12 loadModel:17 modelInst:33 modelOr:34 prefetchModels:46
§48 Animation จากไฟล์ (Blender Actions) + โมเดลตัวละคร/ศัตรูจากไฟล์
ANIM_ALT:51 makeAnimator:52 animResolve:57 animPlay:58 _animN:68 animLod:69 animTick:70 lookTint:111 tintModel:115 shareSkinSkeletons:130 batchStudentSkin:138 _palPx:157 palPixels:158 _s2l:161 mergeStudent:162 _matTw:197 matTwin:198 useFileModel:202 rigStage:236 fileVariants:238 GDX:241 gdParts:242 lookGender:251 fileBroom:260 _rq:264 _rq2:264 _rq3:264 rigBind:265 rigStd:276 rigSync:277 FILE_MODELS:290
§292 VFX จากไฟล์ (รายละเอียดฝั่งคนทำอยู่ใน guides/ASSETS.md)
VFXL:298 FLIPL:298 FLIPS:298 prefetchFx:299 playVfx:300 vfxSeq:346 flipTex:351 playFlip:359 fileFx:374 zoneFx:381 clearVfx:382 updateVfx:383

## js/23-props-bld-view.js (317) — prop ฝั่งแสดงผล
PROP_BATCH_TYPES:2 PROPV:3 propFallback:5 farCull:34 PROP_BATCH_SRC:35 _propMatrix:35 propBatchSource:36 propBatchMesh:51 propBatchWrite:58 propBatchAdd:62 propBatchRemove:74 syncProps:79
§122 flying debris (city towers / props): chunks fall, bounce, then rest a…
CHARM:124 DEBRIS:124 _bldIce:125 charMat:126 bldIceMat:130 updateDebris:132 debrisDrop:147 debrisCap:149 clearDebris:150 drawPropHint:151 FWV:164 fwIceMat:165 fwShardGeo:177 fwBoxGeo:181 fwallPostView:182 fwallPostTick:193 syncWalls:198
§218 ของบังในแผนที่ไฟล์ที่พังได้ ฝั่งแสดงผล (สถานะจาก BRK[].st — host js/1…
BRKV:221 BRK_COL:221 brkSetup:222 BRK_CM:241 brkCrackMat:242 brkClip:258 brkYc:273 brkStump:275 brkSync:285 BRK_ZERO:306 brkFall:308

## js/24-minions-view.js (68) — สัตว์เวท: โมเดลโปร่งแสง + ซิงก์จาก snapshot (MN)
MM3:2 makeMinion:3 syncMins:36 drawMinBars:58

## js/25-efx.js (474) — efxFX: ภาพของ event "efx" ทุกคาถา (หนึ่ง case ต่อหนึ่งเอฟเฟกต์)
efxState:4 efxFX:21 an:47 rr:47

## js/26-fx-events.js (286) — fx(ev): เอฟเฟกต์+เสียงของทุก event จากโฮสต์ • statusFX (สถานะบนตัว) •…
onfOutlineMat:4 onFireFX:6 statusFX:17 fx:44
§254 overlay: เลือกบัฟ / สรุปผล
choosePick:255 syncOverlays:260 showOver:281

## js/27-world.js (669) — 
S3:4 tx:4 tz:4 CITY_KERB:7 cityKerb:8 GY:9 TW:9 hdr:10 PTG:15 gl:23
§37 เงานุ่มแบบ PCSS (contact-hardening): ใกล้จุดสัมผัสคม ไกลจากวัตถุที่บั…
PCSS:40 scene:73 cam:75 composer:76
§77 ท่อภาพ (post-processing): ฉาก → ชั้นเอฟเฟกต์นุ่ม (FXPass) → แสงฟุ้ง →…
rpass:87 fxScene:89 SOFTU:91 SOFT_GLSL:92 FXMATS:94 fxMat:95 softify:97 HAZE_U:102 AOU:106 GFX:112 AO_ON:113 AO_HEAD:114 AO_CALC:118
§132 Wet ground + reflections (rain, js/76-weather.js) — pixels whose dept…
WETU:135 WET_GLSL:137 WET_MAIN:145 AO_COPY:164
§186 TAA (ลบขอบหยักแบบสะสมหลายเฟรม) — กราฟิกสูงเท่านั้น • ปิดด้วย ?notaa
TAA:189 TAA_FRAG:190 _taaH:205 taaWanted:206 taaBegin:207 taaEnd:215 taaFinish:216 taaQuad:218 taaWarm:221 taaResolve:223 AO_COPY_DRY:233 AO_RT:234 fxPass:263 fxWetWarm:265 bloom:266 GRADEU:273 gradePass:295 aaPass:313
§315 คุณภาพกราฟิก: auto = ปรับความละเอียดเองตาม FPS / high = สวยสุด / low …
GQ_OPT:318 GQ_PRE:342 GQ_NAME:349 GQ:350 gq:353 gqSave:354 gqPreset:355 gqSet:356 gqMode:359 gqSync:360 QUAL:361 QUAL_NAME:363 qDyn:364 qualPR:365 gqShadowSize:370 aoApply:372 applyQuality:373 qualTick:399
§415 ประหยัด CPU สำหรับเครื่องอ่อน (ผู้ใช้ 2026-11-06 "เครื่องผู้เล่นแย่กว…
qualCS:419 CULL:420 cullTick:421 texCanvas:432 glowTex:433 stoneTex:434 runeTex:440 glowMats:448 glowMat:449 STONEM:451 stoneMat:452 shadowAll:453
§456 clear midday sky (user refs 2026-11-24: anime key-art noon) — baked O…
SKYC:461 skyBakeClear:463 skyBake:550 SKY:555 hemi:587 moonL:589 LDIR:593 setSky:594 SKYB:610 skyFollow:611
§612 เงาตามผู้เล่น
SHD:616 _shF:617 _shR:617 _shU:617 _shC:617 _shY:617 SHD_DM:621 shadowDepthSplit:622 shadowFollow:627 shadowSoft:647 LPOOL:649 MLS_N:655 MLS:655 mlsPoint:657 _mlsP:659 mlsInScene:660 mlsTick:661

## js/28-city-build.js (386) — เมืองมักเกิ้ล (ลอนดอน) — ภาพ • ข้อมูลอยู่ js/02-city.js • โมเดลจาก as…
CITY_WIN:4 cityWinTex:5 cityEmTex:10 cityBoxGeo:16 buildCity:21
§102 ข้างในตึกกลวง (ภาพ — ผัง I จาก cityInterior js/12-city-dmg)
cityInteriorView:106 cityHideIn:147 cityMoundView:153
§176 ชุดโมเดลลอนดอน (assets/city/*.glb จาก assets/src/city_kit_build.py)
CITY_STY:181 CITY_VEH:188 cityFacade:190 CITYK:203 _cZ:204 _cT:204 _cR:204 _cC:204 cityKitLoad:205 cityCull:227 citySet:233 cityTint:235 cityPools:237 cityShowBld:243 cityRubble:250 CITY_FALL:258
§259 ตึกไฮไลต์ล้มทั้งตึก (ขั้น 7)
_ctA:262 _ctB:262 _ctC:262 cityTowerPose:263 cityTowerAnim:271 cityTowerRubble:278 CAREA:292 cityAreaSync:293 cityViewSync:305 cityDebris:349 cityFX:358

## js/28-fcs-build.js (434) — 
buildFcs:5 fcsBridge:41 fcsRubbleMat:64 fcsCore:79 FCSB:105 fcsParView:106 FSH_V:120 FSH_B:121 fcsShellMat:123 fcsBlocks:138 fcsShellBuild:150 fcsParFall:165 fcsFallTick:172 fcsShellView:184 FPILE:192 _rfP:194 _rfQ:194 _rfS:194 fcsFadeList:195 fcsRubbleFade:200 fcsShellFall:204 fcsPileTick:213 fcsShellClear:231 EFS3:234 fcsFences:235 _efC:252 _efM:252 _efS:252 _efZ:252 efsView:253
§279 ภาพโหมด (ลูกข่ายทุกเครื่องจาก snapshot M.sg)
SGV3:280 sgClearView:281 sgFileBuild:284 sgViewBuild:290 sgZoneMesh:311 sgBarrier:327 sgSync:341 sgLootSync:364 sgDust:385 sgFx:386
§392 HUD
sgTop:393 sgLootHud:396 sgHud:404

## js/28-fcs-castle.js (436) — 
FCSC:9 fcsCastleMat:10 fcsBannerTex:34 fcsGlowTex:44 fcsCastle:46 fcsCastleDressing:154 fcsCastleTick:175
§178 room pieces: look (js/02-room-*.js view(K,V)) — V = shared builder, m…
fcsRoomsView:179 DK_TEX:182 DK_GLSL:186 DK_FRAG:197 DK_SHAPE:257 DK_MATS:258 dkMat:259 dkUV:271 dkTri:273 dkBox:278 dkRev:280 dkGeo:281 dkRoad:307 fcsDecoFile:330 fcsDecoKit:346 MB_STYLE:390 _poOn:391 fileStyleScene:392 TORCH_BATCH:408 fcsTorchSync:409

## js/28-fcs-forest.js (261) — 
FF:7 FF_X1:8 FF_NS:9 ffGroundTex:11 ffParts:33 fcsForest:40 ffMerge:125 ffDetail:133 fcsRuin:160 ffSkyMat:203 ffMist:231 ffMistFrame:248 fcsForestTick:250 FFC:261

## js/28-fcs-hall.js (98) — 
HALL:12 hallWinRec:16 hallZones:18
§21 textures: pane = plain pale glass in a pointed arch (stone corners) •…
hallTex:22
§31 windows in the hall: {c centre, n inward normal, t along (viewer's ri…
hallWindows:32
§38 build (called once per world build, after the room view / file deco f…
hallBuild:39 hallEnv:85
§87 mood: blend by how far the camera is inside the hall rect (3 m soft e…
hallPre:88 hallPost:97

## js/28-fcs-props.js (156) — 
FRP:11 FRP_PV:12 FRP_PB:13 frpMat:16
§26 part builders: local metres, x along the prop, z across, y up. push(g…
frpBuild:27 fcsPropsBuild:75 fcsPropsView:101 fcsRoomBrkFx:110 FRP_DEB:111 frpDebris:114 _frM:128 _frQ:128 _frS:128 frpSet:129 frpDebrisTick:130
§139 wall hit marks (event 'rwh'): decal quads on the wall face, ring buff…
frpMarkTex:140 fcsWallHit:144

## js/28-maps-build.js (851) — สร้างแผนที่
CANDLESYS:2 builtMap:3 builtKey:3 world:3 TORCHES:3 CANDLES:3 FIREFLIES:3 CRYSTAL:3 RUNE:3 SNITCH:3 BANNERS:3 SNOW:3 WCACHE:5 WCACHE_MAX:5 wkey:7 buildWorld:8 addW:48 _prewarmed:50 prewarmShaders:51 batchStatic:70 makeCandles:95 updateCandles:104 buildCastle:113 buildHogsmeade:179 buildGreatHall:254 buildForest:324
§421 ทุ่งหญ้าฮอกวอตส์ (เย็น)
ringTrees:422 grassTex:431 buildMeadow:432
§451 ทะเลสาบน้ำแข็ง (กลางคืน)
buildLake:452
§473 ซากลานประลอง (เย็น ทราย)
§474 Test Place (ห้องฝึก): พื้นตารางเรียบๆ กลางวัน + วงโซนเสกมอนสเตอร์
§475 บรรยากาศที่ใช้ร่วมกัน (แผนที่จากโค้ด + แผนที่จากไฟล์ผ่าน fx ใน guides…
makeSnow:476 makeFireflies:483 makeSnitch:490 fileMapFx:497
§507 แผนที่จากไฟล์ Blender (guides/MAP-DESIGN.md)
terrGeo:509 buildFileMap:517 fileMapLight:523
§540 Phase layers (Map Builder "Phase Layer", user 2026-11-25)
PHL:543 PHK:543 PHGD:543 PHGG:543 phOf:544 phLayers:545 phTick:546 fileMapBody:555 replaceMeadowTufts:600 tickM:642 TRPAD:643 ARPAD:643 SHPAD:643 signTex:644 testSign:645 buildTest:652 buildRuins:757 buildPitch:782

## js/28-pnl-build.js (327) — Breakable panels — view (state = PNL in js/12-pnl.js)
PNV:7 PN_BATCH:8 PN_MI:9 PN_GLSL:10 pnlMat:66 PN_RUB:138 PN_HEAP:139 pnlCls:146 PN_ZU:155 pnlGeo:156 pnlBuild:240 pnlBatch:266 pnlBatSet:288 pnlSyncOne:293 pnlView:316 pnlFX:319

## js/29-characters.js (444) — ระบบผ้า (เสื้อคลุมพลิ้วตามการเคลื่อนที่)
makeCloak:2 updateCloth:10 wandNamed:34 wandSparks:83
§92 โมเดลนักเรียนเวทมนตร์
SHGEO:94 SHMAT:94 SHTEX:94 sGeo:95 sMat:96 bMat:99 matKey:101 bodyPatch:107 BODYM:114 bodyMat:115 plainMat:120 mergeBody:121 sStripe:157 hashStr:158 stripeTex:159 shieldMat:160 addStatus:168 makeStudent:174 makeEnemy:281 keepTex:419 keepMatSet:420 disposeMaterial:421 disposeTree:427 disposeObj:439 PM3:440 EM3:440 JM3:440 matchViewReset:443 clearDyn:444

## js/30-particles.js (376) — อนุภาค 2 ชั้น: แสงเรือง (additive) + ควัน (normal)
PMAX:2 PGLOW_OCC:6 PLIT:6
§7 อนุภาคบน GPU (ผู้ใช้ 2026-11-06 ลองเล่นแล้วให้เปิดทุกคน • ?cpup = กลั…
PGPU:10 PGPU_F:10 PG_U:10 PGPU_HEAD:11 PGPU_DEAD:18 PGPU_MV:19 pgpuGeo:20 makePointSys:24
§73 เปลวไฟ: FLAME_STYLE 0 = อนุภาคกลมเรืองแสง (ไม่ใช้รูปเปลว) • 2 = แบบให…
PBLOB:75 PCEL:76 FLAME_STYLE:77 PTIME:78 NOISETEX:80 FLAMETEX_V1:86 FLAMETEX_V2:91 PSYS:101 FLAMELUT:125 FLAMECOL:128 flame:129 PFB:138 ptexUse:139 ptexLoad:165 colCache:167 colCacheV:167 col3:169 CURL:172 CURL_V:173 curlAt:174 pgpuSpawn:177 _pgF:191 updateParticlesG:192 updateParticles:209
§250 เอฟเฟกต์รูปทรง: แฟลช / วงแหวน / โดม / รอยไหม้ / สายฟ้า / แสงชั่วคราว
SHAPES_Q:251 SHAPES:251 FLASHL:251 LINES:251 LREQ:252 ringGeo:253 ringVGeo:254 arcGeo:255 domeGeo:256 fullGeo:257 discGeo:258 decalTex:259 FX:260 jag:280 SHB:294 _sbM:294 _sbQ:294 _sbE:294 _sbS:294 _sbC:294 SHB_GEO:295 _sbDecalMat:296 shbMat:297 shbMake:308 spawnShape:320 updateShapes:330 _cp:360 updateLights:361

## js/31-camera.js (391) — 
CAMDIP:2 _ssC:2 camDip:3
§4 กล้องมุมหลังไหล่ (แบบ Hogwarts Legacy)
yaw:5 pitch:5 lastPh:5 locked:5 CAMRS:6 SENS:7 saveSet:8 applySettings:9 camPos:18 camLook:18 overlayOpen:21 showPause:22 hidePause:24 MAPCAM:25 PLACE:27 placeKey:28 PLN:38 PLR:38 placeGeos:39 updatePlaceGhost:47 _aimD:71 rayTerr:73 CAMAIM:79 aimFromCrosshair:80 AIMZ:114 WBY:114 CAM_FRAMES:118 CAM_FRAME:139 CAM_TRACK:139 _camFocus:140 _camAnchor:140 _camWant:140 cameraFrame:141 camRoomK:179 _camOB:192 CAMSELF:193 camObsK:194 combatCam:207 combatCameraImpact:208 combatCameraCharge:212 combatCameraFrame:224 CAMFX:239 _cfx:240
§241 Skill camera keyframes (user 2026-12-13: "play the cam, not just shak…
CAMSEQ:246 CAMKEYS:247 _camEase:271 CAMJOLT:273 camJolt:274 CAMKICK:276 camKick:277 camKickAdd:278 camSeq:281 camSeqTick:282 camFxTick:293 updateCamera:298 _tfC:377 _tfL:377 _tfD:377 _tfQ:377 _tfM:377 _tfUp:377 TF_CAMP:378 tfCamBlend:379 menuCamera:387

## js/32-stage.js (319) — เวทีเมนู/ล็อบบี้: ห้องโถงมืด แท่นวงเวททอง เทียนลอย (ฉากแยกจากแผนที่)
stage:2 STAGE:5 STAGE_Y:6 stageSpots:58 stageChar:74 POSES:81 stageIdle:87
§109 เอฟเฟกต์หน้าเมนู (โชว์เฉพาะหน้าแรก ไม่โชว์ในล็อบบี้/หน้าสร้างตัวละคร)…
stageMenuFx:135 _sv:146
§147 ฉากประจำบ้าน (โผล่ตอนเลือกบ้านในหน้าสร้างตัวละคร)
CRESTTEX:148 crestTex:149 crestBanner:157 buildHouseEnvs:165 TONE0:213 _tc:214 stageTone:215 stageScreen:228 renderStage:229 drawStageLabels:290

## js/33-pyro-view.js (455) — ภาพของสายไฟ (pyroFX: ชาร์จ/พุ่ง/ดีดนิ้ว/กลายร่าง/Dragonfall/Colossus)…
§2 sync ตัวละคร/ศัตรู/ลูกเวท กับ snapshot
localVel:3
§11 ภาพของสายไฟ: ชาร์จลูกไฟ / ย่อตัวชาร์จพุ่ง / วงเวทพ่นไฟ / ดีดนิ้ว / กล…
_pw:12 pyHandBall:13 pyChargePos:14 simOf:15 makeColossus:16 makeMagicCircle:69 _fsGeo:79 fireShieldFX:81 pyFistWand:107 PFAIM:112 pyFistAimStep:113 pyFistAimMake:114 pyFistAim:122 pyFistAimHide:138 KINDLE_AIM:139 pyroFX:140 NOVAD:372 _novaGeo:372 novaDome:373 updateNovaDomes:378 frostMlCast:382 pyroNovaCharge:402 pyFire:418 pyTip:419 BLZV:422 blzOutlineMat:423 blzOutline:425 blazeLinks:430 blazeVignette:439 _kdS:446 _kdH:446 _kdD:446 _kdQ:446 _kdP:446 _kdW:446 kindleAimLate:447

## js/34-frost-view.js (448) — 
frGuardMat:2
§9 ภาพของสายน้ำแข็ง: ดาบ/ขวานน้ำแข็งที่ปลายไม้ ท่าฟัน โล่อัศวิน ไถล แช่แ…
iceMat:10 iceRim:11 makeIceSword:12 makeIceAxe:31 makeKiteShield:47
§59 อาวุธน้ำแข็งลอย (ผู้ใช้ 2026-10-22: "ร่ายคาถาให้ดาบฟันเอง ระยะเท่าเดิ…
makeIceCrown:63 frostCrown:68 FW_MID:75 FSW:77 _fsV:79 _fsW:79 _fsC:79 _fsD:79 _fsEase:80 frostSwapPose:82 fsShards:102 frostSwapLate:107 FWS:128 FWA:128 _fwM:129 _fwM2:129 _fwX:129 _fwY:129 _fwZ:129 _fwP:129 _fwS:129 _fwQ:129 _eo:130 _ei:130 _ss:130 fwAim:132 fwWeapons:133 FWP:135 FWT:135 fwChop:136 fwSweep:137 FF_RISE:138 fwIdle:139 FW12:146 FW3R:147 FW3:148 _io3:150 fwSwing:151 FWL_N:172 fwLink:173 fwMat:176 SLIDE_POSE:179 SLIDE_LEAN:179 _slQ:181 frostSlideHead:182 SLHL:191 slHeadRestore:192 _slAx:193 frostWandLink:194 frostFX:202 frostChopImpact:439

## js/35-sync.js (1622) — ซิงก์ผู้เล่น/ศัตรู/ลูกเวทจาก snapshot + ฉายตำแหน่งลงจอ (ป้ายชื่อ/ตัวเ…
§2 ท่าร่ายคาถาแบบนักเวทในหนัง Harry Potter (ผู้ใช้ 2026-10-22: "ยิงปกติท…
CPOSE_T:7 _ce:7 _cs:7 _cb:7 _caJ:9 _caJ0:9 CTWIST:12 counterArm:13 FARM:17 freeArmSpring:18 freeElbow:21 AMP_B:22 AMP_S:22 CP_BEND:23 CPOSE:25 _cpT:34 _cpR:34 CP_STEP:35 CPCOL:36 castStyle:37 castStart:38
§40 ท่าร่ายสกิล / อัลติ / โล่ (ผู้ใช้ 2026-10-22: "เกือบทุกสกิลควรมีการเห…
CANIM:45 SKFEET:101 SKANIM:103 skAnim:163
§164 Storm skill animations, 3 to pick per skill (user 2026-11-25): bigger…
STORM_ANIM_V:182 STORM_ANIM_PICK:213 _caT:214 _caR:214 CASPIN:216 CAFLIP:216 caSpinRestore:217 skillPose:218 _g2:264 wandTwoHand:265 characterPoseMix:272 characterStance:273 JUMP_LEGS:280 jumpLegPose:290 jumpCloakTurn:326 jumpCloakEuler:326 jumpCloakPose:327 readyBaseR:346 readyBaseL:346 castBaseR:347 castBaseL:347 jumpElbowPivot:348 clearJumpArms:349 jumpArmPose:355 _caEQ:363 _caEX:363 caElbowL:364 _caRQ:369 caElbowR:370 HEAD_DOWN:380 readyHeadTurn:381 readyHeadParent:381 readyHeadEuler:381
§382 Pose smoother (user 2026-12-07: every class, every move smoother, no …
PSM:387 poseSmoothBegin:388 poseSmoothEnd:391 readyHeadPose:405 readyAllowed:421
§426 Class stances (designs/class-stances.md, user 2026-11-24)
STANCE_STYLE:433 STANCES:434 STANCE_PICK:463 stanceOf:464 _stQ:465 _stX:465 _stZ:465 stanceSpine:467 stanceSpineOff:471 STANCE_WAND:473 stanceWand:474 _swA:486 _swB:486 _swD:486 _swQ:486 _swQ2:486 _swP:486 _swE:489 _swH:489 stanceWandTip:490 _stV:506 _stV2:506 _stV3:506
§507 Class look (always-on small VFX that tell the class, STANCES[..].fx)
stBone:509 stLoc:510 stArmPt:511 ST_TEX:514 stTex:515 ST_MAT:523 stMat:524 stMatNew:528 stRibbon:542 stRibbonSet:544 FIRE_TONGUES:545 ST_ARC:548 _stArG:551 stArcBatch:553 stArcWrite:574 stArcFinish:584
§592 Storm gold hands (user 2026-11-25)
ST_GOLD:594 _stGT:595 stGoldMat:599 _sgGA:601 _sgGB:601 _sgGC:601 _sgY:601 stTube:602 stormGold:603 _stArA:629 _stArB:629 _stArC:629 _stArD:629 _stArE:629 ST_GEO:630 FCOAT:635 fireCoatMat:636 fireCoatMesh:655 _fcA:660 _fcB:660 _fcD:660 _fcN:660 _fcM:660 _fcUp:660 fireCoatBend:661 stBuild:670 _stF:708 _stH:708 stCyc:709 stanceFX:710 classStance:838 natureReadyEuler:860 natureReadyArm:860 readyStance:861 jumpShoulders:904 CBLOCK:920 CBLOCK_PATH:921 blockPose:922 poseMirror:930 CAIM:938 _caA:938 _caB:938 _caP:938 _caQ:938 _caU:938 armYawAim:939 castPose:945 lateSkillPose:951 castPose0:952 clearCharacterCast:983 hitRecoilPose:988 syncPlayers:997 syncEnemies:1214 projGeo:1254 tailGeo:1255 _t1:1256 makeProj:1257 _a:1283 _b:1283 PJFX:1285 syncProj:1286 _awT:1399 animateWorld:1400
§1441 ฉายตำแหน่ง 3D ลงจอ (ป้ายชื่อ / ตัวเลขดาเมจ)
_v:1442 toScreen:1443 BURNC:1451 burnNum:1452 NAMETAG:1466 nameTag:1467 _hsO:1473 _hsQ:1473 _hsLo:1473 _hsHi:1473 hudSight:1474 SIGHT:1488 sightA:1489 drawLabels:1493 TEXTAG:1530 textTag:1531 drawTexts:1535 HITM:1547 DIRI:1547 drawXh:1549 drawCrosshair:1559
§1598 red rim on opponents (user 2026-12-09: hard to tell who is on the oth…
FOE_ALL:1600 foeOlMat:1601 foeOlPatch:1605 foeOlMake:1609 foeOutline:1611

## js/36-modes-view.js (175) — 
ROLE:4 KC:4 roleShowT:4 onPriv:5 MO:10 BREATHS:11 PFTR:11 clearModeObjs:12 ITEMC:21 healTex:22 makeItem:23 syncModeObjs:39
§144 หน้าประชุมโหวต (หาลอร์ดโวลเดอมอร์)
meetKey:145 myVoted:145 castVote:146 syncMeeting:152

## js/37-render-loop.js (137) — ลูปเรนเดอร์
lastFrame:2 HSTOP:5 hitStop:6 FXSTUDIO:8
§9 เก็บ shader ที่ compile แล้วไว้ตลอดเกม (ผู้ใช้ 2026-11-02 "เล่นกับบอท…
PINMAX:13 PINNED:13 KEEPSRC:16 pinPrograms:22 frame:25 _fpsAcc:42 _fpsN:42 _fpsLast:42 render:43 detailCull:92 viewDetailAt:95 renderGame:102

## js/38-hud.js (527) — 
hudPips:2 hudArc:6 drawReticleTimer:8
§17 HUD
rr:18 SLOTS:19 fmtTime:20
§21 ชิ้นส่วน HUD ธีมทอง-น้ำเงิน
HG:22 HG2:22 HUDF:24 hudTick:26 readyPulse:28 diaPath:30 plate:32 frameBox:38 bossTrail:46 drawBossBar:47 spellDia:67 thinBar:96 HUDAUTO:104 hudAutoStill:105 drawHUD:115 raceRankClient:210 drawModeHUD:214 MM:252 MMB:253 _mmO:253 drawMinimap:254 slotKey:333 mySlots:334 STATUS_ICO:346 SLOTS_IMP:347 BR_LOCK:348 CLUSTER:350 E_NEEDSTAND:351 slotState:352 drawBottom:380 drawBoard:395 FHUD:420 FHTEX:421 fhFrame:422 FH_EDGE:425 FH_CORE:425 fhMix:426 FHC:428 fhLayer:429 drawFireHeat:432 SNAPB:516 snapBanner:517 drawSnapBanner:518

## js/39-menu.js (355) — 
myLook:5 myColor:5 myKit:5 myLd:5 myName:6 renderMyHouse:9
§11 หน้าสร้าง/แต่งตัวละคร (ผู้ใช้ 2026-11-24: แบบรูปภาพ — เลือกเพศด้านบน,…
crLib:13 crSaved:13 crKitSaved:13 crOpen:13 crStep:13 crTab:13 crFirst:13 crKitOnly:13 crSlot:13 CRI:14 CRTABS:15 crWandTab:21 sw_:22 bt_:23 nameBox_:24
§25 รูปตัวอย่าง: เรนเดอร์โมเดลจริงด้วย WebGLRenderer เล็กแยกหนึ่งตัว → da…
CRT:26 crtSetup:27 crtDrop:37 _ctv:38 crtShot:39 crtImg:59 crtPump:64 crVar:73 crGdHair:74 tile_:75 grid_:79 crPanelSet:80 crRenderGender:86 crRenderStep1:89
§106 ขั้น 3: สาย + ชุดคาถา
ROLE_COL:107 roleTag:108 DESIGNED:109 spellTags:110 spellDescHTML:117 baseDescHTML:121 SB_THEME:129 ROLE_ORDER:138 sbFxRun:139 sbFxT:139 sbParts:139 crRenderKit:140 sbStartFx:169 sbFxTick:170 sbBurst:197 crAssign:203 crRenderHouse:212 crGo:219 crSaveName:231 crSetHouse:232 openCreator:233 closeCreator:242 lobbyKitSend:249
§286 ฉากเปิด (#intro) + ประกายบนหน้าเมนู (#menuFx)
TITLE:289 titleSpark:290 TSPR:292 titleSprite:293 titleDraw:294 titleLoop:304 titleGo:315 JOINQ:328 ovResult:348

## js/40-train-settings.js (278) — เมนูทดลอง (ห้องฝึก / Test Place)
trOpenF:2 trKey:2 trN:2 TR_OPTS:3 trToggle:4 trSend:9 trSync:14
§52 แท่นเสกบอท (โซนเสกบอท ห้องฝึก, trBotPad js/02): ยืนบนแท่น = เมนูขึ้น …
bpOpen:53 bpOn:53 bpKey:53 bpShow:55 bpSync:57 hovEl:127
§128 หน้าตั้งค่า
setRow:129 setTog:130 setTab:131 XHC:132 XHN:132 setOpts:133 SET_ICO:135 SET_EN:138 gfxPanel:141 renderSettings:148 drawXhPrev:178 openSettings:179 closeSettings:181 lobbyJoinTeam:205 lobbySquad:210 modeIcon:243 modeTitle:244 renderLobby:245

## js/41-debug.js (232) — เครื่องมือทดสอบสมดุล (ใช้ผ่านคอนโซล WD.bal / WD.dmgTest เท่านั้น ผู้เล่นปกติไม่เห็น)
§5 บอทต่อสู้แบบง่ายๆ: เล็งนำเป้า เดินรักษาระยะ+ส่ายไปมา ร่ายคาถาทุกครั้ง…
botBrain:6 _obsKeep:55 balArena:56 _balStash:59 balIsolate:60 balReset:63 balDuel:69 balTour:85 balTeamReset:100 balTeam:109 balCoop:137 balSpellTest:153
§176 Service Worker (sw.js): เก็บไฟล์เกมไว้ในเครื่อง เปิดครั้งต่อไปเร็วขึ้…
SWK:177 swSetup:178
§197 เช็คการ์ดจอตอนเปิดเกม
GPUC:200 gpuCheck:201

## js/42-fire-vfx.js (588) — ไฟแบบใหม่ (2026-10-19): shader ไฟเคลื่อนไหวจริง (noise ไหล) ใช้กับลูก…
FIRE_U:4 FIRE_GLSL:5 fireMat:27
§62 ชิ้นงานสำเร็จรูป
_fbGeo:63 _fbGeo2:63 makeFireBall:65 _ftGeo:73 makeFireTail:74 makeFireWall:77 FIREV:85 fireBlast:86 fireTemp:91 updateFireV:92
§97 ปีกไฟ (Dragonfall) จากไฟล์ Blender mesh_fire_wing (assets/src/fx_mesh…
makeFireWings:100 poseFireWings:107
§108 ชิ้นงานพื้น/กระแทก (รอบ Pyro 2026-10-19): พื้นแตกเป็นใย (ดำ + ไฟลุกตา…
_crackPaths:111 _crackGeo:120 _decM:124 _crackRibbon:126 fireCrackWeb:134 _charTex:156 charTex:157 _discGeo:160 scorch:161 _fruneTex:165 fruneTex:166 fireRune:174 _rockGeo:180 _rockM:181 _rockRestProx:182 rockChunks:183 fireGeyser:192 _mv1:200 _mv2:200 fireMeteor:201
§213 Pyro mid-range kit = code-built shader fire, orange (user 2026-12-09:…
pyroWaveFX:217 _spShaft:233 _spHead:233 makeFireSpear:234 pyroLanceFX:244 pyroLanceHit:251
§256 Flame Fist (user 2026-12-09 round 2): fire spirit summon, punches, gr…
makeFireSpirit:259 pyroSpiritFX:270 pyroFistInFX:280 pyroFistOffFX:285
§288 Flame Fist combo look (user 2026-12-10: big effects like a reference …
_shkGeo:291 _shkGeo2:291 shockRing:292 armTrail:297 pyroPunchFX:300 pyroSpinFX:312 _wzZ:327 _wzD:327 pyroWhirlFX:328 wzLine:338 pyroWhirlHitFX:344 pyroSlamFX:355 pyroFistHitFX:370
§374 อากาศร้อนบิดเบี้ยว (heat haze) — Blazeform "ออร่าความร้อน" (ผู้เล่น 2…
HZM:377 hazeMat:378 _hzPlane:388 _hzRing:389 hazeOf:391 fireBurn:396
§405 ไฟ 3 มิติจริง (volumetric) — ผู้เล่น 2026-10-19: "ไฟดูเป็นภาพ 2D เกิน…
NOISE3D:410 FIRE3D:419 _fvIdx:424 fireVol:425 fireVolTemp:470
§471 ไฟ 3 มิติที่ bake จาก Blender ทั้งก้อน (วิธี 1 — ผู้เล่นเลือก 2026-10…
FSEQ:475 fireSeqLoad:476 fireSeqReady:480 fireSeqVol:481 fireSeqAt:503 _sqA:510 _sqB:510 _sqX:510 _sqY:510 _sqZ:510 _sqM:510 fireSeqLine:511
§518 Fire v2 Hot Arm (user 2026-12-15, designs/fire-v2.md)
hotArmHand:520 hotArmFistFX:522 hotArmConeFX:543 drawHotArmHud:560 hotArmImpactFX:570 _haRing:576 hotArmChargeFX:577

## js/43-frost-vfx.js (145) — 
FROST_U:6
§7 shader น้ำแข็ง: ฐานน้ำเงินเข้ม → ปลายขาว • ขอบสว่าง (fresnel) • รอยร้…
ICE_VS:8 ICE_FS:11 _iceShM:24 iceShaderMat:25 iceModel:29
§33 มงกุฎหนามน้ำแข็งพุ่งจากพื้น (ภาพอ้างอิงจากผู้ใช้)
ICEM:35 iceBurst:36 updateIceMeshes:43
§50 Glacier Mist: หมอกเย็นลอยต่ำ ฟุ้งออกจากน้ำแข็ง (InstancedMesh 1 draw …
MISTTEX:51 MISTMAX:58 MISTP:58 MISTSRC:58 mistMesh:59 mistPuff:71 glacierMist:74 mistLine:78 mistArea:79 updateMist:80 mistWave:96 forgeRise:98 forgeAura:102 updateFrostV:104
§106 ดาบ/ขวานน้ำแข็งจากไฟล์ Blender (mesh_ice_sword / mesh_ice_axe)
_wpM:108 fileWeapon:109
§117 Ice circle (Permafrost): ริบบิ้นแสงวนเป็นก้นหอยบนพื้น + ผลึกลอยหมุนรอ…
SWIRL_FS:118 ICIRC:122 iceCircle:123 updateIceCircles:134

## js/44-vfx-kit.js (451) — 
§8 1) หางแสง
TRMAX:11 TRPTS:11 TRAILS:11 _trL:12 trailLayer:13 trailNew:22 trailPoint:25 trailStop:28 _tv1:29 _tv2:29 _tv3:29 updateTrails:30
§53 2) สูตรเอฟเฟกต์ = จานสี (ธาตุ) × แม่แบบ (ขนาด/ชนิด)
VFXPAL:57 VFXTPL:74 VFXSIG:86 VFXSIGK:94 VFXR:96 _palCache:99 palOf:100 _pc:103
§104 VFX level of detail (user 2026-11-24 "6v6 FPS drops a lot", guides/OP…
VLOD:108 vlodPrep:110 vlod:113 playFx:116 impactMe:129 foeWarn:132 nearMe:134 fxLayer:135
§167 3) ผูกเอฟเฟกต์ซ้อนชั้นกับเหตุการณ์ของทุกสาย (เพิ่มทับของเดิม ไม่ลบหน้…
EFXAUG:169 PJPAL:188 pjPal:190 ULTCOL:191 efxAug:192 VFXAUG_ON:199 fxAug:200
§221 3b) สนามรบ (designs/battlefield.md ขั้น 1, แบบ C): ทุกสกิลทิ้งควัน/ฝุ…
BF_EL:224 BF_CLS:224 BF_EXTRA:226 BF:229 BF_SKIP:230 bfAfter:231 bfPlay:255
§259 3c) สนามรบ ขั้น 2: รอยค้างบนพื้น + ซากรก ๆ (หายเองหลัง BF_LIFE วิ, เด…
BF_LIFE:263 BFM:264 BF_MK:265 BF_MKA:265 BF_MKR:265 bfMarkMesh:266 _bfQ:274 _bfQ2:274 _bfN:274 _bfUp:274 _bfS:274 _bfP:274 _bfMx:274 bfMark:276 bfAge:285 updateBfMarks:298 BFRS:303 bfRestPool:304 bfRestAdd:309 bfBinAdd:316 bfBinBuild:320 bfRest:325 bfScatter:331 _rockMat:339 bfCollapse:341 updateBfRest:348 bfClear:355
§359 3d) สนามรบ ขั้น 5: บรรยากาศตามความพังรอบตัว (designs/battlefield.md)
BFA:363 bfWreck:364 updateBfAir:369 bfRumble:392 updateBf:395
§398 4) เอฟเฟกต์ทั้งจอ (ค่าไปที่ GradePass ใน js/27-world.js)
SCR:399 impactFrame:402 screenFlash:403 screenRadial:404 screenKick:405 screenHurt:406 _scv:407 updateScreenFx:408
§427 Double jump wave (user 2026-12-08): flat brush-stroke shockwave under…
DJW:429 DJWV:429 DJW_FS:430 djWaveAt:440 djWave:441 updateDjWaves:448 updateVfxKit:451

## js/45-fx-runtime.js (437) — 
FXR:9 FXDEG:10
§11 โหลด
fxFetch:12 fxDefaults:13 fxBoot:14 fxOverrides:24 fxLoad:27 fxData:31
§32 ค่า: ตัวเลข / สูตร / ช่วงสุ่ม / เส้นโค้ง / สี
_fxExpr:33 fxExpr:34 fxEval:38 fxV:40 fxIsCurve:47 _fxCK:50 _fxCKon:50 fxCurveKeys:51 fxCurve:52 fxG:60 fxCol:61 fxPal:62
§63 ตำแหน่ง: กรอบของเอฟเฟกต์ (+x ขวา, +y ขึ้น, +z ทิศเล็ง) → พิกัดแผนที่
_fxw:64 fxAnchor:65 fxBase:70 fxLocal:74 fxDir:76 fxYawV:79 fxPos:80 fxPlace:81
§82 เล่น / หยุด
fxPlay:83 fxStart:84 fxStop:93 fxKill:94 fxClearAll:95 fxGate:97
§99 ทุกเฟรม
updateFx:100
§119 สร้างชั้น
fxN:120 VLOD_N:121 fxSpawn:122 fxTick:156 fxEnd:167
§174 อนุภาค
_fxrnd:175 fxUnit:176 fxCone:177 fxEmit:179 fxPart:196
§211 รูปทรง 3D
FXGEO:212 fxMerge:213 fxRibbon:218 fxGeo:224 fxEnergyMat:244 fxWaterMat:259 fxToonWaterMat:272 fxWindShellMat:288 fxToonMat:297 fxArmorMat:307 fxArmorLines:318 fxMeshMake:335 fxMeshTick:359 fxFlipTex:374
§379 หางแสง / รอยฟัน
fxTrailTick:380
§386 สายฟ้า
fxBolt:387
§393 ฟังก์ชันในโค้ดที่ไฟล์เรียกได้ (ชั้น t:"code")
FXCODE:394
§407 ผูกกับ event ของเกม (assets/fx/bind.json) — เรียกจาก fx(ev)
fxLoopName:409 blzFxName:410 fxLoopKeep:411 fshHitFx:413 fxBind:416
§427 แม่แบบ playFx เป็นไฟล์ (assets/fx/tpl/*, sig/*, rec/*)
fxTpl:429

## js/46-fx-make.js (356) — 
FXMK:10 MKD:11 mkRng:12 mkHash:13 mkNoise:15 mkL:17 mkR2:18
§19 ที่เก็บจุด/สามเหลี่ยม
mkG:21 mkPc:22 mkV:23 mkQ:24 mkAppend:25 mkCopy:26 mkFlat:27 _mkv:28 mkXf:29 mkThree:32 mkTRS:34 mkGrid:37
§38 ชิ้นส่วน (k) — พิกัด: ฐานอยู่ที่ y=0 (ยกเว้น sphere/box อยู่กลาง)
§39 ปั้นเอง (k:"poly"): จุด v + หน้า f (เลขจุด ทวนเข็มเมื่อมองจากด้านนอก)…
mkCC:40 MKGEN:51
§113 ตัวแต่ง (ทำตามลำดับ): เรียว → บิด → โค้ง → ขรุขระ → แบน(เหลี่ยม) → ขน…
mkDeform:114 mkOpts:125 mkPart:126 fxMeshBuild:139 fxModelBark:164 fxModelEmission:198
§207 โหลด
_fxMQ:209 fxMeshQueue:210 fxMeshLoad:211 fxMeshGeo:213 fxMeshSet:215 fxTexLoad:217 fxTexUse:220 fxTexNeed:223
§224 โมเดลงอกทีละชิ้น (ชั้น mesh: grow 0..1 เส้นโค้งได้, stagger, growBy)
FXGROWBY:226 fxGrowInit:227 fxGrowTick:229
§234 วัสดุภาพบนรูปทรง (mat:"tex") — ภาพที่วาดในสตูดิโอ (tex/…) ไหลบนผิว + …
fxTexMat:236 fxTexMatBind:249 fxTexMatTick:252
§253 เศษโมเดลกระเด็น (emit look:"model") — หิน ผลึก ขนนก เศษดาบ: หมุน ตกตา…
FXMP:255 MPLOD:259 MPLOD_PX:259 MPLOD_ON:259 fxMPParticleGeo:260 fxMPMat:265 fxMPGroup:269 _mpM:274 _mpQ:274 _mpE:274 _mpP:274 _mpS:274 fxMPUpdate:275 fxMPClear:289 fxMPSpawn:291
§295 อากาศบิดเบี้ยว (ชั้น warp) — ไอร้อน / คลื่นกระแทกบิดภาพ / เลนส์โป่ง •…
WB:298 wbInit:299 wbBegin:309 wbEnd:310 fxWarpMake:311 fxWarpTick:324
§332 ไฟ 3 มิติจากการจำลอง (ชั้น vol) — ไฟล์รูปแบบเดียวกับที่เพื่อน bake จา…
FXVOL:335 fxVolLoad:336 fxVolTex:340 fxVolSet:343 fxVolReady:344 fxVolMake:345 fxVolTick:348 fxPreAssets:353 fxAssetsWait:355

## js/47-earth-view.js (1515) — 
ECOL:9 EGUARD_BIG:14 EGUARD:14 EV:15 eW:16 EARTH_FIST_SCALE:17 eYaw:18
§19 ลายผิว (วาดเองบน canvas: หิน/ทราย + รอยร้าว + ขอบบล็อกแบบ Roblox)
ETEX:20 eTex:21 eFadeTex:35 eMat:37 eTMat:38 rockGeo:39 ROCKU:45 rockMesh:46 coneMesh:48 _eChunkM:50 eChunks:51
§53 Stand (บล็อกหิน/ทรายครึ่งตัวบน)
makeStand:55
§92 Rampage: เกราะลมหน้า Stand (ผู้ใช้: เหมือนอุกกาบาตตกโลก ต้านลม — เปลื…
makeBow:94 EBOW:103 _RIM:103 eRampWind:104 eSpikes:116 standOp:121 _ikDn:124 eArmIK:125 PK:132 standPose:134 _eRq:170 _eRq2:170 _eRx:170 standRun:171 eState:189 eStandOf:190 eGiantOf:191 eSandFall:193 eAppear:194 eAim:196
§199 วงเตือนบนพื้น (BA ชาร์จ / จุดปาเสา): วงเข้มก่อน แล้วสีอ่อนค่อย ๆ เติม…
makeWarn:200 eWarnAt:205 eStoneDir:206 eStonePrep:210 eFistCharge:218 eStonePunch:235 eFistEase:247 eFistMotion:248 eFistPose:252 eFistPlayerPose:277 eWrathPillarDir:294 eWrathBoostRock:295 WRATH_FORM:323 eWrathPillar:324 eWrathPlayerPose:353 _eForearmAxis:370 _eForearmQ:370 earthFistForearm:371
§382 ทุกเฟรม: ผู้เล่นสายดิน (เรียกจาก syncPlayers)
earthFX:383
§462 สว่าน (ref: designs/earth_ref/drill_ref.png): หินแหลมเรียวเป็นตัวหลัก…
eSteelEnv:464 eHeatTex:469 EDR:474 eDrillGeo:475 makeDrill:481 drillHeat:488
§490 เสายักษ์ (ref: designs/earth_ref/pillar_ref.png): เสาเหลี่ยมยาว ปลายห…
ePillarVeins:491 makePillar:509
§515 กระสุนหิน
earthFistMat:517 makeEarthFist:521 eFistCrumble:537 earthRockFly:561 earthProjMesh:568 SLAB:580 makeSlab:581 eSlabGeo:586 eSlabMats:597 slabCracks:664
§667 สิ่งก่อสร้าง + ฝุ่น (เรียกจาก render loop)
earthClear:668 eMergePartial:676 eMergeKids:681 eMakeSO:689
§708 Rampart wall (user 2026-11-23 v2): fused rounded boulders, uneven top…
ERAMP:709 eRng:710 _eBlkCol:714 eBlock:715 eRampGeo:732 eRampMats:749 eRampMesh:760 eRampHolo:764 eRampPlace:765 eRampTick:767
§785 Terra Isle (user 2026-11-24, ref: floating island chunk): earthy top …
ERL_PULL:825 _erv:829 _erv2:829 eReloadFx:830 ESTN:871 eCoatMat:872 eCoatMake:883 earthStoneVis:890 eStoneUpd:891 eStoneCrust:907 ERING:915 _erk:916 _erk2:916 eRockToHand:918 ERIN:925 eRingSlot:926 earthRockRing:927 EISLE:962 eIsleGeo:963 eIsleTint:986 eIsleTex:989 eIsleMesh:1002 eIsleTick:1006 syncEarth:1014 earthFog:1069 eMudScreen:1072 _eOlMat:1079 eOutlines:1081 _eCamT:1086 eAnim:1087 eDebris:1088 eWave:1090 eAirWave:1092 esbImpact:1095
§1102 event "efx" ของสายดิน (เรียกจากต้น efxFX) — คืน true = จัดการแล้ว
earthEfx:1103 eWindOut:1271 eAirCone:1277 eDrillFly:1279
§1283 บึงโคลน (Mud Swamp + บึงจากเสาอัลติ): คลื่นกระเพื่อมจากกลางไปขอบ แล้ว…
earthMudZone:1284 earthMudSink:1291
§1292 HUD ใต้เป้าเล็ง
ESM:1294 eSmooth:1295 ESF:1298 eShieldFx:1299 eChips:1304 eShieldSegs:1307 eShieldNum:1321 eShieldArc:1325 drawEarthHud:1338
§1359 TDM rework (user 2026-12-04): Mud Cone + Rock Surf visuals
ESURF_MUDB:1364 _eMudCG:1368 _eMudCM:1368 eMudCrest:1369 earthMudCone:1377 _sm:1419 eSurfFlip:1420 eSurfLand:1432 ESURFV:1441 eSurfRockGeo:1443 eSurfBoard:1453 eSurfView:1455
§1478 Stone Mark v2 VFX (user 2026-12-07): spike line along the ground + bi…
ESPK:1482 eSpikeGeo:1483 eSpikeMat:1486 eSpike:1487 eSpikeLineStart:1491 eSpikeLineEnd:1492 eSpikeBig:1493 _eWarmed:1500 eSpikeLines:1501 eIsleHud:1512

## js/47-earth2-view.js (228) — 
_ob:9 E2:10 E2S:11
§12 animations
§31 events
earth2Efx:32
§65 per-player view
earth2View:66
§67 Rock Ride
RRV:68 rrBoard:69 rrPose:71 drawRrHud:115 k:116 on:116
§118 Rock Spikes (standing spikes before the launch)
RSPK:121 RSPK_TIP:123 rspGeo:124 rspMat:132 rspMesh:135 rspShard:138 rspClear:139 rspView:140 rspProjMesh:170 EBV:177 ebMats:178 ebBoulder:179 ebFuse:180 ebProjMesh:182 ebProjTick:183 _ebv:200 ebHandView:201 ebBuffView:211 ebEfx:213

## js/48-ragdoll.js (429) — 
RAG:10 RAGJ:23 RAGB:29 RAGS:33 RAGMIN:37 RAGHINGE:39 _rv1:40 _rv2:40 _rv3:40 _rqa:40 _rqb:40 _rm:40 _ragFw:41 ragBones:42 ragBasis:49 ragTargets:57 ragStart:63 ragBack:96 ragFloor:97 ragStep:98 ragPose:170 ragWrite:185 ragRestore:197 ragEnd:201 ragTick:203 ragHideDead:250 clearDeathFades:259 deathClipMat:269 deathSlashSplit:276 DD_ALPHA:330 deathDissolve:331 deathVisualSync:405

## js/49-cloth.js (328) — 
CLOTH:10 CLF:31 _clQ:32 _clQd:32 _clQi:32 _clAx:32 _clPv:32 _clT:32 CLOTH_LITE:34 CL_ROWS:35 CL_NC:35 CL_GAP:35 CL_IN:35 _clV:36 _clA:36 _clB:36 clPinK:38 clBind:40 cloakPanelGrid:42 cloakBodyIndices:56 stormCape:65 clothSetup:103 _clM:136 clTargets:137 clReset:149 clCapsuleState:153 clCapsuleUpdate:156 clCapsule:165 _clO:175 clWorld:176 clWorldHit:184 CLWALL:190 _clW:190 clStep:191 clWrapApply:205 clDraw:208 _clRank:231 clothTick:232 clRun:243
§274 other players: low-res cloth on the batched body (student_all_batch)
clLiteSetup:276 clLiteShow:303 clLiteTick:304 clLiteDraw:315 clOuterNormals:322

## js/50-grass.js (445) — 
AIR:10 AIR_MAP:17 AIR_NG:20 airGust:21 airGustOff:26 airEnv:27 airGs:28 airMark:30 airForMap:33 _airV:34 airAt:35 airGv:41 airTick:42
§45 ต่อเข้ากับเอฟเฟกต์เดิม (ไม่ต้องแก้ทุกสกิล): แสงวาบ = ลมกระโชก • วงคลื…
CLW:54
§56 หญ้า
GRASS:58
§59 รอยสนามรบบนหญ้า + พื้น (อยู่ทั้งแมตช์ — designs/battlefield.md ขั้น 3)
SCAR:62 scarReset:64 scarPaint:71 scarRect:86 grassScar:97
§102 ไฟลามหญ้า (ภาพล้วน: ไม่มีดาเมจ ไม่ซิงก์ — แต่ละเครื่องลามไม่เหมือนกัน…
FIRE:108 GR_FIRE:111 fireReset:113 fireBuild:115 fireLight:122 fireIgnite:124 fireFx:136 fireStep:141 fireTick:165
§170 พื้นหญ้ามีชีวิต: สีเป็นหย่อม (เขียวเข้ม / แห้งเหลือง / ดินโผล่) + จุด…
GR_NOISE:173 GR_LIVE:178 SNOWU:199 GR_SNOW:200 grLive:202 GR_GLSL_V:212 GR_BEGIN:217 grassMat:271 grassBuild:289 _grBasic:303 grassBake:304 grassCount:374 grassForMap:381 grassPrebake:384 grassTick:386
§422 สกิลลม → หญ้า (ภาพล้วน เรียกจาก windEfx js/68)
WIND_GRASS:424 airWind:438

## js/51-warmup.js (471) — 
WARM:11 WARM_FXDIR:12 WARM_COMMON:12 WARM_SLICE:13 WARM_X:14 WARM_Y:14 warmKeep:16 warmStaticModels:22 glReady:31 warmCompile:32 warmDraw:35 WARM_SKIP:45 warmAssets:48 warmFx:58 warmNow:71 warmFxRun:79 warmFxEnd:82 warmGather:86 warmPaths:88 warmFrame:90 warmStep:92 preloadCharMat:160 warmTrCopy:163 warmCharVariants:166 warmQueue:187 WARM_LOBBY:196 warmLobbyTick:197 warmTick:204
§215 Entry loader (PRELOAD-STANDARD step 3, 2026-11-23)
PRE:221 preloadReg:222 warmDissolve:224 preProg:262 preFin:263 preStart:265
§278 Event rehearsal (PRELOAD-STANDARD step 4, 2026-11-23)
WARM_REC_SKIP:284 warmRec:285 warmRecDump:287 WARM_EVFLAGS:288 WARM_EVX:289 WARM_EVY:289 warmEvShift:290 warmRehearse:295 preTick:302
§312 ภาพจากโค้ดของแต่ละสาย (เฟรมละฟังก์ชัน)
warmOutline:323
§341 อุ่นฉากเกมระหว่างรอในห้อง (ผู้ใช้ 2026-10-23: "กระตุกตอนเริ่มแมตช์แรก…
GWARM:346 gameWarmTick:347 LMAP:380 lobbyMapTick:381 gameWarmFree:391
§397 Shader never seen before mid-match: compile in the background, hide t…
SHR:405 shrLights:409 IMZ:414 imzPre:427 imzPost:429 shrCollect:430 shrPending:436 shReadyPre:440 shReadyPost:466

## js/52-social.js (172) — 
§6 แชท: Enter = พิมพ์ / Enter อีกที = ส่ง / Esc = ปิด • ข้อความขึ้นมุมซ้…
CHAT:7 chatOpen:27 chatClose:32 chatSend:42 chatAdd:47 escH:52 onChat:53 drawSocial:59 drawPing:83
§89 อีโมต: กด Z ค้าง → วงล้อ 6 แบบ ลากเมาส์ไปทางที่ต้องการ ปล่อย Z = เล่น…
EMOS:90 EMO:91 drawEmoWheel:109 emoFx:122 emotePose:124
§140 ดูเพื่อนเล่น: ตายแล้ว ≥2 วิ หรือเข้ามาเป็นคนดู → กล้องตามคนอื่น คลิกซ…
SPEC:141 specTarget:142 specCycle:152 drawSpecHint:157
§165 ป้าย "กำลังต่อใหม่..." (ลูกข่ายหลุดจากโฮสต์ js/10 netLost)
drawNetBanner:166

## js/53-victory.js (166) — 
VIC:6 VPAL:7 vicKind:17 vicStart:25 vicStop:31 vicSkip:32 vicBolt:36 vicLoop:42 VIC2:59 vicDraw:61
§108 จอสรุป: MVP + จุดเด่น (ใส่ใน showOver js/26)
overMvp:117 overBar:127
§129 ห้องฝึก: นับคอมโบ (ผู้ใช้ 2026-10-22 "ห้องลองคอมโบ ... ใส่ในห้องฝึก")
COMBO:132 comboHit:133 comboEnd:139 drawCombo:140

## js/54-ffa.js (197) — 
FFA:8
§12 โฮสต์
ffaInit:13 potSpotOk:19 potSpots:23 potInit:31 potTick:32 ffaTick:43 ffaDmgLog:45 ffaKill:51 ffaDone:69 ffaSnapPots:77
§79 ภาพ: แท่นขวดเลือด 3 มิติ (แบบแท่นเฮล Overwatch)
POT3:81 potBottle:82 potMesh:91 syncPots:108 potFx:125
§130 ภาพ: ป้ายตอนฆ่า / จอตอนตาย / อันดับ / มงกุฎค่าหัว
FFAV:131 MULTI:132 MULTI_TH:132 STREAK:133 pName:134 ffaKf:135 kfSound:150 KINDN:151 drawFFA:152

## js/55-podium.js (82) — 
POD:6 POD_X:7 POD_H:7 POD_C:7 podStart:8 podStop:29 podPose:37 renderPodium:49

## js/56-progress.js (95) — 
LV_MAX:8 DEV_MAXLV:11 lvNeed:12 UNLOCKS:13 PROF_ITEMS:23 lvRewards:31 lvNextReward:32 PROG:33 progSave:34 lvOf:35 progLv:36 xpMax:37 wandKillNeed:39 lookLock:40 lookClampLocks:41 progXP:43 progAward:44 progBox:57 progOpen:65 progChip:77

## js/57-tutorial.js (44) — 
TUTTIPS:7 tutOpen:12 tutTry:31

## js/58-deathcam.js (60) — 
DCAM_T1:10 DCAM_T2:10 DCAM_FADE:10 DCAM:11 dcamDie:12 _dcP:19 _dcL:19 dcamCam:20 drawDeathCam:47

## js/59-podroom.js (151) — 
PODS:9 PODR:11 podRoomBuild:12 podRoomTick:142

## js/60-menu3d.js (397) — 
MENUS:14 MN:17 MN_FOV:19 MN_R:19 _mv:20 _mcp:20 _mcl:20 mnCrest:21 mnTone:25 mnHit:30 mnBuild:32 MNPOP:223 mnToast:243
§244 สั่งพ่อมด
mnGo:245 mnWalkTo:248 mnUse:249 mnClose:254
§258 เมาส์ / คีย์บอร์ด
MN_BLOCK:259 mnRay:260 mnPick:261 mnHot:267 mnToy:285
§290 เรนเดอร์ (เรียกจาก renderStage js/32 — คืน true = จัดการแล้ว)
mnRestore:291 mnMenuRender:297

## js/61-hub.js (936) — 
HUBS:11 HUBL:11 HUB:14 HB:18 _hq:19 _hq2:19 _hq3:19 _hv:19 _hv2:19 _hv3:19 _hY:19 hEase:20 hSm:21
§23 อนุภาคเรืองแสงของเมนู (ขนาด/สี/ความจางต่อเม็ด)
hubPS:24 hCol:50 H_SPARK:51
§53 ผิว/ลาย (วาดด้วย canvas)
hubTexCloth:54 hubTexFloor:79 hubTexWindow:85 hubTexPage:92 hubTexCard:98 hubStarTex:103 hubStar:105 hubShaftTex:106
§109 ของบนโต๊ะ
hubLathe:110 hubCloth:112 hubTexRug:128 hubTexGlobe:138 hubTexMap:144 hubTexStars:152 HWP:162 hubWipeMake:163 hubWipeLook:174 hubWipeDraw:182 hubBuildStudy:200
§368 ล็อบบี้รอเริ่ม: แท่นวงเวท + ม่าน + หน้าต่างโค้ง + ลำแสงลงแต่ละที่ยืน
hubBuildLobby:369
§414 ตัวละคร (โมเดลไฟล์ + จัดท่าเอง)
HPOSE:416 HPK:429 HBN:429 LOBBY_POSES:430 hubMakeChar:431 hubSetPose:463 hbAim:465 hbRot:471 _hcq:476 _hax:476 _hd:476 _ht:476 hubCharTick:477
§534 ลูกแก้วเวท (เล่นในมือ)
hubMakeOrb:536 hubOrbTick:550 hubBurst:567
§570 สร้างฉาก (ครั้งแรกที่เปิดเมนู)
hubBuild:571 hubTipStar:577
§578 อุ่นเชดเดอร์ล่วงหน้า (ผู้ใช้ 2026-10-23: "กระตุกตอนกดเล่น / เข้าห้อง")
HWARM:582 hubShowAll:583 hubWarm:584 hubWarmDraw:602 hubPlaceWand:618 hubMenuChar:641 hubResetMenu:649
§656 กล้อง
_hf0:658 _hf1:658 _hf2:658 _hf3:658 hubFrame:659 _hcA:668 _hcB:668 _hcC:668 hCamMix:669 hAspK:671 hubCamMenu:673 hubCamPick:675 hubCamLift:676 hubCamPoseA:679 hubCamPose:680 hubCamRoom:683
§685 ลำดับตอนกด "เล่น" (ผู้ใช้ 2026-10-23)
HSQ:688 hPickRy:689 hubGo:690 hubBack:694 hubFadeDo:698 hubSeqAt:700 hubCamSeq:723 hWipeP:729 hubSeq:730 hubSnapModes:738
§744 ล็อบบี้: ใครยืนตรงไหน ท่าอะไร
HL3_UP:748 HL3_TEAM:749 HL3_FFA:750 hubLobbyLayout:751 hubKitCol:763 hubLobbyTick:764 hubLabels:801
§815 หน้าโปรไฟล์ (UI ใน js/65 PRF)
PRF3:819 prfSpot:821 hubProfSet:830 hubProfShow:838 hubProfTick:839
§850 เรนเดอร์ (เรียกจาก renderStage — คืน true = วาดแล้ว)
hubMergeStatic:853 NOHUBIDLE:871 hubRender:872

## js/62-hub-ui.js (365) — 
HUI_IMG:9 HMODES:10 HUI:17 HICO:19 hSvg:39 hHex:40 H_STAR:41
§99 สถานะหน้าจอ: menu / modes / room / off
hubUiState:100 hubMeChip:108 hubOnScreen:114
§123 เมนูแรก
hubJoinGo:126
§137 การ์ดโหมด
hubMxJoin:144 hubPickMode:157 hubFlipKill:173 hubRoomRect:174 hubFlip:175 hubLeaveRoom:191 hubUnflip:196 hubFlipEnd:209
§216 แผงห้อง (การ์ดที่ขยายแล้ว)
HUI_MAPN:217 hubSquads:219 LB_SWAP:233 LB_PLUS:234 LB_FILL:235 LB_MIX:236 hubLobby:237 _lbV:303 hubPlates:304 hubRoomClick:316 hubKitChanged:355
§357 เริ่มต้น

## js/63-loadout.js (62) — Arcade loadout picker (Castle Strike, user 2026-12-04, notes/arcade-s…
LDP:5 ldOpen:6 ldClose:12 ldSet:13 ldWeapon:14 ldType:15 ldPick:16 ldIco:24 ldWName:25 ldRender:26 ldInfo:43 ldClick:48

## js/63-skillwheel.js (317) — 
SKW:9 SKW_PO:10 SKW_PI:10 SKW_RUNE:11 skwPaths:12 skwKey:13 skwOffN:14 skwChanged:15 skwSnd:16
§17 โครง DOM (สร้างครั้งแรกที่เปิด)
skwSvg:18 skwBuild:28
§41 ลากคาถาลงช่อง (pointer — ใช้ได้ทุกเบราว์เซอร์/จอสัมผัส)
skwDragDown:43 skwSlotAt:50 skwDragMove:55 skwDragUp:71
§90 วาด
skwRender:91 skwRow:96 skwPos:104 skwArcs:105 skwRing:118 skwSwap:139 skwSlots:145 skwInd:161 skwIndApply:167
§168 ข้อความกลางวง
skwSetInfo:169 skwSpellInfo:173 skwBaseInfo:180 skwClassInfo:187 skwLibInfo:191 skwInfoDef:195 skwSpellHover:196 skwOver:202
§214 การกระทำ
skwClick:215 skwSetSlot:224 skwSetPath:225 skwSetLib:232 skwAssign:233 skwGhost:249 skwFlashSlot:257
§258 พื้นหลัง: ฝุ่นดาว + ประกายตอนใส่คาถา (canvas เดียว หลังเนื้อหา)
skwBurst:259 skwFxStart:263 skwFxTick:268
§288 เปิด/ปิด
skwOpen:289 skwClose:299

## js/64-mappick.js (160) — 
MPK_TXT:7 MPK_SKY:19 MPK_I:21 MPK_DICE:31 MPK:36 mpkE:37 mpkC:37 mpkSnd:38 mpkCut:39 mpkName:40 mpkCardHTML:41 mpkBuild:51 mpkUp:89 mpkMeasure:101 mpkIdx:102 mpkStep:103 mpkTo:104 mpkPick:105 mpkKeys:112 mpkOpen:114 mpkClose:130 mpkLoop:134 mpkTick:136

## js/65-ui3.js (428) — 
UIG:6 uiGalaxy:7 uiGalaxyOn:15 uiGalRaf:16 uiGalT:16 uiGalLoop:17 uiGalDraw:19 uiShow:36 uiHide:37
§40 เมนูหยุดเกม
§44 คู่มือ (แบบ Skill Tree)
GICO:47 GROW:58 GPATH:59 GUIDE:63 GD:83 guideBuild:84 guideLayout:94 guideOpen:101 guideClose:105 guidePic:106 guideGo:111
§129 จอสรุปหลังจบเกม (ต่อจากป้ายชนะ + โพเดียม)
RICO:132 rIcon:138 OV:139 ovScore:140 ovOpen:141 ovHead:150 ovSummary:156 ovNextReward:178 ovLvAnim:185 ovBoard:204
§226 หน้าโปรไฟล์ + รางวัลเลเวล
PRF:231 prfItem:232 prfLv:233 prfOk:234 prfGet:235 pathIdx:236 BORDERS:238 BRAR_C:247 BRAR_N:247 bordOk:248 myFrame:249 PBN:251 PB_SVG:252 prfAvatar:267 BADGES:270 BICO:274 BFR:278 badgeHtml:282 SICO:283 PT:285 PFS:286 prfSave:287 prf3Sync:288 profOpen:289 prfStageX:297 profClose:299 prfRender:300 prfItems:324 prfRwHtml:331 prfRewards:342 prfClick:351 prfDrag:363
§373 การ์ดพลังเสริม (ดันเจียน) + ความหายาก
BKICO:376 buffShow:380
§399 จอมืดตอนเริ่มแมตช์ (ผู้ใช้ 2026-10-23: กระตุกตอนเริ่มแมตช์แรก)
BRIEF_PIC:403 gameCover:404

## js/66-hud4.js (258) — HUD รอบ 4 (ผู้ใช้ 2026-10-23, designs/hud-full-mock.html)
H4E:5 H4:15 h4God:16 h4Pal:17 hud4Col:19 h4Parts:21 h4AuBits:26 h4Key:41 h4Ico:42 h4Build:43 h4Set:73 hud4Draw:74 h4Heat:133 H4G:140 h4Guard:141 h4Ammo:150 h4Shield:154
§159 ไพ่สกิล: นาฬิกาทราย / ท่าใช้ / สลับตำแหน่ง
h4Glass:161 h4Bits:167 h4Re:171 h4Fx:172 h4CardUse:174 h4GlassOut:178 h4Place:182 h4OrdKey:185 h4OrdLoad:186 h4Swap:189 h4Pick:192 h4AltKey:194 h4CardWire:198
§209 ไพ่อัลติ
H4SH:211 h4UltCard:213 h4UltUse:218 hud4Frame:220 hud4Hide:221
§222 ไพ่อัลติกลางจอ (ผู้ใช้ 2026-11-01)
h4UltX:225
§232 รูปตัวละครเรา (FFA / TDM แทนแผนที่ย่อ)
H4PF:234 h4PfMode:235 h4PfAvatar:237 h4Portrait:239 h4PfRead:251 h4MapBox:258

## js/66-hudlay.js (35) — HUD layout (HUD Editor, user 2026-11-24)
HUDL_DEF:5 HUDL:11 HL0:12 hlGet:13 hudHs:14 hlSet:16 hlJson:20 hlApplyDom:22 hlBegin:26 hlEnd:28 hlBox:30 HL_DEMO_FEED:31

## js/66-hudmin.js (239) — Minimal HUD = the only in-game HUD (user 2026-11-25, redesign 2026-12…
HM:8 hudMin:9 hmSet:10 hmHs:11 hmMapBox:13 HM_GLYPH:15 hmGlyph:25 HM_BA:27 HM_BAIMG:40 HM_BACV:40 hmBaPic:41 HMB_TX:47 HMB:48 hmbTex:50 hmbDraw:52 hmbTint:55 hmbGlow:57 hmbPart:58 hmbWaterFill:60 hmBaAnim:63 HM_RC_IC:100 hmRecast:105 hmBuild:118 hmPortrait:146 HMF:156 hmFaceShot:157 hmFaces:172 hmTopBar:176 hmTopOn:199 hudMinDraw:200 hudMinFrame:238

## js/67-backdrop.js (141) — 
BACKDROP:8
§66 noise เล็ก ๆ (คงที่ต่อ seed)
bdHash:67 bdNoise:68 bdFbm:69 bdEdge:71 bdRing:73 bdPaint:79 bdTree:82 buildBackdrop:89 bdTower:137 backdropHide:141

## js/67-coast.js (439) — 
COAST:10 BD_LOD:14
§26 2D value noise (deterministic)
cvN:27 cvF:29
§30 overcast sky dome (shader: thick cloud deck on a flat layer, horizon …
COAST_SKY:31 coastSky:32 BD_AIR:59 BD_DET_V:63 BD_DET_F:64 bdDetailCol:68 BD_DET_N:78 bdDetail:81 bdAerial:88 bdAirTick:96 BD_SEC:99 bdSec:100 bdSplit:101 bdSnapTrees:110 bdReach:122 bdFar:123 backdropLook:125
§136 land shape
coastShape:137 coastH:162
§175 height sources: one interface for the code coast (BACKDROP.fcs) and M…
coastSrcProc:178 BD_SURF:184 bdB64:185 bdRle:186 bdHsh:187 bdGridSrc:188 coastGrid:224 bdCoast:234 coastTreePts:352 BD_TREE_FAR:360 coastTreeMesh:361
§400 near-edge detail bands (user 2026-11-23: backdrop next to the play ar…
bdNearKit:405

## js/67-ocean.js (132) — 
OCEAN:6 OC_COMMON:9 OC_VERT:17 OC_INIT:18 OC_EVOLVE:30 OC_FFT:37 OC_ASM:43 ocJon:49 ocMat:50 oceanSim:51 oceanSpectrum:67 oceanStep:71 oceanFree:77 OCU:79 oceanTick:81 oceanRun:87 oceanWarm:93 OC_GLSL_V:97 OC_GLSL_F:99

## js/67-pond.js (73) — Map Builder water surfaces (data.water, mapbuild/model.js gameData; u…
WATER_LOOK:6 POND:7 pondTick:8 pondMat:12 pondBuild:52

## js/68-darkness-view.js (1158) — 
nightWaltzStrip:2 nightWaltzBorder:80 stDarkVeilGround:118 darkFxMesh:195 drawDarknessHud:201 drawDarkHudBar:220 darknessMarkView:227 darkWaveViews:237 darkActiveViews:237 darkViewRoot:238 darkViewTemp:245 darknessClear:257 darkDeathRoots:265 darkDeathClear:268 darkWorldAt:282 darkMarkWind:285 darkMarkLaunch:313 darkMarkContact:325 darkViewNow:339 darkFlowHud:339 darkIdleWeaponPose:340 darkBAGroundImpact:344 darkSettleWeapon:359 darkBlendWeapon:370 darkShowWeaponReturn:393 darkTrailHistory:400 darkDashView:439 darknessCharacter:485 darknessEfx:728 stDarkShieldInk:1028 stDarkVeilBlade:1071 stWardDrainPool:1108

## js/68-light-view.js (2464) — 
LGV:7 LGSH:9 LGSH_L:11 _lgM4:14 _lgQ:14 _lgSV:14 _lgS:14 _lgC:14 _lgC2:14 lgGlowTex:15 lgNeon:17 lgEmpOlMat:26 lgEmpOutline:28 LG_EMP_YAW:33 lgEmpFx:34 lgWallBurn:53 lgShardSpawn:69 lgShardTick:73 lgBaCore:74 lgCrDim:117 lgEmpBeam:121 lgNeonCrystal:135 lgSanctumFloorTex:145 lgSanctumMoteTex:156 lgHoneyTex:171 lgShield:175 _lgShieldEuler:211 lightShieldEv:212 LGPOSE:215 _lgAimQ:216 _lgAimP:216 _lgAimE:216 _lgAimS:216 _lgAimH:216 _lgAimF:216 _lgAimD:216 lgArmAim:218 _lgLeanBase:226 _lgLeanUndo:226 _lgGlass:227 _lgCore:227 _lgGeo:227 _lgEdge:227 _lgEdgeM:227 lgCrystalMesh:229 lgState:237 _lgV:238 _lgW:238 lgWorld:239 LG_ULT_ASSET:242 LG_CRYSTAL_ASSET:242 LG_ULT_INTRO:243 LG_ULT_ARRIVAL_FX:243 LG_ULT_TIME:244 lgUltMaterials:245 lgSovereignFinishes:246 lgSovereignMaterials:247 lgSovereignFinish:308 lgSovereignCrystal:329 lgSkinSovereign:338 _lgX:392 lgPoseSovereign:393 lgSovereignHeart:480 LG_SASH_X:506 LG_SASH_Z:506 lgSovereignRibbon:507 lgSovereignFlare:566 LG_PALM_TRAVEL:579 LG_PALM_SCORCH_LIFE:580 LG_PALM_SCORCH_SLOTS:580 lgPalmGateOffset:581 lgSovereignPalmWaves:583 lgPosePalmWaves:592 lgPoseBeamWaves:598 lgSovereignPalmGate:610 lgSovereignScorchTrail:620 lgPalmScorch:648 lgSovereignCrossSparks:684 lgSovereignGather:707 lgSovereignWingCurrent:740 lgSovereignChargeSeal:769 lgSovereignChestRecoil:786 lgSovereignSeal:796 lgSovereignArmSigils:812 lgBuildSovereign:843 lgReturnMark:920 _lgHexTex:935 lgHexTex:936 LG_XG:940 lgXIn:941 _lgHP:943 _lgHN:943 _lgHZ:943 lgSelfHex:944 lgHexShield:957 LG_LEAN:971 lightLeanPose:972 lgUltVisual:984 lgWardVisual:1230 _lgBeamM:1246 lgBeamMat:1247 lgSovereignChestBeam:1250 lgSovereignPalmBeam:1287 _lgLinkM:1358 lgLinkMat:1359 lgUnitTube:1362 lgTube:1363 lgAim:1371 lightFX:1372 lgBaseObjects:1581 lgClearBase:1582 lgClear:1583 lightDropView:1590 lgAllyEmpEnd:1596
§1600 เหตุการณ์
lgBlip:1602 lgArcFx:1606 lgFlyFx:1609 lgSovereignArrival:1610 _lgGdGeo:1649 LG_GDOME_VS:1651 LG_GDOME_FS:1652 LG_GDOME:1658 _lgShGeo:1659 lgGuardShatter:1661 lgGuardDome:1672 LG_BA:1683 LGBA:1684 lgBaCircleTex:1685 lgBaCircle:1695 _lgBaZ:1704 _lgBaAx:1704 lgBaMuzzle:1706 lgUltVolleyFx:1711 lgUltPop:1732 lgUltPopNow:1736 _lgGdGeoH:1747 lightFxTick:1748 LG_BLAST_EXPAND:1752 LG_BLAST_HOLD:1752 lgImpactDome:1753 lgBlastFloor:1793 lgBlastThreads:1824 lgFitGround:1852 lgGroundWarning:1861 lightEfx:1874 _lgHq:2047 _lgHy:2047 lgProcHead:2049 lightHeadPose:2064 LGHUD:2072 lgBondScreen:2073 drawCrystalBondHud:2074 LGSAN:2098 LGSAN_ICO:2099 lgSanDom:2100 LGPAS:2123 lgPassDom:2124 LGCR:2139 LGCR_GEM:2140 lgCrDom:2141 drawGuardTimer:2155 LG_BADGE:2160 drawBondBadge:2161 drawLightHud:2179
§2222 Prism Lance (TDM 2026-12-04, v2 = user's spear ref): neon light spear…
LG_LN:2225 _lgLnGeo:2230 lgLanceGeo:2231 lgLanceMesh:2242 lgLanceProj:2251 _lgLnP:2252 _lgLnD:2252 _lgLnX:2252 _lgLnY:2252 _lgLnF:2252 _lgLnR:2252 _lgLnA:2252 _lgLnM:2252 _lgUp:2253 lgLanceHide:2254 lgLanceForm:2255 LG_WAVE_VS:2281 LG_WAVE_FS:2282 _lgWvGeo:2285 lgLanceWave:2286
§2291 Sun Siphon (user 2026-12-07, replaces Sanctum Crystal)
LG_SIP_VS:2293 LG_SIP_FS:2294 _lgSipGeo:2301 lgSipSprite:2302 lgSipOrb:2303 lgSipDispose:2309 lgSipOrbTick:2310 lgSipView:2316 lgSipPose:2326 lgSipThrow:2338 lgSipRain:2357 lgLanceBoom:2369
§2388 BA final burst (TDM 2026-12-04): after 0.8 s of laser one thick beam …
LG_FIN_VS:2390 LG_FIN_FS:2391 LG_FIN:2393 LGKICK:2395 lgKickK:2396 _lgRingGeo:2397 _lgFinM:2398 _lgFinC:2398 lgBaFinal:2399
§2424 Empower on the linked friend (user 2026-12-05): faint gold hex shield…
LG_SH:2425 LG_SH_FS:2426 LGASH:2440 lgShieldMake:2441 _lgOlMat:2447 lgShieldOutline:2448 lgAllyShield:2453

## js/68-nature-art.js (171) — 
naturePlantArt:2 Turret:3 auraTextures:44 auraTex:45 LotusAura:88 glowWallTex:92 M_BUB:95 M_BUBRIM:96 M_DRIP:97 M_POOL:98 lotusPetalVeins:100 Lotus:127

## js/68-nature-bow.js (48) — 
NB_POLY:7 NB_NOCK:7 NB_HOLD:8 _nbGeo:9 _nbEdge:9 nbGeo:10 nbPush:13 nbMake:14 nbOrbReset:29 natBowView:31 _nbS:47

## js/68-nature-fx.js (195) — 
_natFx:3 natFxClear:4 natFxMake:5 T:6 S:6 O:6 seed:7 ease:8 outQ:8 inQ:8 phase:8 tipW:9 ALL:10 mesh:11 STD:12 ADD:13 M:14 glowTex:31 GLOWT:32 GLOWG:32 GLOWP:32 GLOWV:32 glow:33 ring:34 Tube:36 TubeSet:55 V3:73 Thorns:75 thornsAlong:87
§91 อนุภาค
Pool:92 leafGeo:100 LEAF:101 SPK:102 DIRT:103 PUFF:104 CHIP:105 POOLS:106 leafCols:107 leaves:108 sparks:109 dirt:110 puff:111 chips:112 TrailRibbon:114 WHIP_N:125 WHIP_L:125 WHIP_LAG:125 Whip:126 CLIPS:189 tick:190 clip:191 drop:192 natFx:195

## js/68-nature-kit-view.js (775) — 
NKV:13 NK_TREE_GLB:14 NK_TREE_H:14 _nkV1:15 _nkV2:15 _nkV3:15 _nkQ:15 _nkE:15 nkW:16 nkSm:17 nkOut:17 nkBack:17
§19 textures + leaf pool
nkTex:20 NK_LEAF_CAP:33 _nkLE:33 _nkLQ:33 _nkLS:33 _nkLM:33 nkLeafIM:34 nkLeaf:37 nkLeafTick:41 nkFx:52 nkFxTick:53 nkAddMat:55 nkGlow:56 nkDispose:57 nkPlayerObj:58
§59 per-frame global tick (from js/20 next to stormOrbGlobalTick)
nkGlobalTick:60 _nkPq:70 _nkPq2:70 _nkPe:70 _nkPy:70 NKP:71 NK_TUNE:72 _nkV7:73 _nkQ5:73 _nkV4:73 _nkV5:73 _nkV6:73 _nkQ2:73 _nkQ3:73 _nkQ4:73 nkVines:75 _nkWT:85 _nkST:85 nkWindTex:86 nkStarTex:91 nkArrowWind:95 nkBowPose:108 _nkSY:234 _nkSA:234 _nkSB:234 _nkSC:234 _nkSG:234 _nkSO:234 nkStringLook:235 NK_CP:244 nkCastPose:248 nkCastStart:253 nkArrowTip:254 nkArrowFit:256 nkFullFlash:257 nkThornForm:261 nkArrowModel:277 NKSH:285 nkShRp:286 nkShPt:287 nkShMats:288 nkSheathMake:318 _nkShV:326 nkSheathTick:327 nkArrowMesh:333 nkArrowTick:339 nkImpact:342 nkLand:353 NK_MARK_W:360 NK_MARK_H:360 nkMarkPaths:361 nkMarkTex:371 nkMarkSprites:375 nkTargetPos:381 nkMarkSet:382 nkMarksTick:389 nkMarkBurst:398 nkNear:423 NKLV:428 NKTM:429 _nkTc:429 nkTintOf:430 nkTint:435 nkLvTex:440 nkRibbonMake:446 nkTrailFor:452 nkTrailFill:453 nkTrailsTick:461 nkVeilView:473 nkVeilFx:482 nkVeilPass:488
§491 run pose: springs give anticipation (crouch, arm cocked forward), whi…
nkSpring:492 NKRUN:493 _nkRq:494 _nkRe:494 nkRunPose:495 _nkTreeMat:526 nkPlaneCut:531 nkCutSet:536 NK_WC_TR:540 NK_WC_CR:540 nkWcPatch:541 nkSmoothN:551 nkTreeMat:555 _nkTreeGeo:558 nkTreeGeo:559 _nkInk:569 nkTreeInk:570 nkTreeLoad:573 nkTreeMake:574 NK_TREE_R:588 nkTreeReveal:589 nkTreeDispose:595 nkTreeAnchor:598 nkTreeStart:600 nkTreeWind:607 nkTreeGo:608 nkTreeBoomView:616 _nkCrack:649 nkCrackTex:650 NKG:657 _nkBark:658 nkRingWave:659 nkTreeCancel:661 nkTreesView:664 nkTreePose:702 nkVDFx:710 nkTRFx:713 nkShotFx:719 NK_EV:735 nkEfx:736 NKHUD:761 drawNkCharge:762

## js/68-nature-view.js (1104) — 
NAT_VIEW:2 NAT_MARKS:2 NAT_MOTION:2 natV:3 natWorld:4 natPhase:5 natSmooth:6 natEase:7 natOut:8 natStd:9 natAdd:10 natMesh:11 natRing:12 natLeaf:16 natPlantM:19 natGlow:26 natArt:29 natureProjectileModel:31 natSet:37 natAnimate:38 natTube:39 natTrail:50 natSeed:68 natLotus:77 natBall:93 natPlantView:103 natStartStudy:113 natWearWall:131 natTreeGlow:154 natModelTick:174 natMarker:257 natMarks:268 natThorn:288 NAT_SHIELD_K:293 natShieldMake:294 natHandLight:367 natBarkWrap:369 natWrapProfile:371 natWrapShapes:372 NAT_WRAP:374 natSleeveRestore:387 natSleeveFit:393 natBarkStrips:425 natHandGearMake:490 natPlantHand:525 natHandGearTick:529 natureCharacter:555 natOutlineMat:585 natOutline:589 natLinks:601 syncNature:616 natureClear:635 natDome:644 natMuzzle:666 natSlam:676 natHook:693 natCoil:750 _nfQ:771 _nfT:771 _nfX:771 natWandTip:773 HOOK_HIT:776 natPullQ:776 natPullE:776 _nwQ:777 natForearmR:779 natEmpPose:783 natBigSlam:791 natRootWarn:798 natRootUp:802 natThornLine:823 natRest:839 natHookFoePose:844 natHookPose:860 natHookArm:876 natShock:878 natSprout:879 natHealRims:880 natWhipHit:882 natBallRange:883 natSummon:885 NAT_TREE_GREEN:893 NAT_TREE_RED:893 _natGlowRed:894 natFoe:895 natTreeTint:896 natTreeAura:897 natAuraDrop:907 NAT_HOLO:909 natHoloMake:910 natHolo:921 natHoloClear:924 natDirOf:925 natMoment:926 natureEvent:955 NTHUD:1023 drawNatureHud:1024 NPH:1043 NPH_IC:1044 natPortraitObj:1050 natPortrait:1051 natPlantHud:1063

## js/68-storm-bow.js (282) — 
SB_FULL:2 _sbShard:3 sbShard:4 sbMat:5 sbJag:6 SB_TIP:8 _sbBlade:9 sbBlade:10 sbMake:11 SB_START:33 SB_ANCHOR:33 SB_POLE:33 stormBowView:34 _ikS:90 _ikE:90 _ikH:90 _ikT:90 _ikP:90 _ikD:90 _ikA:90 _ikQ:90 _ikQ2:90 sbAim:91 stormBowForearm:94 stormBowFx:106 sbStaffAxis:122 sbStaffMake:123 stormStaffView:140 stormStaffCast:152 stormStaffSwing:155 _sbWaveG:157 sbWaveGeo:158 SB_WAVE_F:159 stormWaveMake:169 stormWaveTick:173 SMK:181 SWAVE_BURSTS:182 WAVE_BURST_CYAN:183 stormWaveBurst:184 stormWaveBurstTick:209 _smkEye:239 _smkRot:239 SMK_ATLAS:244 smkCell:245 SMK_S:249 SMK_SLOT:249 smkSprite:250 stormMarkSet:251 stormMarkClear:260 stormMarkTick:264

## js/68-storm-orb-view.js (617) — 
SO_C:10 SO_ALL:11 _soTex:12 _soShardG:12 _soRockG:12 _soRockM:12 _soDomeG:12 _soBeamG:12 _soOrbG:12 soEase:13 soEO:13 soEO3:13 soW:14 soGlowTex:15 soSprite:17 soAdd:18 soDrop:19 soFlash:20 soLight:21 soBoltP:23 soJag:25 soBranch:27 soGroundPath:31 soGroundBranches:33 _soQ:35 soNear:36 soBig:37
§39 the orb (ref 1: deep blue ball, bright angular lightning on and out o…
SO_ORB_FS:40 SO_ORB_VS:54 soOrbMake:55 soOrbShock:67 SO_AUO:76 soOrbAuraShock:77 soOrbBurstFx:82 SO_HELD:84 SO_AIMP:84 soLocal:85 soActLocal:87 stormOrbView:98 soPose:161 SO_RUN:190 _soRq:191 _soRx:191 _soRv:191 _soRb:191 soRunPose:192 SO_AIMBY:241 SO_AIMRZ:241 SO_AIMF:243 SO_AIMU:243 stormAimFrame:244 stormOrbGlobalTick:247
§252 terrain-hugging disc (aura / shield rings / strike cracks)
SO_DISC_VS:253 soDiscMesh:254 soDiscSet:259 soShape:266 soStrokeS:268 soStroke:274 soArcNew:278 soArcDraw:285 soArcPw:296 soArcs:297
§302 aura (ref 1: soft light-blue disc, bright rim, lightning inside + alo…
SO_AURA_FS:304 soAuraOne:313 soAuraView:318 soAuraPulse:324 soAuraPulsePw:326
§333 Overload dome (crisp: few distinct jagged lines, brighter than the do…
SO_DOME_FS:334 soDomeGeo:351 soShardGeo:352 soRocks:355 soDebris:356 soShards:360 soShardsTick:365 soDome:366
§386 Orb Shot impact (ref 2): sky strike + crown + dark petals + side claw…
SO_CRACK_FS:387 soStrike:399
§419 Relay Shot (no dome): very bright branches shocking out all round the…
soRelayFx:420
§429 Lightning Shield: 2 spinning deep-blue panels with crisp lightning + …
SO_SH_FS:430 soShMat:450 SO_SHARC:452 SO_SHP:452 soShR:453 soShieldMake:454 soShPt:457 soShieldView:458 soShieldHit:483
§485 Aim laser (soft-edged, mostly blue)
SO_BEAM_FS:486 soBeamGeo:490 soLaserFx:494 soMuzzleFx:501
§510 Lightning Line (BA, orb outside): forked line, muzzle flash at the ha…
soLineFx:511
§519 events
SO_EV:520 soGlitchAt:521 soParkPulse:524 soAct:525 stormOrbEfx:526
§579 orb out (shot / parked): easy to find (user 2026-12-10)
_soBmTex:581 _soRgTex:581 soBeamTex:582 soRingTex:586 soBeaconMake:589 soBeaconView:594 _soHv:602 soHudMarker:603

## js/68-water-view.js (321) — 
WTV:5 WTC:6 WT_BODY:8 WMB_POSE:14 waterMoonPose:15 waterCharacterPose:19 wtState:49 wtStop:50 wtMesh:51 _wtV:53 _wtP:53 wtBakeClone:54 wtLineMat:65 _wtOlMat:72 wtOutline:74 WT_SINKD:80 wtSinkOffset:81 wtAlive:88 wtLoop:90 WT_FR:93 WT_COIL:95 wtFrCoil:96 _wtFc:97 wtFrPathB:98 wtFrPath:99 _wtFa:101 _wtFb:101 _wtFs:101 _wtFn:101 wtFamRiseMesh:102 WT_POOL:107 wtFamRise:108 wtFamRiseOff:116 _wtTube:118 WT_BEAM_V:119 WT_BEAM_F:122 WT_BEAM_O:126 wtBeamMesh:129 wtBeamSync:133 wtBeamOff:143
§145 ต่อผู้เล่น: โล่ฟองน้ำ/ฮีล • ลูกผู้ช่วยที่ไหล่ • ร่างโคลน + เส้นน้ำ • …
waterFX:146
§194 ทั้งเกม: ลูกผู้ช่วยที่กำลังพุ่ง (ล็อกเป้า)
WT_MOUTH:196 _wtA:197 _wtB:197 wtMouth:198 _wtCyl:201 wtBeam:203 syncWater:206 wtPew:213
§221 เหตุการณ์ (efx z 'wt…')
waterEfx:222
§251 HUD: เกจฮีลโล่ (โค้งซ้ายรอบเป้าเล็ง)
drawWaterHud:252
§257 Healing Tide (user 2026-12-01)
WHL:262 whlMats:263 whlOutline:287 _whA:292 _whB:292 whlLine:293 whlLineDrop:299 waterHealFX:300

## js/68-wind-view.js (505) — 
WV:6 WN_BODY:8 WN_AIR_FEET:8 WF_POSE:12 WF_FEET:12 WF_REF:12 WF_ROLL:12 _wfP:13 _wfF:13 windFlyPose:14 WTLF:24 windTailDraw:25 windTailFeel:31 windCharacterPose:33 wvState:50 wvAlive:51
§52 ทุกเฟรมของผู้เล่นสายลม: ปีกติดหลัง / ปีกห่อตอนยกโล่ / ดูดลมชาร์จเกจ
wfeSwing:53 wfeTwist:53 W_BLAST_SUCK:54 WFE_HOLD:55 WFE_TURN:55 windLatePose:57 _faX:98 _faQ:98 _faT:98 WF_ELBOW:98 windForearm:99
§101 Palm sigil + palm wind ball (user 2026-11-25)
_wpTex:105 wpSigilTex:106 _wpN:113 _wpO:113 WP:114 _wpH:114 _wpF:114 _wpD:114 _wpQ:114 _wpZ:114 windPalmLate:115 windFX:142
§174 กำแพงลมจาก snapshot (ตามตำแหน่ง/ลบเมื่อหมด)
syncWind:175 wvWall:188 wvHitFx:189 wvAimFx:190
§191 ตา Eye of Heaven: ตำแหน่งตาบนฟ้า (ตรงกับ EYE ใน tools/wind-eye-ult-ge…
wvEyePos:192 wvEyeSeen:193
§194 เหตุการณ์ (efx z 'wn…')
WDOME_G:196 WDOME_V:197 WDOME_F:198 windDome:199 windSuckFx:208 windEfx:219
§312 HUD รอบเป้าเล็ง: GaleBurst / Downburst / Dash / Slipstream
_wShellM:314 windShellMat:315 windSlipHud:322 drawWindHud:328
§339 ตัวช่วยเล็งกำแพงลม (เห็นเฉพาะเรา): เส้นโค้งเรืองที่จุดวาง (คลิกขวา) +…
wvAimGhost:340
§351 ปีกเวทสายลมติดหลัง: ขนนก 8+4 เส้นต่อข้าง ทำจากสายลม (shader) + ริบบิ้…
WWS:353 WWU:353 WW_NOISE:354 _wwMat:359 wwMats:360 wwFeatherGeo:406 WW_PRI:417 WW_COV:419 WW_RIB:420 _wwGeo:421 _wsupG:423 _wsupD:423 windSupDust:424 windSupDustTick:428 windWingSup:429 makeWindWings:455 wwCue:469 poseWindWings:473

## js/69-broom.js (241) — ไม้กวาด (ผู้ใช้ 2026-10-29): บินแบบเครื่องบิน + ยิงลำแสงตามสาย + อนิเ…
BRM:9 BFW:12 BSK:13 BROOM_SK:19 broomVert:40 broomMove:53 broomStrike:72 broomStrikeTick:81 broomFlak:89 broomAct:100 broomOff:107 broomBeam:109
§134 ฝั่งจอ
broomHead:136 BBEAM:143 _bbGeo:144 broomView:145 broomMountFx:176 broomDismountFx:184 broomBeamFx:186 broomSkFx:204 broomStrikeFx:217 broomFlakFx:222 broomHud:227 broomHudT:228 broomTick:237

## js/70-water-dragon.js (512) — 
WDG:7 wdgBuild:8 T:9 root:9 fixed:9 rings:10 sides:10 fastNormals:12 geoOf:21 skin:22 faceSkin:50 group:51 head:52 faceTime:54 groundY:54 faceMaterial:55 faceBlue:60 hornBlue:60 ridgeCyan:60 profile:62 headProfile:63 faceGeo:68 fp:68 fc:68 fi:68 faceRings:68 faceSides:68 navy:69 aqua:69 belly:69 flowHi:69 neckBlend:69 headStroke:81 eyePatch:82 waterCrest:97 bodyGeo:123 bodyP:123 bodyUV:123 indices:123 body:129 finShape:131 finGeo:132 finPos:134 finUV:134 finSkin:136 FIN_N:139 fins:139 _fM:140 _fQ:140 _fS:140 _fP:140 limbSkin:142 clawSkin:143 taperedLimb:144 arms:151 bodyLength:161 intro:161 settleWindow:161 tipHz:161 bodyBulk:161 bodyRadius:162 flight:164 quarters:165 step:165 dr:165 dy:165 spiralKnot:166 first:167 entry:167 crest:171 bank:174 corner:174 cruiseEntry:174 quarterHandle:177 leadLength:179 up:183 zAxis:183 yAxis:183 smooth:184 startAt:185 startD:185 startDistance:187 distanceToCruise:187 hoverSpeed:187 fastDuration:187 brakeDuration:187 startRamp:187 fastSpeed:188 progress:189
§198 ทางบิน: ใช้ระยะทาง (เมตร) ไม่ใช่สัดส่วน เพื่อต่อทางพุ่งลงตอนเล็งเสร็จ…
dive:199 PA:200 TA:201 DIVE_DOWN:203 DIVE_POUR:203 DIVE_STEP:203 diveDist:204 lastTime:205 lastHeadT:205 headRight:205 bodyState:205 filtered:205 SBUF:209 _sq1:210 _sq2:210 _sv1:210 _sHT:210 _sPrev:210 _sCand:210 _sSide:210 _sUR:210 _sRt:210 _sM:210 _bCos:211 _bSin:211 shape:212 gate:268 rune:270 shadowMat:271 shadow:272 ringMat:273 ring:274 glyphMat:275 glyphHi:276 glyphPath:277 water:284 splashGeometry:287 lowWaveGeometry:288 splashBursts:289 pulse:295 outerRing:296 dropletMat:297 drops:297 transform:299 gateAt:300 sprayMaterial:322 spray:322 curlCurve:324 foamMaterial:325 foam:326 particles:327 foamParticles:327 rand:328 bodySprayAt:329 waveSegments:350 waveSheets:350 wavesAt:357 currentConfigs:372 currentMaterial:379 currentSegments:384 currentSides:384 currentMeshes:384 _cC:393 _cR:393 _cV:393 _cRad:393 currentPointTo:394 currentPoint:401 currentSpray:402 currentParticles:403 _cS:404 _cCos:405 _cSin:405 _cPow:405 currentsAt:406
§471 เล่น
WDG_YAW:472 wdgGet:473 wdgStart:474 wdgDive:481 wdgKeep:484 wdgEnd:485 wdgTick:486

## js/71-perfhud.js (164) — 
PERF:9 perfNetSample:11 perfNetSend:14 perfNetReceive:20 perfNetFrame:25 FRZ:40 frzAdd:42 frzOk:45 frzFrame:46 SHW:53 shwDiff:54 shwPath:58 shwSig:60 shwWho:61 shwHead:68 shwSrc:69 shwSame:70 shwFrame:71 frzRecv:87 frzIn:89 frzNote:91 FRZ_NAME:95 frzRows:96 perfFrame:98 perfDom:113 perfStats:121 perfGraph:125 _gpuName:138 gpuIntegrated:139 perfRows:140 perfPanel:160 perfText:161

## js/72-arena-view.js (146) — 
ARSV:10 arsReady:11 arsBuild:12 arsHzBuild:63 arsHzView:73 arsAvalView:83 ARSDOT:95 ARSSTR:95 arsStreak:96 arsDot:100 arsGateView:103 arsWindView:116 arsView:128 arsFx:137

## js/72-dash-pose.js (315) — 
DPOSE:12 DPT:38 _dpQ:39 _dpX:39 _dpP:39 STANCE_STORM_ZAP:40 dpMix:41 dpKnees:43 dpStyle:51 DPDBG:58 SPINV:61 SPINB:61 ROLLV:61 spinEase:62 D2V:68 D2SP:68 D2R:71 _d2Q:77 _d2K:77 _d2V:77 _d2W:77 _d2C:77 D2CB:77 d2Limbs:78 d2Ease:79 dash2Flip:83 _rlS:123 _rlB:124 _rlR:124 _rlW:124 _rlT:124 _rlPose:125 dash2Roll:126 DJF:167 djFlip:168 DJS:208 _djQ:211 _djQ2:211 _djV:211 _djAx:211 djTurn:212 djOrient:213 djUnspin:216 djStyle:217 dashPose:254 _zpP:295 zapMix:296 dpApply:305

## js/72-glide-view.js (456) — 
GLVW:12 FSWB:15 _fwsV:16 FSWN:17 FSW_GEO:18 FSW_GEOB:19 FSW_GEON:19 FSW_GEONA:19 fswGeoN:22 fswGeo:27 fswaveMesh:32 fswaveTick:46 _fwV:56 fswRoll:57 FWB:64 FSLM:69 fwSlamPh:73 fwSlamWeapon:74 fwSlamPose:76 FPI:93 fwPlungeIce:94 fw3ChargeView:115 _fwV3:129 _fwQ2:130 FW3S:133 fw3SmearView:134 FW3W:150 fw3Wind:151 fw3WindTick:156 FWE:162 fwEnhView:163 fwBuffView:185 PF_PITCH:204 GLP:205 _eb:207 _es:207 glideView:209 glPose:235 GLTR_N:263 glTrail:264 FLP:273 flgPose:275 FLEX:298 FLSR:301 flgSpinMesh:302 flgSpinRing:310 flgSwordAura:324 _flQ:332 _flY:332 _flD:332 _flA:332 _flS:332 flgThrownSword:333 FLGS:343 FLGS_K:343 flgEndSlash:344 flgSlashTick:346 FLGR:352 flgSwordLine:353 flgRibbon:356 flgRibbonTick:363 FDLF:370 fdLimbFx:371 flgWeapon:377 FWSL:385 fwsPose:386 fwsGlow:399 FWRUN:405 FWSA:405 FWSA_K:405 fwallFx:406 fwSlashArcTick:412 fwRunTick:419 drawGlHud:427 GL_EV:430 glEfx:431 fswaveFloorMark:449 fswaveFromBlade:454

## js/72-loco.js (506) — Locomotion feel (smooth-movement round, user 2026-12-06, designs/movement-smooth.md "Loco…
LOCO:11 _lcQ:14 _lcY:14 _lcP:14 _lcA:14 _lcW:15 lcBoneYaw:17 locoOff:30 _lcU:36 _lcF:36 _lcQ2:36 _lcQ3:36 _lcQ4:36 lcUpright:37 lcSpineLate:44 locoPose:46
§100 ledge grab poses (snapshot lgd = [phase, progress, wall normal angle,…
LDGP:101 ledgePose:102
§135 weapon on the back while hanging / pulling up (user 2026-12-06)
LGEAR:138 _lgrM:139 _lgrM2:139 _lgrP:139 _lgrQa:139 _lgrS:139 _lgrP2:139 _lgrQ2:139 _lgrE:139 _lgrQ3:139 lgPlace:140 ledgeGearAll:150
§158 Gait (user 2026-12-14 "walk very bad, redo, don't follow the old pose…
GAIT:164 _gKey:169 gaitRate:171 _gfQ:173 _gfX:173 gaitFeet:174 gaitPose:178 gaitHandLate:208 _ghV:216
§219 Mocap locomotion (user 2026-12-14: hand-made gait 'so bad' → real moc…
MOCAP:225 _mcQ:268 _mcQ2:268 _mcQ3:268 _mcI:268 _mcV:268 _mcA:268 _mcB:268 _mcC:268 mocapBones:270 mocapAir:276 mocapCasting:277 mocapSnap:279 _mcM:289 mcAim:290 mcPos:294 mcBody:295 mocapApply:297 mcWandEnds:331 mocapTipLate:336 mocapTip:338 mocapLocoTick:347
§360 Mixamo layers: upper body (cast / hit) and legs only (turn in place),…
MX_UP:361 MX_LEG:361 mxLayer:362 mxStop:366 mxLayerPlay:367 mxLayerStep:368 MX_SKC:374 mxClip:375 mxShot:377 mxSkillRel:381 mocapSkillOn:382 mocapLayers:383 mocapLayersAfter:399 MX_ALL:401 mxEase:402 mxEaseStep:403 mocapShotHold:406 mocapRollOn:408 mocapRollOut:413 mocapIdle:414 mocapAimShot:419 B_upd:437 mcBody3:438 mcAimSafeL:440 AIM_STEP:446 mcAimSafe:447 HA_LEGS:456 HA_HOLD:461 _hlH:462 _hlF:462 _hlK:462 _hlD:462 _hlP:462 _hlT:462 _hlS:462 _hlI:462 HALEGS_Q:463 hotArmLegsLate:464 hotArmLegs:465 mcAimReset:498 mocapRunClip:499 mocapJumpClip:500

## js/73-tune.js (141) — 
TUNE:8 tuneNum:9 tuneBuild:15
§80 ใช้ / เก็บค่า
tuneSetVal:81 tuneApplyFile:84 tuneJson:88
§91 หน้าตา
tuneOpenF:96 tuneFmt:97 tuneRow:98 tuneRefresh:101 tuneMsg:109 tuneToggle:110 tuneEdit:114
§138 API สำหรับเครื่องมือแยก tune.html (เปิดเกมใน iframe แล้วเรียกผ่าน WD)
tuneDump:139 tuneSetKey:140

## js/74-look.js (105) — 
LOOK:17 lookPreset:41 lookMap:43 lookName:44 lookEnvFor:45 lookApply:55 lookRays:72 _lkV:77 lookRaysFrame:79 lookRefresh:86
§87 ลงทะเบียนในเครื่องมือปรับค่า (js/73-tune.js): 1 หมวด "🌗 Look" แยกส่ว…
LOOK_F:88 lookRegister:94 lookTest:99

## js/75-ambient.js (52) — 
AMBX:9 AMBX_V:10 AMBX_F:24 ambMesh:27 ambQual:39 ambFrame:40

## js/76-surface.js (125) — 
SURF:11
§15 ภาพผิว (ความสูง 4 แบบ) : noise ที่วนซ้ำได้ (ทุกฟังก์ชันรับ x,y ใน [0,…
_sh:16 _sva:17 _sfb:20 _sfa:21 _SW:22 _swor:23 _SCL:27 SURF_H:28 surfBuild:37
§48 ส่งค่าเข้า uniform / กราฟิก
surfSync:49 surfQuality:53
§54 ใส่ผิวเข้าวัสดุ
SURF_VS:55 SURF_VS_BODY:56 SURF_FS:67 SURF_FS_BODY:68 surfOk:98 surfApply:99 surfScene:111
§112 ปรับค่า (tune.html / F8)

## js/76-weather.js (100) — Weather: central system for every map (user 2026-11-26)
WX:10 WX_N:11 WX_S:11 wxParse:12 wxPick:13 wxMap:15 wxRainMesh:18 wxSplashMesh:31 _wxF:43 wxSplashTick:44 wxSound:50 wxTick:59 _wxV:77 _wxT:77 _wxR:77 _wxP:77 _wxN:77 _wxQ:77 _wxC:77 wxPre:78

## js/77-dev.js (316) — Dev Mode: ทดสอบแมพ/สกิลในแมตช์จริง (ผู้ใช้ 2026-11-18)
DEV:5 devOn:10 devOff:11 devSoloOk:12 devHold:13 devBroomOk:14 dvMe:15 devSave:16
§17 hook จากโฮสต์: เรียกต้น hostTick (คืน dt ที่ปรับแล้ว • -1 = หยุดโลก)
devDt:18 devTick:23 devGod:32 devFreeze:33
§34 กล้องอิสระ
MBCAM:37 mbcamDone:38 devMbCam:40 devFcToggle:41 devFcCam:48 devFcTop:54 devFcMe:58 devKey:75 devMount:86 DEV_BOTS:94 devStartMode:95
§108 Spectator (user 2026-11-20): watch a full bot match — host steps out,…
devSpecStart:111 devSpecRestore:127 devSpecStop:133 devSpecAim:135 devSpecKey:139 devCell:143 devCopyAim:144
§150 คำสั่งโฮสต์
devTp:151 devSgPhase:155 devSgLoot:167 devBotAdd:171 devAct:180
§224 Destruction debug (user 2026-11-19): repair / collapse breakables at …
DEVD_R:227 devBrkFix:228 devPnlFix:229 devPropFix:233 devSkinFix:234 devDestroy:239
§273 ภาพซ้อนไว้ดูแมพ: กล่องชน (OBS) + วงเขตยึด/จุดเกิดปลอดภัย
_dvCyl:274 _dvMat:275 devOverlay:276
§296 2D overlay map: spawn zones + capture zones + players (click = warp)
_dvMap:297 _dvY:301 devMapDraw:302

## js/77-paint.js (444) — 
PAINT:12 paintOn:33 paintMap:35 kuwOn:44 paintLights:45
§57 VFX สีสด (ทดลอง): บนแมพสว่าง เอฟเฟกต์เรืองแสงเดิมซีดเป็นขาว-เหลืองอ่อ…
_ptHSL:58 paintVivid:59 paintVfx:61
§71 ไฟก้อนหลอมรวม (blob / metaball) — ภาพอ้างอิงผู้ใช้ 2026-11-11: ไฟเป็น…
BLOB:73 blobPre:74 blobFire:75 paintGrass:98
§99 ภาพผิว: เปลือกไม้ (ครึ่งซ้าย) + ใบไม้ปาดพู่กัน 4 แบบ (ครึ่งขวา 2×2)
paintAtlas:100 paintStrokeTex:124
§132 ต้นไม้
paintTreeGeo:133 paintCanopy:176 paintKit:180
§207 tree wind (user 2026-11-23: trees more alive)
PTW:209 PTW_HEAD:212 PTW_BODY:214 PTW_FS:234 ptWindTick:237
§241 ลายพู่กันบนผิว (ต่อท้าย onBeforeCompile เดิมของวัสดุ เหมือน js/76)
PT_VS:242 PT_VS_BODY:243 PT_FS:244 PT_FS_BODY:245 paintPatch:255 paintApply:269 ptreeScene:272
§280 ฉากของแมพ (เรียกจาก buildFileMap ก่อน brkSetup/batchStatic)
paintScene:281 paintTreePts:299 paintShafts:303
§328 ฟิลเตอร์ภาพวาด (Kuwahara 4 ทิศ, 64 จุด) — เลือกค่าเฉลี่ยของมุมที่สีเร…
kuwQ:331 KUW_LOOP:332 kuwMat:334 paintRT:351 paintKuw:352
§368 ปรับค่า (tune.html / F8)
§386 Watercolor 🖌 (user 2026-12-01, team main art style = watercolor & in…
WCU:390 WC_FS:394

## js/78-dev-ui.js (248) — Dev Mode UI (user 2026-11-20): one floating window, many small column…
§10 orbit camera
devOrbPick:11 devOrbToggle:23 devOrbCam:28
§42 video recording
REC:43 _dvBadge:44 devRecStart:45 devRecStop:60 devRecFrame:62 devRecSave:67 devRecAuto:83 devAutoTick:87
§94 window
_dvPanel:95 _dvBtn:98 _dvBody:100 _dvHead:100 devUiApply:102 devFreeMouse:110 devToggle:111 devF2:116 devGrave:121
§130 rows
dvA:131 dvTg:132 dvB:133 dvCh:134 dvSl:135 dvSub:136 dvCol:137 devKeyOf:138 devRender:143 devPos:196 devUiAct:203

## js/79-photo.js (105) — Photo mode (user 2026-11-23): promo shots of maps
PH:6 PH_F:8 phStore:13 phBase:15 phShadowSize:18 phOn:19 phOff:20 photoFrame:28 photoPre:43 photoPost:46 phAdd:48 phGo:49 phWait:51 phSave:52 phShoot:57 photoCol:74 photoAct:88 photoSet:103 photoKey:104

## js/80-ui-min.js (124) — 
UIM:9 UIM_EMOJI:10 uimNm:10 uimEls:11
§16 damage HUD
dmgHud:18 dmgHudDraw:27
§38 kill feed
kfLine:39 kfDom:49
§59 match end → waiting room (user 2026-12-12: no Esc menu at the end, ev…
OB_AUTO:61 obInfo:62
§68 Match intro / loading scene (user 2026-12-12 "new map loading scene")
MI:71 MI_TIPS:72 miEls:73 miName:74 miCover:76 miShow:78 miTick:91
§101 strip emoji from text in feature screens (user 2026-12-12: no emoji i…
UIM_STRIP:103 uimStrip:104
§110 button feel (user 2026-12-12: "menu buttons more responsive, better h…

## js/81-capture.js (144) — 
CAPR:9 capPt:10 capIn:11 capInit:12 capTick:13 capRoundEnd:38 capNextRound:43
§51 bots: play the point (botThink0, js/15-botnav)
capBotThink:52 capWait:72 botPotSpot:77 botWalk:80
§94 view: ring + beacon at the point
CPV:95 capClearView:96 capBuildView:97 capSync:112
§126 HUD
CPH:127 capFlash:128 capHud:129

(143 files, 46579 lines)
