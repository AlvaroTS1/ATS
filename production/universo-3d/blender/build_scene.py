"""Cena clay do universo ATS para o Renderizador em clay do Dreamina (Seedance 2.5).

Uso: blender -b -P build_scene.py -- <plano> <saida.mp4> [--frames N] [--preview]
Planos: nucleo (abertura) | anel (ecossistema)
"""
import bpy, math, sys
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else ["nucleo", "//nucleo.mp4"]
SHOT, OUT = argv[0], argv[1]
FRAMES = int(argv[argv.index("--frames") + 1]) if "--frames" in argv else (192 if SHOT == "nucleo" else 240)
PREVIEW = "--preview" in argv

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start, scene.frame_end = 1, FRAMES

# ---------- esfera ATS (o símbolo da marca, como no filme original) ----------
# Placas de metal separadas por frestas; abrem para fora ao longo do plano e revelam o núcleo.
CORE_Z = 4.4
core = bpy.data.objects.new("ATS_core", None); scene.collection.objects.link(core)
core.location = (0, 0, CORE_Z)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1.1, segments=48, ring_count=24, location=(0, 0, CORE_Z))
bpy.context.object.name = "ATS_energy_core"; bpy.context.object.parent = core; bpy.context.object.location = (0, 0, 0)
COLS, ROWS, R, GAP = 6, 4, 1.4, math.radians(2.2)
for i in range(COLS):
    for j in range(ROWS):
        ph0, ph1 = 2 * math.pi * i / COLS + GAP, 2 * math.pi * (i + 1) / COLS - GAP
        th0, th1 = math.pi * j / ROWS + GAP, math.pi * (j + 1) / ROWS - GAP
        verts, faces, N = [], [], 10
        for a_ in range(N + 1):
            for b_ in range(N + 1):
                ph = ph0 + (ph1 - ph0) * a_ / N; th = th0 + (th1 - th0) * b_ / N
                verts.append((R * math.sin(th) * math.cos(ph), R * math.sin(th) * math.sin(ph), R * math.cos(th)))
        for a_ in range(N):
            for b_ in range(N):
                k = a_ * (N + 1) + b_
                faces.append((k, k + 1, k + N + 2, k + N + 1))
        me = bpy.data.meshes.new(f"plate_{i}_{j}"); me.from_pydata(verts, [], faces)
        ob = bpy.data.objects.new(me.name, me); scene.collection.objects.link(ob); ob.parent = core
        mod = ob.modifiers.new("solid", "SOLIDIFY"); mod.thickness = 0.12
        phc, thc = (ph0 + ph1) / 2, (th0 + th1) / 2
        d = Vector((math.sin(thc) * math.cos(phc), math.sin(thc) * math.sin(phc), math.cos(thc)))
        ob.location = d * 0.0; ob.keyframe_insert("location", frame=1)
        ob.location = d * 0.02; ob.keyframe_insert("location", frame=int(FRAMES * 0.45))
        ob.location = d * 0.55; ob.keyframe_insert("location", frame=FRAMES)   # abre e revela o núcleo
# "ATS" em relevo na face voltada para a câmera (-Y)
bpy.ops.object.text_add(location=(0, -R - 0.05, CORE_Z))
txt = bpy.context.object; txt.data.body = "ATS"; txt.data.extrude = 0.06; txt.data.size = 0.95
txt.data.align_x = "CENTER"; txt.data.align_y = "CENTER"; txt.rotation_euler = (math.radians(90), 0, 0)
core.rotation_euler = (0, 0, 0); core.keyframe_insert("rotation_euler", frame=1)
core.rotation_euler = (0, 0, math.radians(-10)); core.keyframe_insert("rotation_euler", frame=FRAMES)

# ---------- três anéis com contas ----------
def ring(name, radius, tilt, spin_deg):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=0.035, major_segments=160, minor_segments=12, location=(0, 0, 4.4))
    r = bpy.context.object; r.name = name
    r.rotation_euler = tilt
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.09, location=(radius, 0, 0))
    bead = bpy.context.object; bead.parent = r
    r.keyframe_insert("rotation_euler", frame=1)
    r.rotation_euler = (tilt[0], tilt[1], tilt[2] + math.radians(spin_deg))
    r.keyframe_insert("rotation_euler", frame=FRAMES)
ring("ring_a", 2.9, (math.radians(78), 0, 0), 120)
ring("ring_b", 3.3, (math.radians(62), math.radians(48), 0), -90)
ring("ring_c", 3.7, (math.radians(100), math.radians(-35), 0), 70)

# ---------- treliça de engenharia atrás do núcleo ----------
def beam(a, b, r=0.025):
    a, b = Vector(a), Vector(b); d = b - a
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=d.length, vertices=8, location=(a + b) / 2)
    c = bpy.context.object
    c.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
for i in range(-3, 4):
    for k in range(0, 3):
        x, z, y = i * 2.4, 1.2 + k * 2.4, 9
        if i < 3: beam((x, y, z), (x + 2.4, y, z))
        if k < 2: beam((x, y, z), (x, y, z + 2.4))
        beam((x, y, z), (x, y + 2.4, z))

