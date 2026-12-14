# Blender: convert every Mixamo FBX in a folder to GLB (animation + armature, no mesh needed)
# usage: blender -b -P tools/mixamo-fbx2glb.py -- <fbx dir> <out dir>
import bpy,sys,os
a=sys.argv[sys.argv.index('--')+1:];src,dst=a[0],a[1];os.makedirs(dst,exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.lower().endswith('.fbx'):continue
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.fbx(filepath=os.path.join(src,f),automatic_bone_orientation=False)
    for o in bpy.data.objects:
        if o.animation_data and o.animation_data.action:o.animation_data.action.name=os.path.splitext(f)[0]
    out=os.path.join(dst,os.path.splitext(f)[0].replace(' ','_')+'.glb')
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_animations=True,export_skins=True,export_yup=True,export_anim_single_armature=True,export_force_sampling=True,export_frame_range=False)
    print('OK',out)
