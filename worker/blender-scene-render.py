import bpy
import json
import math
import os
import sys
from mathutils import Vector

try:
    spec_path = sys.argv[sys.argv.index("--") + 1]
except (ValueError, IndexError):
    raise RuntimeError("BLENDER_SCENE_SPEC_PATH_REQUIRED")

with open(spec_path, "r", encoding="utf-8") as source:
    spec = json.load(source)

nodes = spec.get("nodes", [])
if not isinstance(nodes, list) or len(nodes) > 500:
    raise RuntimeError("INVALID_BLENDER_SCENE_NODES")
if any(node.get("type") == "gltf-model" for node in nodes):
    raise RuntimeError("BLENDER_GLTF_IMPORT_NOT_IMPLEMENTED")

bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = "BLENDER_WORKBENCH"
scene.display.shading.light = "STUDIO"
scene.display.shading.color_type = "MATERIAL"
scene.display.shading.show_shadows = True
scene.display.shading.show_cavity = True
scene.render.resolution_x = int(spec["width"])
scene.render.resolution_y = int(spec["height"])
scene.render.resolution_percentage = 100
scene.render.fps = int(spec["fps"])
scene.frame_start = 1
scene.frame_end = int(spec["frameCount"])
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = os.path.join(spec["outputDir"], "frame-")
scene.render.use_file_extension = True
scene.world.color = tuple(int(spec.get("background", "#101827")[i:i+2], 16) / 255 for i in (1, 3, 5))

objects = {}
for node in nodes:
    kind = node.get("type")
    name = str(node.get("name") or node.get("id") or "Edu3DObject")
    pos = node.get("position", [0, 0, 0])
    rot = node.get("rotation", [0, 0, 0])
    scale = node.get("scale", [1, 1, 1])
    if kind == "group":
        obj = bpy.data.objects.new(name, None)
        bpy.context.collection.objects.link(obj)
    elif kind in ("sphere", "box", "torus", "plane"):
        if kind == "sphere":
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=24, radius=float(node.get("radius", .5)))
        elif kind == "box":
            bpy.ops.mesh.primitive_cube_add(size=1)
            bpy.context.object.dimensions = (float(node.get("width", 1)), float(node.get("height", 1)), float(node.get("depth", 1)))
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        elif kind == "torus":
            bpy.ops.mesh.primitive_torus_add(major_radius=float(node.get("majorRadius", 1)), minor_radius=float(node.get("minorRadius", .05)))
        else:
            bpy.ops.mesh.primitive_plane_add(size=1)
            bpy.context.object.dimensions = (float(node.get("width", 1)), float(node.get("height", 1)), 1)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        obj = bpy.context.object
        obj.name = name
        material = bpy.data.materials.new(name + "Material")
        color = node.get("color", "#94a3b8")
        material.diffuse_color = tuple(int(color[i:i+2], 16) / 255 for i in (1, 3, 5)) + (1,)
        obj.data.materials.append(material)
    elif kind in ("ambient-light", "point-light", "directional-light"):
        light_type = "AREA" if kind == "ambient-light" else ("POINT" if kind == "point-light" else "SUN")
        data = bpy.data.lights.new(name=name, type=light_type)
        data.energy = max(0.0, float(node.get("intensity", 1))) * (1000 if light_type == "AREA" else 100)
        obj = bpy.data.objects.new(name, data)
        bpy.context.collection.objects.link(obj)
    else:
        raise RuntimeError("UNSUPPORTED_BLENDER_SCENE_NODE:" + str(kind))
    obj.location = pos
    obj.rotation_euler = rot
    obj.scale = scale
    objects[node["id"]] = obj

for node in nodes:
    if node.get("parentId"):
        parent = objects.get(node["parentId"])
        if parent is None:
            raise RuntimeError("BLENDER_SCENE_PARENT_NOT_FOUND")
        objects[node["id"]].parent = parent
    speed = node.get("rotationSpeed")
    if speed:
        obj = objects[node["id"]]
        base = node.get("rotation", [0, 0, 0])
        for frame in (1, int(spec["frameCount"])):
            t = (frame - 1) / float(spec["fps"])
            obj.rotation_euler = [base[i] + float(speed[i]) * t for i in range(3)]
            obj.keyframe_insert(data_path="rotation_euler", frame=frame)

camera_spec = spec.get("camera") or {}
camera_data = bpy.data.cameras.new("Edu3DCamera")
camera = bpy.data.objects.new("Edu3DCamera", camera_data)
bpy.context.collection.objects.link(camera)
camera.location = camera_spec.get("position", [0, 4, 10])
camera_data.lens = 50
camera_data.angle = math.radians(float(camera_spec.get("fov", 45)))
direction = Vector((0, 0, 0)) - camera.location
camera.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
scene.camera = camera
scene.frame_set(1)
bpy.ops.render.render(animation=True)
