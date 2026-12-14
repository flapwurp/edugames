"""Einzelne Objekte (Sprites) für die Szene: Palmen, Papyrus, Häuser, Kuppelspeicher, Deich, Nilmesser …

Modelliert wird in SVG-Pixeln (1 Blender-Einheit = 1 px). Ursprung = Ankerpunkt, den das Spiel übergibt
(meist der Fußpunkt). Tiefe Y nach hinten; zum Schluss wird alles wie das Gelände geschert (z += 0.1 · y),
die Kamera schaut orthografisch von vorn. Jede Datei landet in _roh/sprites/<name>.png, die Lage des
Ankers in _roh/sprites/<name>.json. Aufruf: python requisiten.py [name …]
"""
import json
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector, Matrix

sys.path.insert(0, os.path.dirname(__file__))
from common import *  # noqa

SCALE = 3          # Pixel je SVG-Pixel im Sprite
PAD = 6
SPR = os.path.join(RAW, "sprites")


# ---------- Materialien ----------

def brick_mat(name="Lehmziegel", c1="#cf9f66", c2="#bb8a52", mortar="#a97a45"):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.95
    b.inputs["Specular IOR Level"].default_value = 0.1
    tc = nt.nodes.new("ShaderNodeTexCoord")
    br = nt.nodes.new("ShaderNodeTexBrick")
    br.inputs["Scale"].default_value = 0.06
    br.inputs["Mortar Size"].default_value = 0.012
    br.inputs["Brick Width"].default_value = 0.9
    br.inputs["Row Height"].default_value = 0.3
    br.inputs["Color1"].default_value = (*hex_rgb(c1), 1)
    br.inputs["Color2"].default_value = (*hex_rgb(c2), 1)
    br.inputs["Mortar"].default_value = (*hex_rgb(mortar), 1)
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Rotation"].default_value = (math.pi / 2, 0, 0)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], br.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.4
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "OVERLAY"
    mix.inputs["Factor"].default_value = 0.25
    nt.links.new(br.outputs["Color"], mix.inputs[6])
    nt.links.new(nz.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.6
    bp.invert = True
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def M(name, col, rough=0.9, noise=None, bump=0.3, scale=0.3, spec=0.15):
    return material(name, col, rough=rough, noise=noise, bump=bump, scale=scale, spec=spec)


# ---------- Bausteine ----------

def box(x0, x1, y0, y1, z0, z1, mat, bevel=0.0, name="Quader"):
    """Quader in px: x links→rechts, y vorn→hinten (Tiefe), z = Höhe über dem Boden."""
    v = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)]
    ob = mesh(name, v, f, mat)
    if bevel:
        md = ob.modifiers.new("Fase", "BEVEL")
        md.width = bevel
        md.segments = 2
    return ob


def cyl(p0, p1, r0, r1, mat, n=8, name="Stab"):
    p0, p1 = Vector(p0), Vector(p1)
    ax = (p1 - p0)
    L = ax.length
    q = ax.normalized().to_track_quat("Z", "Y")
    verts, faces = [], []
    for k in range(2):
        r = (r0, r1)[k]
        for i in range(n):
            a = i / n * 2 * math.pi
            v = Vector((math.cos(a) * r, math.sin(a) * r, L * k))
            verts.append(tuple(p0 + q @ v))
    for i in range(n):
        faces.append((i, (i + 1) % n, n + (i + 1) % n, n + i))
    faces.append(tuple(range(n - 1, -1, -1)))
    faces.append(tuple(range(n, 2 * n)))
    return mesh(name, verts, faces, mat, smooth=True)


def sphere(c, r, mat, sx=1, sy=1, sz=1, sub=2):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=c)
    ob = bpy.context.object
    ob.scale = (sx, sy, sz)
    ob.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return ob


def revolve(profile, mat, n=32, name="Drehkörper", y_off=0.0):
    """Drehkörper um die senkrechte Achse; profile = [(r, z), …] von unten nach oben."""
    verts, faces = [], []
    m = len(profile)
    for i in range(n):
        a = i / n * 2 * math.pi
        for r, z in profile:
            verts.append((math.cos(a) * r, math.sin(a) * r + y_off, z))
    for i in range(n):
        j = (i + 1) % n
        for k in range(m - 1):
            faces.append((i * m + k, j * m + k, j * m + k + 1, i * m + k + 1))
    return mesh(name, verts, faces, mat, smooth=True)


