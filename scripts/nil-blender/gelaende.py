"""Gelände als Diorama-Scheibe: Querschnitt durch das Niltal (gelaende.png) und Dorfplatz (dorfplatz.png).

Die Vorderkante folgt genau dem Profil SURF aus scene.js. Vorn sieht man die Erdschichten im Schnitt,
oben (18 px) die Oberfläche: Uferschlamm, Felder (trocken – andere Zustände legt das Spiel darüber),
Hofplatz und Wüste. Aufruf: python gelaende.py
"""
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import *  # noqa

DITCH = dict(x0=362, x1=390, y=394)
SURF = [
    (0, 512), (100, 518), (140, 470), (166, 400), (184, 372),
    (DITCH["x0"], 372), (DITCH["x0"] + 5, DITCH["y"]), (DITCH["x1"] - 4, DITCH["y"]), (DITCH["x1"], 372),
    (392, 372), (398, 334), (598, 334), (606, 296), (800, 296), (822, 266), (1110, 266), (1140, 232), (1150, 230),
]
DORF = [(-10, 520), (30, 500), (70, 470), (110, 444), (1160, 444)]


def resample(profile, step=3.0):
    pts = []
    for (x0, y0), (x1, y1) in zip(profile, profile[1:]):
        L = math.hypot(x1 - x0, y1 - y0)
        n = max(1, int(L / step))
        for i in range(n):
            t = i / n
            pts.append((x0 + (x1 - x0) * t, y0 + (y1 - y0) * t))
    pts.append(profile[-1])
    return pts


def ground_y(profile, x):
    for (x0, y0), (x1, y1) in zip(profile, profile[1:]):
        if x <= x1:
            return y1 if x1 == x0 else y0 + (x - x0) / (x1 - x0) * (y1 - y0)
    return profile[-1][1]


