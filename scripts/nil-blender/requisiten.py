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
    """Erddamm im Querschnitt: vorn die gestampften Erdschichten (wie die Schnittfläche des Geländes),
    Hänge und Krone laufen in die Tiefe, mit Gras und Schilfbündeln. Ursprung = linker Fuß."""
    from gelaende import strata_material
    cut = strata_material("Dammschnitt", ["#b08356", "#c79a69", "#9c7248", "#cfa676", "#a97f54"], scale=0.035, distort=2.5)
    slope = M("Damm", "#8d8a4c", noise=("#6f7a3a", "#a59a5c"), bump=0.9, scale=0.2)
    crown = M("Krone", "#b99467", noise=("#a67c51", "#c9a271"), bump=0.6, scale=0.25)
    tw = w * 0.30
    cx = w / 2
    # runde Schultern statt scharfer Kanten: Profil als glatte Kurve (Ursprung = linker Fuß)
    def zf(x):
        u = min(1.0, abs(x - cx) / (w / 2))          # 0 Mitte … 1 Fuß
        lin = min(1.0, (1 - u) / 0.62)               # Trapez, Krone = innere 38 %
        return h * (0.45 * lin + 0.55 * lin * lin * (3 - 2 * lin))
    xs = [w * i / 32 for i in range(33)]
    prof = [(x, zf(x)) for x in xs]
    prof[0], prof[-1] = (0, 0), (w, 0)
    # Schnittfläche vorn als Streifen (konkav-sicher)
    verts, faces = [], []
    for i, (x, z) in enumerate(prof):
        verts += [(x, -0.5, 0), (x, -0.5, z)]
        if i:
            a = 2 * (i - 1)
            faces.append((a, a + 2, a + 3, a + 1))
    mesh("Schnitt", verts, faces, cut)
    # Oberfläche in die Tiefe: Gras an den Hängen, Krone als Weg
    n = 12
    for i in range(len(prof) - 1):
        (x0, z0), (x1, z1) = prof[i], prof[i + 1]
        m = crown if abs((x0 + x1) / 2 - cx) < tw / 2 else slope
        verts, faces = [], []
        for j in range(n + 1):
            y = depth * j / n
            verts += [(x0, y, z0), (x1, y, z1)]
            if j:
                a = 2 * (j - 1)
                faces.append((a, a + 1, a + 3, a + 2))
        mesh("Hang", verts, faces, m)
    r = rng(9)
    reed = M("Schilf", "#c9b06a", noise=("#9c8443", "#d8c27a"), scale=0.5)
    for i in range(7):
        t = 0.1 + i * 0.13
        px = (cx - tw / 2) * t
        pz = zf(px)
        for k in range(5):
            y = r.uniform(2, 40)
            cyl((px + r.uniform(-2, 2), y, pz - 2), (px + 6 + r.uniform(-2, 2), y, pz + 8 + r.uniform(-2, 2)), 1.3, 0.8, reed, n=5)
    grass = M("Gras", "#7f8f3f")
    for i in range(70):
        side = r.random() < 0.5
        x = r.uniform(cx + tw / 2 + 1, w - 3) if side else r.uniform(4, cx - tw / 2 - 1)
        z = zf(x)
        y = r.uniform(2, depth - 4)
        cyl((x, y, z - 1), (x + r.uniform(-3, 3), y, z + r.uniform(4, 8)), 0.8, 0.1, grass, n=4)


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


# ---------- Tiere und Geräte ----------

def bezier(p0, p1, p2, n=10):
    return [tuple((1 - t) ** 2 * a + 2 * (1 - t) * t * b + t * t * c for a, b, c in zip(p0, p1, p2))
            for t in [i / n for i in range(n + 1)]]


def tube(pts, r0, r1, mat, n=10):
    """Rohr entlang einer Punktfolge (Hörner, Schwanz), Radius von r0 nach r1."""
    for i in range(len(pts) - 1):
        t0, t1 = i / (len(pts) - 1), (i + 1) / (len(pts) - 1)
        cyl(pts[i], pts[i + 1], r0 + (r1 - r0) * t0, r0 + (r1 - r0) * t1, mat, n=max(n, 14))
        if 0 < i:
            sphere(pts[i], r0 + (r1 - r0) * t0, mat, sub=3)