def frond(top, az, L, droop, mat_leaf, mat_rib, r):
    """Palmwedel: Mittelrippe als Bogen, Fiederblätter als schmale Bänder."""
    verts, faces = [], []
    dirv = Vector((math.cos(az), math.sin(az), 0))
    side = Vector((-math.sin(az), math.cos(az), 0))
    N = 14
    pts = []
    for i in range(N + 1):
        t = i / N
        p = Vector(top) + dirv * L * t + Vector((0, 0, L * (0.45 * t - droop * t * t)))
        pts.append(p)
    for i in range(1, N + 1):
        t = i / N
        p = pts[i]
        tang = (pts[i] - pts[i - 1]).normalized()
        ll = L * 0.32 * math.sin(math.pi * min(1, t * 0.95 + 0.08))
        for sgn in (-1, 1):
            tip = p + side * sgn * ll * 0.9 + tang * ll * 0.45 + Vector((0, 0, -ll * (0.45 + r.uniform(0, 0.3))))
            w = 1.2
            base = len(verts)
            verts += [tuple(p - tang * w), tuple(p + tang * w), tuple(tip)]
            faces.append((base, base + 1, base + 2))
    leaf = mesh("Fieder", verts, faces, mat_leaf)
    rv, rf = [], []
    for i, p in enumerate(pts):
        w = 1.4 * (1 - i / (N + 2))
        rv += [tuple(p - side * w), tuple(p + side * w)]
        if i:
            a = 2 * (i - 1)
            rf.append((a, a + 1, a + 3, a + 2))
    rib = mesh("Rippe", rv, rf, mat_rib)
    return [leaf, rib]


# ---------- Objekte ----------

def palme(dates=True, seed=1):
    r = rng(seed)
    h, lean = 100, 10
    trunk = M("Stamm", "#9a7148", noise=("#7d5a37", "#a98157"), bump=0.6, scale=0.15)
    ring = M("Ring", "#6e4e30")
    leaf = M("Blatt", "#4f8a3a", rough=0.7, noise=("#3f7a2e", "#6aa04a"), bump=0.1, scale=0.08)
    rib = M("Rippe", "#5d7a30")
    segs = 12
    pts = [Vector((lean * (i / segs) ** 2, 0, h * i / segs)) for i in range(segs + 1)]
    for i in range(segs):
        cyl(pts[i], pts[i + 1] + Vector((0, 0, 0.5)), 5.5 - 2.2 * i / segs, 5.5 - 2.2 * (i + 1) / segs, trunk, n=10)
        cyl(pts[i] + Vector((0, 0, 4)), pts[i] + Vector((0, 0, 5.2)), 5.9 - 2.2 * i / segs, 5.7 - 2.2 * i / segs, ring, n=10)
    top = pts[-1] + Vector((0, 0, 1))
    sphere(top, 4.5, rib)
    n = 13
    for k in range(n):
        az = k / n * 2 * math.pi + r.uniform(-0.15, 0.15)
        # mehr Wedel zur Seite als nach vorn/hinten, damit die Silhouette breit bleibt
        az = math.atan2(math.sin(az) * 0.55, math.cos(az))
        frond(top, az, r.uniform(44, 54), r.uniform(0.9, 1.3), leaf, rib, r)
    for k in range(4):
        frond(top, r.uniform(0, 6.28), 30, -0.2, leaf, rib, r)   # junge Wedel nach oben
    if dates:
        date = M("Dattel", "#c4622d", rough=0.5, bump=0.1)
        for k in range(16):
            a = r.uniform(0, 6.28)
            sphere(top + Vector((math.cos(a) * r.uniform(3, 6), math.sin(a) * 4, -r.uniform(4, 13))), 2.4, date, sub=1)