# ---------- chão e anel do ecossistema (10 pedestais com formas) ----------
bpy.ops.mesh.primitive_plane_add(size=200, location=(0, 0, 0))
RC, RR = Vector((0, 26, 0)), 9.0
shapes = ["qr", "chain", "lemniscate", "sheets", "columns", "orbits", "gem", "pin", "crates", "cup"]
for n, kind in enumerate(shapes):
    a = math.pi * 2 * n / len(shapes) + math.pi / 2
    p = RC + Vector((math.cos(a) * RR, -math.sin(a) * RR, 0))
    bpy.ops.mesh.primitive_cylinder_add(radius=1.3, depth=0.3, vertices=64, location=(p.x, p.y, 0.15))
    top = p + Vector((0, 0, 1.4))
    if kind == "qr":
        for gx in range(5):
            for gy in range(5):
                if (gx + gy * 3) % 4: bpy.ops.mesh.primitive_cube_add(size=0.28, location=(top.x + (gx - 2) * 0.32, top.y, top.z + (gy - 2) * 0.32))
    elif kind == "chain":
        for j in range(4): bpy.ops.mesh.primitive_cube_add(size=0.5, location=(top.x + (j - 1.5) * 0.7, top.y, top.z - 0.3 + j * 0.25))
    elif kind == "lemniscate":
        bpy.ops.mesh.primitive_torus_add(major_radius=0.45, minor_radius=0.07, location=(top.x - 0.45, top.y, top.z), rotation=(math.radians(90), 0, 0))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.45, minor_radius=0.07, location=(top.x + 0.45, top.y, top.z), rotation=(math.radians(90), 0, 0))
    elif kind == "sheets":
        for j in range(5): bpy.ops.mesh.primitive_cube_add(size=1, location=(top.x, top.y, top.z - 0.6 + j * 0.12), scale=(0.7, 0.95, 0.03))
    elif kind == "columns":
        for j in range(4): bpy.ops.mesh.primitive_cube_add(size=1, location=(top.x + (j - 1.5) * 0.35, top.y, top.z - 0.7 + 0.2 * (j + 1)), scale=(0.25, 0.25, 0.4 * (j + 1)))
    elif kind == "orbits":
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.35, location=(top.x - 0.4, top.y, top.z))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.28, location=(top.x + 0.45, top.y, top.z + 0.2))
    elif kind == "gem":
        bpy.ops.mesh.primitive_ico_sphere_add(radius=0.6, subdivisions=1, location=top)
    elif kind == "pin":
        bpy.ops.mesh.primitive_cone_add(radius1=0.35, depth=1.0, location=(top.x, top.y, top.z - 0.1), rotation=(math.radians(180), 0, 0))
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.36, location=(top.x, top.y, top.z + 0.4))
    elif kind == "crates":
        for j, (dx, dz) in enumerate([(-0.35, -0.5), (0.35, -0.5), (0, 0.05)]): bpy.ops.mesh.primitive_cube_add(size=0.6, location=(top.x + dx, top.y, top.z + dz))
    elif kind == "cup":
        bpy.ops.mesh.primitive_cylinder_add(radius=0.4, depth=0.7, location=(top.x, top.y, top.z - 0.3))
        bpy.ops.mesh.primitive_torus_add(major_radius=0.2, minor_radius=0.05, location=(top.x + 0.45, top.y, top.z - 0.3), rotation=(math.radians(90), 0, 0))
bpy.ops.mesh.primitive_torus_add(major_radius=RR, minor_radius=0.05, major_segments=256, location=(RC.x, RC.y, 0.05))

# ---------- câmera ----------
cam_data = bpy.data.cameras.new("cam"); cam_data.lens = 35
cam = bpy.data.objects.new("cam", cam_data); scene.collection.objects.link(cam); scene.camera = cam
target = bpy.data.objects.new("target", None); scene.collection.objects.link(target)
tc = cam.constraints.new("TRACK_TO"); tc.target = target; tc.track_axis = "TRACK_NEGATIVE_Z"; tc.up_axis = "UP_Y"
def key(f, cpos, tpos):
    cam.location = cpos; target.location = tpos
    cam.keyframe_insert("location", frame=f); target.keyframe_insert("location", frame=f)
if SHOT == "nucleo":
    key(1, (2.5, -26, 5.2), (0, 0, 4.4))      # longe, levemente de lado
    key(FRAMES, (-1.0, -11.5, 4.6), (0, 0, 4.4))  # chega ao núcleo, com o anel ao fundo
else:
    for j, f in enumerate(range(1, FRAMES + 1, FRAMES // 4)):
        a = math.radians(-60 + 30 * j)
        key(f, (RC.x + math.sin(a) * 19, RC.y - math.cos(a) * 19, 9 - j * 0.8), (RC.x, RC.y, 0.8))
for ob in (cam, target):
    if ob.animation_data:
        for fc in ob.animation_data.action.fcurves if hasattr(ob.animation_data.action, "fcurves") else []:
            for kp in fc.keyframe_points: kp.interpolation = "BEZIER"

# ---------- clay (Workbench) ----------
scene.render.engine = "BLENDER_WORKBENCH"
sh = scene.display.shading
sh.light = "STUDIO"; sh.color_type = "SINGLE"; sh.single_color = (0.82, 0.82, 0.82)
sh.show_cavity = True; sh.cavity_type = "BOTH"; sh.show_shadows = True
scene.display.render_aa = "8"
scene.render.resolution_x, scene.render.resolution_y = 1280, 720
scene.render.resolution_percentage = 50 if PREVIEW else 100
if OUT.endswith(".png"):
    scene.render.image_settings.file_format = "PNG"
else:
    if hasattr(scene.render.image_settings, "media_type"):  # Blender 4.5+/5
        scene.render.image_settings.media_type = "VIDEO"
    scene.render.image_settings.file_format = "FFMPEG"
    scene.render.ffmpeg.format = "MPEG4"; scene.render.ffmpeg.codec = "H264"
    scene.render.ffmpeg.constant_rate_factor = "HIGH"
scene.render.filepath = OUT
bpy.ops.wm.save_as_mainfile(filepath=OUT.rsplit(".", 1)[0] + ".blend")
if OUT.endswith(".png"):
    for f in (1, FRAMES // 2, FRAMES):
        scene.frame_set(f); scene.render.filepath = OUT.replace(".png", f"_{f:03d}.png")
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