def fell_mat(body, spots):
    """Kurzes Fell; mit spots große helle Flecken (Rauschen mit harter Schwelle)."""
    m = M("Fell", body, rough=0.7, noise=(shade(body, -0.08), shade(body, 0.06)), bump=0.15, scale=0.12)
    if not spots:
        return m
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    base = b.inputs["Base Color"].links[0].from_socket
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.045
    nz.inputs["Detail"].default_value = 3
    nz.inputs["Roughness"].default_value = 0.4
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    e0, e1 = ramp.color_ramp.elements
    e0.position, e1.position = 0.56, 0.6
    e0.color, e1.color = (0, 0, 0, 1), (1, 1, 1, 1)
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    nt.links.new(ramp.outputs["Color"], mix.inputs["Factor"])
    nt.links.new(base, mix.inputs[6])
    mix.inputs[7].default_value = (*hex_rgb("#f1e6d0"), 1)
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    return m


def shade(hx, amt):
    n = int(hx[1:], 16)
    r, g, b = n >> 16, (n >> 8) & 255, n & 255
    t, p = (0 if amt < 0 else 255), abs(amt)
    r, g, b = (round((t - c) * p + c) for c in (r, g, b))
    return "#%02x%02x%02x" % (r, g, b)


def rind(dark=False):
    """Ägyptisches Langhornrind, Blick nach rechts; Ursprung = Boden unter der Körpermitte (wie ox() in assets.js)."""
    body = "#8d5330" if dark else "#b06d3f"
    fell = fell_mat(body, not dark)
    plain = M("Fell2", body, rough=0.7, noise=(shade(body, -0.08), shade(body, 0.06)), bump=0.15, scale=0.12)
    legm = M("Beine", shade(body, -0.12), rough=0.7)
    legb = M("Beine hinten", shade(body, -0.2), rough=0.7)
    hoof = M("Huf", "#2b1d14", rough=0.5)
    horn = M("Horn", "#efe3c8", rough=0.45, noise=("#d9c9a6", "#f6eedb"), scale=0.3)
    dk = M("Dunkel", "#1c1410", rough=0.4, spec=0.5)
    # Rumpf: Hinterteil, Bauch, Widerrist
    sphere((-2, 0, 41), 1, fell, sx=46, sy=13, sz=15, sub=4)
    sphere((-32, 0, 43), 1, fell, sx=15, sy=12.5, sz=14, sub=3)
    sphere((28, 0, 45), 1, fell, sx=17, sy=12.5, sz=14, sub=3)
    # Hals und Kopf
    cyl((32, 0, 45), (52, 0, 50), 10, 7.5, plain, n=16)
    cyl((50, 0, 53), (66, 0, 35), 7.5, 4.8, plain, n=16)
    sphere((66, 0, 34), 1, plain, sx=5.5, sy=5, sz=4.2, sub=3)
    sphere((70.5, -2.2, 34.5), 0.9, dk, sub=1)                         # Nüster
    sphere((57.5, -6.0, 48.2), 1.5, dk, sub=2)                         # Auge
    sphere((48.5, -6.5, 55), 1, M("Ohr", shade(body, -0.15), rough=0.7), sx=4.5, sy=1.4, sz=2.4, sub=2)
    sphere((40, 0, 33), 1, plain, sx=9, sy=7, sz=6, sub=2)            # Wamme
    # Leierhörner (vorderes und hinteres)
    tube(bezier((54, -3, 57), (47, -4, 68), (54, -4, 75), 16) + bezier((54, -4, 75), (57, -4, 78), (60, -4, 77), 4)[1:], 2.3, 0.7, horn)
    tube(bezier((57, 3, 57), (64, 4, 65), (61, 4, 73), 16) + bezier((61, 4, 73), (61, 4, 77), (65, 4, 78), 4)[1:], 2.3, 0.7, horn)
    # Beine: (x oben, Winkel, Tiefe, Material) – Winkel wie in assets.js (+ = nach vorn)
    def leg(lx, ang, y, m):
        a = math.radians(ang)
        top = Vector((lx, y, 32))
        knee = top + Vector((math.sin(a) * 15, 0, -math.cos(a) * 15))
        b2 = math.radians(-ang * 0.4)
        hf = knee + Vector((math.sin(b2) * 15, 0, -math.cos(b2) * 15))
        cyl(top + Vector((0, 0, 6)), knee, 5.0, 3.4, m, n=12)
        sphere(tuple(knee), 3.4, m, sub=2)
        cyl(knee, hf + Vector((0, 0, 2)), 3.2, 2.6, m, n=12)
        sphere((hf.x + 0.6, y, 1.8), 1, hoof, sx=4.2, sy=3.2, sz=2.2, sub=2)
    leg(-30, -10, 7, legb)
    leg(30, 8, 7, legb)
    leg(-22, -14, -7, legm)
    leg(38, 10, -7, legm)
    # Schwanz mit Quaste
    tube(bezier((-46, 0, 44), (-54, -2, 32), (-52, -3, 18), 8), 1.6, 1.0, plain, n=8)
    sphere((-51.5, -3, 15.5), 1, dk, sx=2.6, sy=2.2, sz=4, sub=2)