def papyrus(seed=2, n=7, h=60):
    r = rng(seed)
    stem = M("Stängel", "#5f8a32", rough=0.7)
    umb = M("Dolde", "#7fae45", rough=0.7, noise=("#6e9e3c", "#9cc35a"), scale=0.2)
    sheath = M("Blattscheide", "#9c8443")
    for i in range(n):
        bx, by = (i - n / 2) * 3.2 + r.uniform(-1, 1), r.uniform(-6, 6)
        tx, ty = bx + (i - n / 2) * 4.5 + r.uniform(-4, 4), by + r.uniform(-5, 5)
        th = h * r.uniform(0.75, 1.05)
        top = Vector((tx, ty, th))
        cyl((bx, by, 0), top, 1.6, 1.0, stem, n=6)
        cyl((bx, by, 0), (bx, by, 7), 2.6, 1.8, sheath, n=6)
        verts, faces = [], []
        for k in range(26):
            a = r.uniform(0, 6.28)
            el = r.uniform(0.15, 1.2)
            L = r.uniform(9, 14)
            d = Vector((math.cos(a) * math.cos(el), math.sin(a) * math.cos(el) * 0.8, math.sin(el)))
            tip = top + d * L + Vector((0, 0, -L * 0.25))
            sd = d.cross(Vector((0, 0, 1))).normalized() * 0.7
            b = len(verts)
            verts += [tuple(top - sd), tuple(top + sd), tuple(tip + sd * 1.6), tuple(tip - sd * 1.6)]
            faces.append((b, b + 1, b + 2, b + 3))
        mesh("Dolde", verts, faces, umb)


def haus(variant="ganz", w=80, h=48, seed=4):
    r = rng(seed)
    D = 54
    wall = brick_mat()
    top = M("Brüstung", "#e2b77f", bump=0.3)
    dark = M("Tür", "#4a2e18", rough=0.8)
    wood = M("Holz", "#8a5a32", rough=0.7, noise=("#6c4426", "#9a6a3e"), scale=0.3)
    leaf = M("Dachwedel", "#5f9634", rough=0.8, noise=("#4f8a3a", "#8cbc52"), bump=0.5, scale=0.4)
    if variant == "ruine":
        heights = [h * (0.25 + r.uniform(0, 0.45)) for _ in range(7)]
        for i in range(6):
            x0 = w * i / 6
            box(x0, x0 + w / 6 + 0.5, 0, D, 0, heights[i], wall)
            box(x0, x0 + w / 6 + 0.5, D - 8, D, 0, heights[i] * 1.2, wall)
        beam = cyl((4, -6, h * 0.55), (w + 14, -2, 2), 2.4, 2.2, wood)
        brick = M("Ziegel", "#a97a45")
        for i in range(14):
            bx = r.uniform(-10, w + 20)
            ob = box(bx, bx + r.uniform(7, 12), -10 + r.uniform(-4, 30), 0 + r.uniform(0, 30), 0, 4.5, brick)
            ob.rotation_euler = (0, 0, r.uniform(-0.8, 0.8))
        mud = M("Schlamm", "#4a3626", rough=0.6, spec=0.2, noise=("#3a2c20", "#5a4430"))
        verts = [(-16 + (w + 40) * i / 20, -14 + 10 * math.sin(i), 0.3) for i in range(21)]
        verts += [(-16 + (w + 40) * i / 20, D + 6, 0.3) for i in range(21)]
        mesh("Pfütze", verts, [(i, i + 1, 22 + i, 21 + i) for i in range(20)], mud)
        return
    box(0, w, 0, D, 0, h, wall, bevel=0.8)
    if variant != "rohbau":
        box(-3, w + 3, -3, D + 3, h, h + 6, top, bevel=0.6)
        box(2, w - 2, 2, D - 2, h + 4, h + 6.2, M("Dach", "#c89a62"))
    # Tür (rechts) und Fenster (links); die linke Fassung entsteht im Spiel durch Spiegeln
    box(w - 26, w - 10, -1.5, 3, 0, 26, dark)
    box(w - 28, w - 8, -2.5, 3, 25, 29, wood)
    box(10, 22, -1.2, 3, h - 16, h - 9, dark)
    for k in range(3):
        box(12 + k * 4, 13 + k * 4, -1.6, 0, h - 16, h - 9, M("Gitter", "#a97a45"))
    if variant == "ganz":
        for px, py in ((8, 12), (32, 12), (8, 40), (32, 40)):
            cyl((px, py, h + 6), (px, py, h + 22), 1.4, 1.2, wood, n=6)
        verts, faces = [], []
        for i in range(9):
            for j in range(5):
                x, y = 2 + 34 * i / 8, 4 + 46 * j / 4
                verts.append((x + r.uniform(-1, 1), y + r.uniform(-1, 1), h + 22 + 2.5 * math.sin(i / 8 * math.pi) + r.uniform(-0.6, 0.6)))
        for i in range(8):
            for j in range(4):
                a = i * 5 + j
                faces.append((a, a + 5, a + 6, a + 1))
        ob = mesh("Wedeldach", verts, faces, leaf, smooth=True)
        md = ob.modifiers.new("Dicke", "SOLIDIFY")
        md.thickness = 1.6
        # Wedelspitzen über den Rand
        for i in range(10):
            x = 2 + 34 * i / 9
            for y0, y1 in ((4, -4), (50, 58)):
                cyl((x, y0, h + 23), (x + r.uniform(-3, 3), y1, h + 20.5), 1.2, 0.3, leaf, n=4)


