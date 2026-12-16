import bpy
import math
import os

output = os.environ.get("EDU3D_BLENDER_ACCEPTANCE_OUTPUT", "/tmp/edu3d-blender-acceptance.mp4")
os.makedirs(os.path.dirname(output), exist_ok=True)

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)

scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.render.resolution_x = 640
scene.render.resolution_y = 360
scene.render.resolution_percentage = 100
scene.render.fps = 24
scene.frame_start = 1
scene.frame_end = 48
# Blender writes an MP4 only when the output format is FFMPEG.
scene.render.image_settings.file_format = "FFMPEG"
scene.render.ffmpeg.format = "MPEG4"
scene.render.ffmpeg.codec = "H264"
scene.render.ffmpeg.constant_rate_factor = "MEDIUM"
scene.render.ffmpeg.audio_codec = "NONE"
scene.render.filepath = output
scene.render.use_file_extension = True

bpy.ops.mesh.primitive_plane_add(size=8, location=(0, 0, -1))
floor = bpy.context.object
floor.name = "AcceptanceFloor"

bpy.ops.mesh.primitive_cube_add(size=1.4, location=(0, 0, 0))
cube = bpy.context.object
cube.name = "Edu3DAcceptanceCube"
cube.rotation_euler = (0.25, 0.25, 0)
cube.keyframe_insert(data_path="rotation_euler", frame=1)
cube.rotation_euler = (0.25, 0.25, math.tau)
cube.keyframe_insert(data_path="rotation_euler", frame=48)

material = bpy.data.materials.new("Edu3DAcceptanceMaterial")
material.diffuse_color = (0.08, 0.45, 0.85, 1)
cube.data.materials.append(material)

bpy.ops.object.camera_add(location=(4.5, -6.5, 3.2))
camera = bpy.context.object
camera.name = "AcceptanceCamera"
camera.rotation_euler = (math.radians(66), 0, math.radians(34))
scene.camera = camera

scene.world.color = (0.08, 0.08, 0.08)
scene.frame_set(1)
blend_path = output[:-4] + ".blend" if output.endswith(".mp4") else output + ".blend"
bpy.ops.wm.save_as_mainfile(filepath=blend_path)
bpy.ops.render.render(animation=True)
if not os.path.isfile(output) or os.path.getsize(output) < 1024:
    raise RuntimeError("BLENDER_ACCEPTANCE_OUTPUT_MISSING_OR_TOO_SMALL")
print("BLENDER_ACCEPTANCE_RENDER_OK=" + output)