def schaduf_gestell(high=125):
    """Sockel aus Lehmziegeln, Pfosten mit Gabel; Ursprung = Boden unter dem Pfosten."""
    br = brick_mat("Sockel")
    wood = M("Holz", "#8a5a32", noise=("#6e4626", "#9c6a3c"), bump=0.5, scale=0.25)
    dark = M("Holz dunkel", "#5c3a1e", rough=0.8)
    verts = [(-12, -8, 0), (12, -8, 0), (12, 8, 0), (-12, 8, 0), (-9, -6, 26), (9, -6, 26), (9, 6, 26), (-9, 6, 26)]
    faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)]
    mesh("Sockel", verts, faces, br).modifiers.new("Fase", "BEVEL").width = 0.8
    cyl((0, 0, 24), (0, 0, high - 2), 3.4, 2.8, wood, n=10)
    tube(bezier((-6, 0, high + 6), (-1, 0, high - 2), (0, 0, high - 2), 4), 1.8, 1.8, dark, n=8)
    tube(bezier((6, 0, high + 6), (1, 0, high - 2), (0, 0, high - 2), 4), 1.8, 1.8, dark, n=8)
    cyl((0, -5, high), (0, 5, high), 2.6, 2.6, dark, n=12)                       # Achse


def schaduf_balken(reach=92, tail=40):
    """Waagrechter Balken, Drehpunkt im Ursprung, Spitze links bei -reach, Gegengewicht rechts."""
    wood = M("Holz", "#8a5a32", noise=("#6e4626", "#9c6a3c"), bump=0.5, scale=0.25)
    lehm = M("Lehmklumpen", "#94693f", noise=("#7a5532", "#a87b4f"), bump=1.0, scale=0.3)
    cyl((-reach, 0, 0), (tail + 2, 0, 0), 1.8, 2.6, wood, n=10)
    sphere((tail + 6, 0, -2), 1, lehm, sx=10, sy=8, sz=11, sub=3)
    tex = bpy.data.textures.new("Klumpen", "CLOUDS")
    tex.noise_scale = 4
    ob = bpy.context.object
    d = ob.modifiers.new("Klumpen", "DISPLACE")
    d.texture = tex
    d.strength = 2.2
    cyl((tail - 2, 0, 3), (tail + 4, 0, 9), 0.9, 0.9, M("Strick", "#a67c1c"), n=6)