def speicher(ladder=True, w=44, h=58):
    """Kuppelspeicher, vorn aufgeschnitten (das Spiel zeichnet das Getreide in die Öffnung)."""
    plaster = M("Putz", "#d8b27c", noise=("#cba36c", "#e3c08c"), bump=0.4, scale=0.12)
    inner = M("Innen", "#6b4a2c", rough=1.0)
    R = w / 2
    prof = []
    for i in range(10):
        prof.append((R, h * 0.45 * i / 9))
    for i in range(1, 13):
        a = i / 12 * math.pi / 2
        prof.append((R * math.cos(a) + 0.01, h * 0.45 + h * 0.55 * math.sin(a)))
    outer = revolve(prof, plaster, n=40, name="Kuppel", y_off=R)
    sol = outer.modifiers.new("Wand", "SOLIDIFY")
    sol.thickness = 4.5
    sol.offset = -1
    sol.material_offset = 1
    outer.data.materials.append(inner)
    # Öffnung vorn: Form wie im Spiel (7 px Rand, oben 12 px, unten 5 px)
    iL, iR, iT, iB = -R + 7, R - 7, h - 12, 5
    shape = []
    for i in range(16):
        a = math.pi - i / 15 * math.pi
        shape.append((math.cos(a) * (iR - iL) / 2, iT - (iT - h * 0.48) * (1 - math.sin(a))))
    shape = [(iL, iB)] + [(iL, h * 0.48)] + shape[1:-1] + [(iR, h * 0.48), (iR, iB)]
    verts = [(x, -10, z) for x, z in shape] + [(x, R, z) for x, z in shape]
    n = len(shape)
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)]
    cutter = mesh("Schnitt", verts, faces)
    cutter.hide_render = True
    bo = outer.modifiers.new("Aufschnitt", "BOOLEAN")
    bo.object = cutter
    bo.operation = "DIFFERENCE"
    # Boden innen
    box(-R + 3, R - 3, 2, 2 * R - 2, 0, 4, inner)
    # Luke
    box(-7, 7, R - 7, R + 7, h - 3, h + 5, M("Luke", "#b88b55"), bevel=0.8)
    if ladder:
        wood = M("Holz", "#6c4426")
        for dx in (0, 8):
            cyl((R - 2 + dx, -4, 0), (R - 16 + dx, -4, h - 4), 1.3, 1.3, wood, n=6)
        for i in range(1, 6):
            t = i / 6
            cyl((R - 2 - 14 * t, -4, (h - 4) * t), (R + 6 - 14 * t, -4, (h - 4) * t), 1.0, 1.0, wood, n=6)


def mauer(w=150, h=18):
    wall = brick_mat()
    box(0, w, 0, 14, 0, h, wall, bevel=0.6)
    box(-2, w + 2, -1, 15, h, h + 3, M("Krone", "#e2b77f"), bevel=0.5)


