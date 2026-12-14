# Mocap → game tables

The run in `js/72-body-life.js` (`MOCAP_RUN`) comes from the CMU Graphics Lab Motion Capture Database, trial 35_22 (run). The data is free to use: http://mocap.cs.cmu.edu. BVH mirror: https://github.com/una-dinosauria/cmu-mocap (`data/035/35_22.bvh`).

1. Download the BVH into a scratch folder (it is not kept in the repo).
2. Run `python -I tools/mocap/extract.py 35_22.bvh out.json tools/mocap`. This finds one left-foot contact cycle and samples 32 rows in a heading frame `[fwd, up, left]`, with lengths divided by leg length.
3. Turn `out.json` into the `MOCAP_RUN` row format. The order is listed in the comment above the table: rotate it so that row 0 is the left contact, and set `duty` to the left-contact share. Then paste it in.

The game uses the swing ankle path, the pelvis/chest turn and lean, the hip bob, and the free arm. Stance feet stay IK-locked, and the cadence and contact share follow the game speed (`gaitPose`).