def eimer():
    """Holzeimer, Ursprung = Mitte des Randes (dort hängt das Seil)."""
    wood = M("Eimerholz", "#8a5a32", noise=("#6e4626", "#9c6a3c"), bump=0.4, scale=0.3)
    revolve([(0.1, -13), (4, -12.6), (6.2, -8), (7, -2), (7.2, 0), (6.4, 0.2), (6.2, -1.5)], wood, n=24)
    tube(bezier((-7, 0, 0), (0, 0, 7), (7, 0, 0), 8), 0.5, 0.5, M("Henkel", "#a67c1c"), n=6)


def trog():
    """Trog aus Lehm an der Uferkante, Ursprung = linke untere Ecke."""
    br = M("Trog", "#e2b77f", noise=("#cf9f66", "#ecc794"), bump=0.6, scale=0.25)
    verts = [(0, -6, 11), (20, -6, 11), (18, -6, 1), (2, -6, 1), (0, 6, 11), (20, 6, 11), (18, 6, 1), (2, 6, 1)]
    faces = [(0, 1, 2, 3), (4, 7, 6, 5), (0, 4, 5, 1), (3, 2, 6, 7), (0, 3, 7, 4), (1, 5, 6, 2)]
    ob = mesh("Trog", verts, faces, br)
    ob.modifiers.new("Fase", "BEVEL").width = 1.2
    box(2.5, 17.5, -4, 4, 8, 10.8, M("Innen", "#8f6a45"))


# ---------- Kleinteile der Berufe ----------

def flecht_mat(name="Schilfgeflecht"):
    """Geflecht: waagrechte Wülste mit leichtem Versatz."""
    m = M(name, "#c9b06a", noise=("#9c8443", "#d8c27a"), scale=0.4, bump=0.0)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.bands_direction = "Z"
    wv.inputs["Scale"].default_value = 0.22
    wv.inputs["Distortion"].default_value = 0.8
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.8
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def grenzstein(liegt=False):
    """Grenzstein mit eingeritztem Zeichen; Ursprung = Boden, Mitte (liegend: linkes Ende bei -4)."""
    st = M("Kalkstein", "#cbbfa6", noise=("#b5a88d", "#ddd2bb"), bump=0.8, scale=0.3)
    cut = M("Ritzung", "#7d7262")
    verts = [(-5, -3, 0), (5, -3, 0), (5, 3, 0), (-5, 3, 0), (-4, -2.5, 12), (4, -2.5, 12), (4, 2.5, 12), (-4, 2.5, 12)]
    faces = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)]
    ob = mesh("Stein", verts, faces, st)
    md = ob.modifiers.new("Fase", "BEVEL")
    md.width = 1.2
    md.segments = 3
    box(-0.5, 0.5, -3.1, -2.6, 4, 9.5, cut)
    box(-2.2, 2.2, -3.1, -2.6, 7.2, 8.0, cut)
    if liegt:
        for o in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
            o.rotation_euler = (0, math.radians(-90), 0)
            o.location = (8, 0, 5)
        bpy.context.view_layer.update()


def topf():
    """Tonkrug; Ursprung = Boden, Mitte."""
    ton = M("Ton", "#cf9f66", noise=("#b7864f", "#dcb07a"), bump=0.2, scale=0.4, spec=0.2)
    revolve([(0.1, 0), (4.5, 0), (6.4, 3), (7.0, 7), (5.6, 11.5), (4.2, 13), (4.6, 14), (5.0, 14.4), (4.0, 14.6), (3.6, 13.2)], ton, n=32)
    for z in (6.2, 8.4):
        revolve([(7.0 - abs(z - 7) * 0.25, z - 0.35), (7.15 - abs(z - 7) * 0.25, z), (7.0 - abs(z - 7) * 0.25, z + 0.35)], M("Rille", "#a97a45"), n=32)