def deich(w=82, h=70, depth=180):
    """Erddamm mit Ziegelkrone, über die ganze Tiefe der Geländescheibe. Ursprung = linker Fuß."""
    soil = M("Damm", "#b98d5c", noise=("#a67c51", "#c99c69"), bump=0.8, scale=0.12)
    tw = w * 0.32
    cx = w / 2
    prof = [(0, 0), (cx - tw / 2, h), (cx + tw / 2, h), (w, 0)]
    verts = [(x, 0, z) for x, z in prof] + [(x, depth, z) for x, z in prof]
    faces = [(3, 2, 1, 0), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6)]
    ob = mesh("Damm", verts, faces, soil)
    md = ob.modifiers.new("teilen", "SUBSURF")
    md.subdivision_type = "SIMPLE"
    md.levels = md.render_levels = 4
    tex = bpy.data.textures.new("Erde", "CLOUDS")
    tex.noise_scale = 12
    d = ob.modifiers.new("Erde", "DISPLACE")
    d.texture = tex
    d.strength = 2.2
    brick = brick_mat("Krone", "#cf9f66", "#c08d55")
    box(cx - tw / 2 - 2, cx + tw / 2 + 2, -1, 6, h - 0.5, h + 6, brick, bevel=0.6)
    box(cx - tw / 2 - 1, cx + tw / 2 + 1, 6, depth, h - 0.5, h + 3, M("Krone oben", "#c9a271", bump=0.5, scale=0.2))
    reed = M("Schilf", "#c9b06a", noise=("#9c8443", "#d8c27a"), scale=0.5)
    r = rng(9)
    for i in range(6):
        t = 0.12 + i * 0.15
        px, pz = (cx - tw / 2) * t, h * t
        for k in range(5):
            cyl((px + r.uniform(-2, 2), -1, pz - 2), (px + 6 + r.uniform(-2, 2), -2, pz + 8 + r.uniform(-2, 2)), 1.3, 0.8, reed, n=5)
    grass = M("Gras", "#8a8f45")
    for i in range(30):
        x = r.uniform(cx + tw / 2 + 2, w - 4)
        z = h * (w - x) / (w - cx - tw / 2)
        cyl((x, r.uniform(0, 4), z - 1), (x + r.uniform(-3, 3), r.uniform(0, 4), z + r.uniform(4, 9)), 0.8, 0.1, grass, n=4)


def erdwall(w=30, h=25, depth=180):
    soil = M("Wall", "#b98d5c", noise=("#a67c51", "#c99c69"), bump=0.8, scale=0.15)
    prof = [(w * x, h * (1 - (2 * x - 1) ** 2) ** 0.6) for x in [i / 12 for i in range(13)]]
    verts = [(x, 0, z) for x, z in prof] + [(x, depth, z) for x, z in prof]
    n = len(prof)
    faces = [tuple(range(n - 1, -1, -1)), tuple(range(n, 2 * n))] + [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
    ob = mesh("Wall", verts, faces, soil, smooth=True)
    tex = bpy.data.textures.new("Erde", "CLOUDS")
    tex.noise_scale = 6
    md = ob.modifiers.new("teilen", "SUBSURF")
    md.subdivision_type = "SIMPLE"
    md.levels = md.render_levels = 3
    d = ob.modifiers.new("Erde", "DISPLACE")
    d.texture = tex
    d.strength = 1.5


def huette(ruined=False):
    wood = M("Holz", "#6c4426", noise=("#5c3a1e", "#8a5a32"), scale=0.4)
    leaf = M("Dachwedel", "#5f9634", rough=0.8, noise=("#4f8a3a", "#8cbc52"), bump=0.5, scale=0.4)
    dry = M("Welk", "#7d7a3a", rough=0.8, noise=("#6b6a2e", "#9a8f4a"), bump=0.5, scale=0.4)
    r = rng(5)
    if ruined:
        cyl((0, 4, 1), (8, 0, 14), 1.6, 1.4, wood, n=6)
        cyl((30, 10, 1), (19, 4, 10), 1.6, 1.4, wood, n=6)
        cyl((-4, 2, 1.5), (34, 14, 1.5), 1.4, 1.4, wood, n=6)
        verts = [(-6 + 42 * i / 8, -2 + 26 * j / 3, 1 + 4 * math.sin(i / 8 * math.pi) * (1 - j / 3) + r.uniform(0, 1.5)) for i in range(9) for j in range(4)]
        faces = [(i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + j + 1, i * 4 + j + 1) for i in range(8) for j in range(3)]
        mesh("Trümmer", verts, faces, dry, smooth=True)
        return
    for px, py in ((3, 3), (27, 3), (3, 26), (27, 26)):
        cyl((px, py, 0), (px, py, 26), 1.6, 1.4, wood, n=6)
    verts = [(-5 + 40 * i / 8, -4 + 37 * j / 3, 25 + 4 * math.sin(i / 8 * math.pi) + r.uniform(-0.5, 0.5)) for i in range(9) for j in range(4)]
    faces = [(i * 4 + j, (i + 1) * 4 + j, (i + 1) * 4 + j + 1, i * 4 + j + 1) for i in range(8) for j in range(3)]
    ob = mesh("Dach", verts, faces, leaf, smooth=True)
    ob.modifiers.new("Dicke", "SOLIDIFY").thickness = 1.5


def nilmesser(h=320, w=22):
    stone = M("Kalkstein", "#cbbfa6", noise=("#b9ac92", "#ddd2bb"), bump=0.6, scale=0.1)
    groove = M("Kerbe", "#7d7262")
    D = w
    verts = [(-w / 2, 0, 0), (w / 2, 0, 0), (w / 2, D, 0), (-w / 2, D, 0),
             (-w / 2, 0, h - 8), (w / 2, 0, h - 8), (w / 2, D, h - 8), (-w / 2, D, h - 8), (0, D / 2, h)]
    faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 8), (5, 6, 8), (6, 7, 8), (7, 4, 8)]
    ob = mesh("Säule", verts, faces, stone)
    ob.modifiers.new("Fase", "BEVEL").width = 0.8
    for z in range(15, h - 14, 15):
        box(-w / 2 - 0.2, -w / 2 + 7, -0.6, 0.4, z - 0.9, z + 0.9, groove)
    box(-w / 2 - 3, w / 2 + 3, -3, D + 3, 0, 6, stone, bevel=0.8)