def strata_material(name, cols, scale=1.6, distort=6.0):
    """Erdschichten im Schnitt: waagrechte Bänder, verbogen durch Rauschen, mit Körnung."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.95
    b.inputs["Specular IOR Level"].default_value = 0.1
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.bands_direction = "Z"
    wave.inputs["Scale"].default_value = scale
    wave.inputs["Distortion"].default_value = distort
    wave.inputs["Detail"].default_value = 3
    wave.inputs["Detail Scale"].default_value = 1.2
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    els = ramp.color_ramp.elements
    for i, c in enumerate(cols):
        e = els[i] if i < 2 else els.new(0)
        e.position = i / (len(cols) - 1)
        e.color = (*hex_rgb(c), 1)
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    # feine Körnung
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 90
    nz.inputs["Detail"].default_value = 8
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "OVERLAY"
    mix.inputs["Factor"].default_value = 0.35
    nt.links.new(ramp.outputs["Color"], mix.inputs[6])
    nt.links.new(nz.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def front_region(name, top, bottom, d, mat):
    """Fläche in der Schnittebene (Tiefe d) zwischen Oberkante top (Linienzug) und Unterkante bottom (Zahl oder Funktion von x)."""
    pts = resample(top, 3.0)
    bot = bottom if callable(bottom) else (lambda x: bottom)
    verts, faces = [], []
    for x, y in pts:
        verts.append(P(x, y, d))
        verts.append(P(x, max(y, bot(x)), d))
    for i in range(len(pts) - 1):
        a = 2 * i
        faces.append((a, a + 2, a + 3, a + 1))
    return mesh(name, verts, faces, mat)


def top_surface(profile, region_mat, rows=10, seed=1):
    """Oberseite: Streifen von der Vorderkante (Tiefe 0) bis DEPTH, leicht gewellt."""
    r = rng(seed)
    pts = resample(profile, 3.0)
    verts, faces, mats = [], [], []
    n = len(pts)
    for j in range(rows + 1):
        d = DEPTH * j / rows
        for i, (x, y) in enumerate(pts):
            bump = 0.0
            if j > 0:
                bump = (math.sin(x * 0.05 + j * 1.3) * 0.6 + math.sin(x * 0.013 + j * 0.4) * 1.0) * 0.6 + r.uniform(-0.4, 0.4)
            verts.append(P(x, y - bump, d))
    names = list(region_mat.keys())
    for j in range(rows):
        for i in range(n - 1):
            a = j * n + i
            faces.append((a, a + 1, a + n + 1, a + n))
            x = (pts[i][0] + pts[i + 1][0]) / 2
            mats.append(names.index(next(k for k in names if region_mat[k][0](x))))
    me = bpy.data.meshes.new("Oberseite")
    me.from_pydata(verts, [], faces)
    me.update()
    for p, mi in zip(me.polygons, mats):
        p.material_index = mi
        p.use_smooth = True
    ob = bpy.data.objects.new("Oberseite", me)
    bpy.context.scene.collection.objects.link(ob)
    for k in names:
        ob.data.materials.append(region_mat[k][1])
    return ob


def pebbles(profile, n, seed, ymin_off=30, xr=(0, 1150), cols=("#8f7458", "#b39b77", "#6f5a44", "#a68e6c", "#c2ab86")):
    r = rng(seed)
    mats = [material(f"Kiesel{i}", c, rough=0.7, bump=0.4, scale=30) for i, c in enumerate(cols)]
    for k in range(n):
        x = r.uniform(*xr)
        top = ground_y(profile, x) + ymin_off
        y = r.uniform(top, 555)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=P(x, y, -0.01))
        ob = bpy.context.object
        s = r.uniform(0.012, 0.045) * (1.3 if y > 460 else 1)
        ob.scale = (s * r.uniform(1.0, 1.8), s * 0.6, s * r.uniform(0.6, 1.0))
        ob.rotation_euler = (0, r.uniform(-0.6, 0.6), 0)
        ob.data.materials.append(r.choice(mats))
        bpy.ops.object.shade_smooth()


def surface_stones(profile, n, seed, xr, cols=("#cdbb98", "#a48f6d")):
    r = rng(seed)
    mats = [material(f"Stein{i}", c, rough=0.8, bump=0.3, scale=30) for i, c in enumerate(cols)]
    for k in range(n):
        x = r.uniform(*xr)
        d = r.uniform(0.15, DEPTH - 0.1)
        y = ground_y(profile, x)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=1, location=P(x, y, d))
        ob = bpy.context.object
        s = r.uniform(0.015, 0.04)
        ob.scale = (s * 1.4, s, s * 0.7)
        ob.data.materials.append(r.choice(mats))
        bpy.ops.object.shade_smooth()


def tufts(profile, n, seed, xr, col="#8b8a4a", h=(6, 14)):
    """Grasbüschel aus dünnen Kegeln."""
    r = rng(seed)
    mats = [material("Gras", col, rough=0.8), material("Gras2", "#a39a55", rough=0.8)]
    for k in range(n):
        x = r.uniform(*xr)
        d = r.uniform(0.1, DEPTH - 0.1)
        y = ground_y(profile, x)
        m = r.choice(mats)
        for b in range(r.randint(4, 8)):
            hh = r.uniform(*h) / 100
            bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.012, radius2=0, depth=hh, location=P(x + r.uniform(-3, 3), y, d))
            ob = bpy.context.object
            ob.location.z += hh / 2 - 0.01
            ob.rotation_euler = (r.uniform(-0.3, 0.3), r.uniform(-0.6, 0.6), 0)
            ob.data.materials.append(m)


def lights():
    world_color((0.55, 0.62, 0.72), 0.55)
    s = sun(strength=3.2)
    d = Vector((0.42, 0.55, -0.72)).normalized()
    s.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()


def nil_tal():
    reset(samples=64)
    ortho_camera(0, 0, W, H, scale=2)
    lights()
    # Schnittfläche
    soil = strata_material("Boden", ["#b0814f", "#c29562", "#a87849", "#c79c6a", "#b88a57"], scale=1.4)
    rock = strata_material("Fels", ["#8f6a45", "#a07a52", "#7d5c3d", "#9a754d"], scale=2.2, distort=9)
    sand = strata_material("Sandstein", ["#d2ad78", "#dcb984", "#c9a26d", "#e0bf8c"], scale=1.8, distort=4)
    kemet = strata_material("Kemet", ["#2e231a", "#3a2c20", "#2a1f17", "#433325"], scale=6, distort=3)
    mudw = strata_material("Uferschlamm", ["#2a2018", "#3a2c20", "#30251b"], scale=5, distort=2)
    bottom = 562
    front_region("Schnitt", [(-2, SURF[0][1])] + SURF + [(1152, SURF[-1][1])], bottom, 0.0, soil)
    sand_bot = lambda x: ground_y(SURF, x) + max(0, min(320, (x - 790) * 2.2 + 18 * math.sin(x / 23)))
    front_region("Wüstensand", [p for p in SURF if p[0] >= 760] + [(1152, 230)], sand_bot, -0.002, sand)
    rock_y = lambda x: 456 + 10 * math.sin(x / 120) + 6 * math.sin(x / 47)
    front_region("Fels", [(x, max(rock_y(x), ground_y(SURF, x) + 4)) for x in range(-2, 1160, 6)], bottom, -0.003, rock)
    kt = [p for p in SURF if 166 <= p[0] <= 822]
    front_region("Kemet", kt, lambda x: ground_y(SURF, x) + (4 if x > 800 else 22), -0.004, kemet)
    front_region("Uferschlamm", [(-2, 508), (100, 514), (140, 466), (166, 400)], lambda x: ground_y(SURF, x) + 8, -0.004, mudw)
    # Oberseite nach Bereichen
    regions = {
        "ufer": (lambda x: x < 182, material("Ufer", "#3b2e22", rough=0.5, noise=("#2c2219", "#4b3a2a"), bump=0.3, spec=0.3, scale=30)),
        "feld": (lambda x: x < 812, material("Feld", "#bf9a64", rough=0.95, noise=("#b08a57", "#cfae7a"), bump=0.5, scale=25)),
        "hof": (lambda x: x < 1112, material("Hof", "#d9b985", rough=0.95, noise=("#cfae78", "#e6c995"), bump=0.3, scale=18)),
        "wueste": (lambda x: True, material("Wüste", "#e2c08a", rough=0.95, noise=("#d8b47b", "#ecd09c"), bump=0.4, scale=12)),
    }
    top_surface(SURF, regions, seed=3)
    pebbles(SURF, 110, seed=5)
    surface_stones(SURF, 30, seed=6, xr=(825, 1150))
    tufts(SURF, 10, seed=7, xr=(1112, 1150))
    tufts(SURF, 6, seed=8, xr=(800, 822), col="#9a9050")
    render(os.path.join(RAW, "gelaende.png"))


def dorfplatz():
    reset(samples=64)
    ortho_camera(0, 0, W, H, scale=2)
    lights()
    soil = strata_material("Boden", ["#d2ad78", "#dcb984", "#c9a26d", "#e0bf8c"], scale=1.8, distort=4)
    rock = strata_material("Fels", ["#c69c68", "#b88d5b", "#cfa676"], scale=2.2, distort=9)
    front_region("Schnitt", DORF, 562, 0.0, soil)
    front_region("Fels", [(x, max(470 + 6 * math.sin(x / 90), ground_y(DORF, x) + 4)) for x in range(-12, 1170, 6)], 562, -0.003, rock)
    regions = {
        "platz": (lambda x: True, material("Platz", "#dcbd8a", rough=0.95, noise=("#cfae78", "#e8cc98"), bump=0.3, scale=18)),
    }
    top_surface(DORF, regions, seed=11)
    pebbles(DORF, 40, seed=12, xr=(100, 1150), cols=("#c9b48f", "#b39b74", "#e0d0ae"))
    surface_stones(DORF, 25, seed=13, xr=(140, 1150))
    tufts(DORF, 8, seed=14, xr=(120, 1150))
    render(os.path.join(RAW, "dorfplatz.png"))


if __name__ == "__main__":
    wahl = sys.argv[1:] or ["tal", "dorf"]
    if "tal" in wahl:
        nil_tal()
    if "dorf" in wahl:
        dorfplatz()