def toepferscheibe():
    """Langsam gedrehte Töpferscheibe mit Krug darauf; Ursprung = Boden, Mitte."""
    wood = M("Holz", "#8a5a32", noise=("#6e4626", "#9c6a3c"), bump=0.5, scale=0.25)
    dark = M("Holz dunkel", "#5c3a1e", rough=0.7)
    revolve([(8, 0), (7, 2), (4.5, 6), (4, 15), (4.2, 16)], wood, n=24)
    revolve([(0.1, 15.6), (13.5, 15.6), (14, 16.6), (13.5, 17.8), (0.1, 17.8)], dark, n=40)
    ton = M("Ton nass", "#b98652", noise=("#a5733f", "#c99662"), bump=0.15, scale=0.4, spec=0.35)
    revolve([(0.1, 17.8), (5, 17.8), (6.6, 21), (7.2, 26), (5.8, 31), (4.6, 34), (5.0, 35.2), (4.0, 35.4), (3.6, 33.5)], ton, n=32)


def webrahmen():
    """Senkrechter Webrahmen mit Kettfäden und halbfertigem Leinen; Ursprung = Fuß des linken Pfostens."""
    wood = M("Holz", "#8a5a32", noise=("#6e4626", "#9c6a3c"), bump=0.5, scale=0.25)
    dark = M("Holz dunkel", "#5c3a1e", rough=0.7)
    from figuren import linen_mat
    cyl((0, 0, 0), (0, 0, 63), 1.9, 1.7, dark, n=10)
    cyl((40, 0, 0), (40, 0, 63), 1.9, 1.7, dark, n=10)
    cyl((-4, -1, 60), (44, -1, 60), 1.9, 1.9, wood, n=10)
    cyl((-2, -1, 4), (42, -1, 4), 1.9, 1.9, wood, n=10)
    faden = M("Faden", "#e6d8b8", rough=0.8)
    for i in range(9):
        x = 3.5 + i * 4.1
        cyl((x, -0.6, 5), (x, -0.6, 59), 0.35, 0.35, faden, n=5)
    lin = linen_mat()
    verts = [(2, -1.4, 6), (38, -1.4, 6), (38, -1.4, 40), (2, -1.4, 40)]
    ob = mesh("Leinen", verts, [(0, 1, 2, 3)], lin)
    sol = ob.modifiers.new("Dicke", "SOLIDIFY")
    sol.thickness = 0.8
    cyl((1, -2.2, 40.5), (39, -2.2, 40.5), 0.9, 0.9, wood, n=8)       # Schlagholz


def kornsack(voll=True):
    """Leinensack mit Korn; Ursprung = Boden, Mitte."""
    lin = M("Sackleinen", "#dccdab", noise=("#c9b892", "#e6d9bb"), bump=0.4, scale=0.5)
    prof = [(0.1, 0), (9, 0.3), (12.6, 4), (13.2, 9), (12, 15), (9, 19.5), (6.4, 22), (6.8, 24), (7.6, 26), (7.0, 26.3)]
    revolve(prof, lin, n=36).scale = (1, 0.8, 1)
    revolve([(6.7, 21.4), (7.2, 22.2), (6.7, 23)], M("Schnur", "#a67c1c"), n=24).scale = (1, 0.8, 1)
    if voll:
        korn = M("Korn", "#d9aa3c", noise=("#b88c2a", "#efc85c"), bump=1.2, scale=1.4)
        sphere((0, 0, 25.6), 1, korn, sx=6.6, sy=5.2, sz=3.2, sub=3)


def korb():
    """Geflochtener Korb (Trockenzeit); Ursprung = Boden, Mitte."""
    m = flecht_mat()
    revolve([(0.1, 0), (7, 0), (8.3, 6), (9.2, 11.6), (8.6, 12.2), (8.0, 11.4), (7.2, 6), (6.2, 1.4), (0.1, 1.4)], m, n=36).scale = (1, 0.75, 1)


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
    "rind": lambda: rind(False),
    "rind-dunkel": lambda: rind(True),
    "schaduf-gestell": schaduf_gestell,
    "schaduf-balken": schaduf_balken,
    "eimer": eimer,
    "trog": trog,
    "grenzstein": grenzstein,
    "grenzstein-liegt": lambda: grenzstein(True),
    "topf": topf,
    "toepferscheibe": toepferscheibe,
    "webrahmen": webrahmen,
    "kornsack": kornsack,
    "kornsack-leer": lambda: kornsack(False),
    "korb": korb,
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