SPRITES = {
    "palme": lambda: palme(True, 1),
    "palme-ohne": lambda: palme(False, 2),
    "papyrus": lambda: papyrus(2),
    "papyrus-b": lambda: papyrus(8, n=6),
    "haus": lambda: haus("ganz"),
    "haus-ohne-dach": lambda: haus("ohne"),
    "haus-rohbau": lambda: haus("rohbau"),
    "haus-ruine": lambda: haus("ruine"),
    "speicher": lambda: speicher(True),
    "speicher-ohne-leiter": lambda: speicher(False),
    "mauer": mauer,
    "deich": deich,
    "erdwall": erdwall,
    "huette": lambda: huette(False),
    "huette-ruine": lambda: huette(True),
    "nilmesser": nilmesser,
}


def finish_and_render(name):
    """Modifikatoren anwenden, scheren, Kamera um alles legen, rendern, Anker speichern."""
    s = bpy.context.scene
    dg = bpy.context.evaluated_depsgraph_get()
    obs = [o for o in s.objects if o.type == "MESH" and not o.hide_render]
    for o in obs:
        ev = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev)
        me.transform(o.matrix_world)
        for v in me.vertices:
            v.co.z += SHEAR * v.co.y
        o.modifiers.clear()
        o.data = me
        o.matrix_world = Matrix.Identity(4)
    xs, zs = [], []
    for o in obs:
        for v in o.data.vertices:
            xs.append(v.co.x)
            zs.append(v.co.z)
    x0, x1 = min(xs) - PAD, max(xs) + PAD
    z0, z1 = min(zs) - PAD, max(zs) + PAD
    cam = bpy.data.cameras.new("Kamera")
    cam.type = "ORTHO"
    cam.ortho_scale = max(x1 - x0, z1 - z0)
    cam.clip_end = 5000
    co = bpy.data.objects.new("Kamera", cam)
    s.collection.objects.link(co)
    co.location = ((x0 + x1) / 2, -1000, (z0 + z1) / 2)
    co.rotation_euler = (math.pi / 2, 0, 0)
    s.camera = co
    s.render.resolution_x = int(round((x1 - x0) * SCALE))
    s.render.resolution_y = int(round((z1 - z0) * SCALE))
    render(os.path.join(SPR, name + ".png"))
    # Anker: SVG-Koordinate des Ursprungs relativ zur linken oberen Bildecke (in px)
    meta = dict(w=round(x1 - x0, 2), h=round(z1 - z0, 2), ax=round(-x0, 2), ay=round(z1, 2))
    with open(os.path.join(SPR, name + ".json"), "w") as fh:
        json.dump(meta, fh)


def build(name):
    reset(samples=48)
    world_color((0.62, 0.66, 0.72), 0.6)
    sv = sun(strength=3.4)
    sv.rotation_euler = Vector((0.42, 0.55, -0.72)).normalized().to_track_quat("-Z", "Y").to_euler()
    SPRITES[name]()
    finish_and_render(name)


if __name__ == "__main__":
    for n in sys.argv[1:] or list(SPRITES):
        build(n)
