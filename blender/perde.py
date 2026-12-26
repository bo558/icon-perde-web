"""ICON Perde açılış perdesi: lacivert fon + beyaz tül, prosedürel kumaş hareketi, saydam arka plan.

Kullanım:
  blender -b -P perde.py -- <yatay|dikey> <cikti_klasoru> [kare,kare,...]
"""
import math
import random
import sys

import bpy
from mathutils import noise, Vector

argv = sys.argv[sys.argv.index("--") + 1:]
MODE, OUT = argv[0], argv[1]
ONLY = [int(x) for x in argv[2].split(",")] if len(argv) > 2 else None

H = 9.0
if MODE == "yatay":
    W, RES, FOLDS, STACK, NX = 16.0, (1600, 900), 8, 1.55, 420
else:
    W, RES, FOLDS, STACK, NX = 5.0625, (720, 1280), 4, 0.55, 260
NZ = 150
FRAMES = 96


def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))


def ease(t):
    t = clamp(t)
    return t * t * t * (t * (t * 6 - 15) + 10)


bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def linen(name, color, sheer=False, tint=(1.0, 0.93, 0.82)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    N, L = nt.nodes, nt.links
    N.clear()
    out = N.new("ShaderNodeOutputMaterial")
    uv = N.new("ShaderNodeUVMap")

    def stretched(sx, sy, detail=2.0):
        mp = N.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (sx, sy, 1)
        L.new(uv.outputs["UV"], mp.inputs["Vector"])
        nz = N.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = 1.0
        nz.inputs["Detail"].default_value = detail
        L.new(mp.outputs["Vector"], nz.inputs["Vector"])
        return nz.outputs["Fac"]

    warp = stretched(260, 7)      # dikey iplik (keten düzensizliği)
    weft = stretched(9, 300)      # yatay iplik
    add = N.new("ShaderNodeMath")
    add.operation = "ADD"
    L.new(warp, add.inputs[0])
    L.new(weft, add.inputs[1])
    mr = N.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = 0.75
    mr.inputs["From Max"].default_value = 1.25
    mr.inputs["To Min"].default_value = 0.0
    mr.inputs["To Max"].default_value = 1.0
    L.new(add.outputs[0], mr.inputs["Value"])

    mix = N.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    L.new(mr.outputs["Result"], mix.inputs["Factor"])
    mix.inputs["A"].default_value = (*[c * 0.72 for c in color], 1)
    mix.inputs["B"].default_value = (*[min(1, c * 1.18) for c in color], 1)

    bump = N.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.35
    bump.inputs["Distance"].default_value = 0.02
    L.new(add.outputs[0], bump.inputs["Height"])

    p = N.new("ShaderNodeBsdfPrincipled")
    L.new(mix.outputs["Result"], p.inputs["Base Color"])
    L.new(bump.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = 0.82
    p.inputs["Sheen Weight"].default_value = 0.55
    p.inputs["Sheen Roughness"].default_value = 0.35
    p.inputs["Sheen Tint"].default_value = (*tint, 1)

    if not sheer:
        L.new(p.outputs[0], out.inputs["Surface"])
        return m

    tr = N.new("ShaderNodeBsdfTransparent")
    tl = N.new("ShaderNodeBsdfTranslucent")
    tl.inputs["Color"].default_value = (*color, 1)
    a = N.new("ShaderNodeMixShader")
    a.inputs["Fac"].default_value = 0.45
    L.new(p.outputs[0], a.inputs[1])
    L.new(tl.outputs[0], a.inputs[2])
    b = N.new("ShaderNodeMixShader")
    # iplikler arası boşluk: doku yoğunluğuna göre saydamlık
    dens = N.new("ShaderNodeMapRange")
    dens.inputs["From Min"].default_value = 0.0
    dens.inputs["From Max"].default_value = 1.0
    dens.inputs["To Min"].default_value = 0.42
    dens.inputs["To Max"].default_value = 0.78
    L.new(mr.outputs["Result"], dens.inputs["Value"])
    L.new(dens.outputs["Result"], b.inputs["Fac"])
    L.new(tr.outputs[0], b.inputs[1])
    L.new(a.outputs[0], b.inputs[2])
    L.new(b.outputs[0], out.inputs["Surface"])
    return m


class Panel:
    def __init__(self, side, mat, depth, delay, dur, amp, stack, seed, name):
        self.side, self.depth, self.delay, self.dur = side, depth, delay, dur
        self.amp, self.stack = amp, stack
        rng = random.Random(seed)
        self.phase = [rng.uniform(-0.9, 0.9) for _ in range(FOLDS * 2 + 3)]
        self.gain = [rng.uniform(0.65, 1.35) for _ in range(FOLDS * 2 + 3)]
        self.seed = seed
        verts, faces = [], []
        for j in range(NZ + 1):
            for i in range(NX + 1):
                verts.append((0, 0, 0))
        for j in range(NZ):
            for i in range(NX):
                a = j * (NX + 1) + i
                q = (a, a + 1, a + NX + 2, a + NX + 1)
                faces.append(q if side < 0 else q[::-1])
        me = bpy.data.meshes.new(name)
        me.from_pydata(verts, [], faces)
        uvl = me.uv_layers.new()
        fabric_w = W / 2 * 1.7
        for poly in me.polygons:
            poly.use_smooth = True
            for li in poly.loop_indices:
                vi = me.loops[li].vertex_index
                i, j = vi % (NX + 1), vi // (NX + 1)
                uvl.data[li].uv = (i / NX * fabric_w / H, j / NZ)
        me.materials.append(mat)
        self.me = me
        self.ob = bpy.data.objects.new(name, me)
        scene.collection.objects.link(self.ob)

    def interp(self, arr, x):
        k = int(math.floor(x))
        f = x - k
        f = f * f * (3 - 2 * f)
        k %= len(arr) - 1
        return arr[k] * (1 - f) + arr[k + 1] * f

    def update(self, t):
        co = []
        top, bot = H / 2 + 0.35, -H / 2 - 0.12
        outer = W / 2 + 0.55
        for j in range(NZ + 1):
            v = j / NZ
            lag = 0.16 * v ** 1.4            # etek başlığı geriden takip eder
            p = ease((t - self.delay - lag) / self.dur)
            vel = ease((t - self.delay - lag + 0.03) / self.dur) - ease((t - self.delay - lag - 0.03) / self.dur)
            swing = 0.0
            after = t - self.delay - lag - self.dur
            if after > 0:                    # durduktan sonra sönen salınım
                swing = 0.10 * math.sin(after * 26) * math.exp(-after * 9) * v
            inner_closed = -0.16 if self.depth < 0.5 else -0.10
            inner_open = outer - 0.55 - self.stack * (0.92 + 0.22 * v ** 2)
            inner = inner_closed + (inner_open - inner_closed) * p   # merkezden uzaklık (negatif = ortayı geçer)
            span = outer - inner
            full = outer - inner_closed
            comp = 1 - span / full
            z = top + (bot - top) * v
            for i in range(NX + 1):
                u = i / NX                     # 0 = dış kenar, 1 = iç kenar
                uu = u + 0.018 * math.sin(u * 19 + self.seed) * (0.3 + v)
                n = uu * FOLDS
                loose = 0.25 + 0.75 * v
                ph = 2 * math.pi * n + self.interp(self.phase, n) * loose * 1.5
                g = 1 + (self.interp(self.gain, n + 0.5) - 1) * loose
                A = self.amp * (0.55 + 0.95 * comp ** 0.7) * g * (0.72 + 0.28 * v)
                s = math.sin(ph)
                y = A * math.copysign(abs(s) ** 0.8, s)
                y += A * 0.22 * math.sin(2 * ph + 1.3 + v * 2.0)
                wr = noise.noise(Vector((u * 7 + self.seed, v * 2.2, 0.3)))
                wr2 = noise.noise(Vector((u * 23, v * 6 + self.seed, t * 0.7)))
                y += wr * 0.22 * v + wr2 * 0.035 * (0.3 + comp)
                y += vel * 2.6 * v ** 2 * (0.4 + u) * math.sin(u * 5 + v * 3 + self.seed)
                d = span * u + math.cos(ph) * min(0.16, span / FOLDS * 0.16) * (0.4 + comp)
                d += swing * u
                dist = outer - d               # merkezden uzaklık
                x = self.side * dist
                zz = z + (0.05 * math.sin(ph * 0.5 + self.seed) * v ** 6) - vel * 0.9 * u * v ** 3
                co.extend((x, self.depth + y, zz))
        self.me.vertices.foreach_set("co", co)
        self.me.update()


fon = linen("lacivert", (0.016, 0.046, 0.125), tint=(0.55, 0.68, 1.0))
tul = linen("tul", (0.86, 0.85, 0.83), sheer=True)
amp = 0.30 if MODE == "yatay" else 0.24
panels = []
for side in (-1, 1):
    panels.append(Panel(side, fon, 0.0, 0.02 if side < 0 else 0.05, 0.66, amp, STACK, 3 if side < 0 else 11, f"fon{side}"))
    panels.append(Panel(side, tul, 0.95, 0.17 if side < 0 else 0.19, 0.64, amp * 0.6, STACK * 1.55, 23 if side < 0 else 31, f"tul{side}"))

cam_data = bpy.data.cameras.new("cam")
cam_data.sensor_fit = "VERTICAL"
cam_data.sensor_height = 24
cam_data.lens = 70
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
dist = H * cam_data.lens / cam_data.sensor_height
cam.location = (0, -dist, 0)
cam.rotation_euler = (math.pi / 2, 0, 0)
scene.camera = cam


def area(name, loc, power, color, size, target=(0, 0, 0), size_y=None):
    l = bpy.data.lights.new(name, "AREA")
    l.energy, l.color, l.size = power, color, size
    if size_y:
        l.shape = "RECTANGLE"
        l.size_y = size_y
    o = bpy.data.objects.new(name, l)
    scene.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


k = W / 16
area("ana", (-11 * k - 3, -3.6, 4.5), 1500, (1.0, 0.90, 0.76), 2.6, (0, 0, -0.5), 8)
area("dolgu", (7 * k + 2, -9, -1), 170, (0.80, 0.86, 1.0), 6)
area("pencere", (0, 4.2, 1.0), 900, (1.0, 0.86, 0.62), W * 0.5, (0, 0, 0), 8)
area("tepe", (0, -2.2, 6.2), 180, (1.0, 0.95, 0.88), W * 0.8, (0, 0, 2), 1)

world = bpy.data.worlds.new("w")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
bg.inputs["Color"].default_value = (0.11, 0.09, 0.08, 1)

r = scene.render
r.engine = "CYCLES"
r.resolution_x, r.resolution_y = RES
r.film_transparent = True
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.use_persistent_data = True
cy = scene.cycles
cy.samples = 56
cy.use_adaptive_sampling = True
cy.adaptive_threshold = 0.02
cy.use_denoising = True
cy.transparent_max_bounces = 16
cy.max_bounces = 6
prefs = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA"):
    try:
        prefs.compute_device_type = kind
        prefs.get_devices()
        for d in prefs.devices:
            d.use = d.type == kind
        if any(d.use for d in prefs.devices):
            cy.device = "GPU"
            break
    except Exception as e:  # GPU yoksa CPU ile devam
        print("gpu", e)
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"

for f in ONLY if ONLY is not None else range(FRAMES):
    t = f / (FRAMES - 1)
    for pn in panels:
        pn.update(t)
    r.filepath = f"{OUT}/{f:03d}.png"
    bpy.ops.render.render(write_still=True)
