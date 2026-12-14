"""Stilprobe A für Version 0.8: Niltal als Miniatur-Diorama (Jahr 1, Höchststand in Achet).

Ein Block Niltal auf neutralem Grund, schräg von vorn oben, mit Tiefenschärfe wie bei einer Modellbahn.
Vorn sieht man den Schnitt durch die Erdschichten, oben die Landschaft. Figuren sind ganze Spielfiguren.
Aufruf: python stil_diorama.py  → _roh/stil-diorama.png
"""
import math
import os
import sys

import bpy
import bmesh  # noqa: F401
from mathutils import Vector

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "nil-blender"))
from common import reset, world_color, sun, mesh, material, hex_rgb, render, rng  # noqa
import requisiten as R
from gelaende import strata_material

OUT = os.path.join(HERE, "_roh")

X0, X1 = 0.0, 16.0          # links Nil … rechts Wüste
Y0, Y1 = 0.0, 7.0           # vorn … hinten
BOTTOM = -0.9
LEVEL = 1.78                # Flut-Höchststand (deckt alle drei Felder)


def smooth(a, b, x):
    t = min(1, max(0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def height(x, y):
    """Querschnitt: Flussbett, Uferböschung, drei Feldterrassen, Hofplateau, Wüstenrand hinten rechts."""
    h = 0.15
    h += 0.65 * smooth(2.0, 2.7, x)          # Uferböschung → Feld 1 (0.8)
    h += 0.40 * smooth(5.7, 6.0, x)          # Stufe → Feld 2 (1.2)
    h += 0.40 * smooth(9.1, 9.4, x)          # Stufe → Feld 3 (1.6)
    h += 0.65 * smooth(12.2, 12.9, x)        # Hang → Hofplateau (2.25)
    h += 0.9 * smooth(14.6, 16.5, x) * smooth(3.5, 7.0, y)   # Wüste steigt hinten rechts an
    # leichte Wellen, Ränder der Felder bleiben eben
    on_field = any(a + 0.2 < x < b - 0.2 for a, b in ((2.8, 5.6), (6.1, 9.0), (9.5, 12.1)))
    amp = 0.012 if on_field else 0.04
    h += amp * (math.sin(x * 2.3 + y * 1.7) + math.sin(x * 5.1 - y * 3.3))
    # kleine Erdwälle zwischen den Feldern (quer in die Tiefe)
    for wx in (5.75, 9.15):
        h += 0.10 * math.exp(-((x - wx) / 0.12) ** 2)
    return h


def region(x):
    if x < 2.4:
        return "ufer"
    if x < 12.2:
        return "feld"
    return "sand"


def terrain():
    nx, ny = 200, 70
    mats = {
        "ufer": material("Uferschlamm", "#5a4a36", rough=0.6, noise=("#4a3c2c", "#6b5940"), bump=0.3, scale=3),
        "feld": material("Kemet", "#3a2c20", rough=0.8, noise=("#2e231a", "#4b3a2a"), bump=0.5, scale=4),
        "sand": material("Sand", "#e2c48e", rough=0.95, noise=("#d4b47c", "#ecd2a2"), bump=0.4, scale=2.5),
    }
    order = ["ufer", "feld", "sand"]
    verts, faces, fm = [], [], []
    for j in range(ny + 1):
        for i in range(nx + 1):
            x = X0 + (X1 - X0) * i / nx
            y = Y0 + (Y1 - Y0) * j / ny
            verts.append((x, y, height(x, y)))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
            fm.append(order.index(region(X0 + (X1 - X0) * (i + 0.5) / nx)))
    ob = mesh("Oberfläche", verts, faces, smooth=True)
    for k in order:
        ob.data.materials.append(mats[k])
    for p, m in zip(ob.data.polygons, fm):
        p.material_index = m
    # Schnittflächen: vorn mit Erdschichten, Seiten und hinten schlicht
    strata = strata_material("Schichten", ["#b98d5c", "#c99c69", "#a97f54", "#d2ad78", "#b08356"], scale=0.7, distort=5)
    side = material("Seite", "#8f6a45", rough=0.95, noise=("#7d5c3d", "#a07a52"), scale=1.5)

    def wall(points, mat, name):
        vs, fs = [], []
        for k, (x, y) in enumerate(points):
            vs += [(x, y, BOTTOM), (x, y, height(x, y))]
            if k:
                b = 2 * (k - 1)
                fs.append((b, b + 2, b + 3, b + 1))
        return mesh(name, vs, fs, mat)
    wall([(X0 + (X1 - X0) * i / 400, Y0) for i in range(401)], strata, "Vorn")
    kem = material("Kemet-Schicht", "#2a1f17", rough=0.9, noise=("#1f1711", "#3a2c20"), bump=0.3, scale=6)
    vs, fs = [], []
    xs = [2.2 + (12.4 - 2.2) * i / 300 for i in range(301)]
    for k, x in enumerate(xs):
        hh = height(x, Y0)
        th = 0.22 * smooth(2.2, 2.7, x) * (1 - smooth(12.0, 12.4, x))
        vs += [(x, Y0 - 0.004, hh - th), (x, Y0 - 0.004, hh + 0.002)]
        if k:
            b = 2 * (k - 1)
            fs.append((b, b + 2, b + 3, b + 1))
    mesh("Kemet vorn", vs, fs, kem)
    wall([(X0, Y0 + (Y1 - Y0) * i / 100) for i in range(101)][::-1], side, "Links")
    wall([(X1, Y0 + (Y1 - Y0) * i / 100) for i in range(101)], side, "Rechts")
    wall([(X0 + (X1 - X0) * i / 400, Y1) for i in range(401)][::-1], side, "Hinten")
    mesh("Boden", [(X0, Y0, BOTTOM), (X1, Y0, BOTTOM), (X1, Y1, BOTTOM), (X0, Y1, BOTTOM)], [(3, 2, 1, 0)], side)


def water(level, flood=True):
    m = bpy.data.materials.new("Flut")
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hex_rgb("#b3a66a" if flood else "#2f7fa6"), 1)
    b.inputs["Roughness"].default_value = 0.08
    b.inputs["Transmission Weight"].default_value = 0.6
    b.inputs["IOR"].default_value = 1.33
    # sanfte Wellen
    nt = m.node_tree
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexNoise")
    wv.inputs["Scale"].default_value = 3.0
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.08
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    # Wasserkörper: links bis zum Rand, rechts bis kurz hinter das letzte Feld; vorn 2 mm hinter dem Schnitt
    xr = 12.6
    v = [(X0 + 0.01, Y0 + 0.01, 0.0), (xr, Y0 + 0.01, 0.0), (xr, Y1 - 0.01, 0.0), (X0 + 0.01, Y1 - 0.01, 0.0)]
    v += [(x, y, level) for x, y, _ in v]
    f = [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7), (0, 3, 2, 1)]
    mesh("Wasser", v, f, m)


def place(fn, loc, s, rot=0.0):
    """Baustein aus requisiten.py (in px gebaut) verkleinern und aufstellen."""
    before = set(bpy.data.objects)
    fn()
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:
        o.location = Vector(o.location) * s
        o.scale = Vector(o.scale) * s
        # um die Hochachse drehen
        if rot:
            c, sn = math.cos(rot), math.sin(rot)
            x, y = o.location.x, o.location.y
            o.location.x, o.location.y = x * c - y * sn, x * sn + y * c
            o.rotation_euler.z += rot
        o.location += Vector(loc)
    return new


def figur(loc, robe="#f4ecd9", skin="#a3653a", sash="#b8432a", arm=0.0, kind=False, face=0.0):
    """Ganze Spielfigur (wie Holzfigur): Gewand-Kegel, Kopf mit Perücke, Arme aus einem Stück."""
    s = 1.45 * (0.72 if kind else 1.0)
    x, y, z = loc
    M = R.M
    linen = M("Leinen", robe, rough=0.8, noise=("#e6d9bd", "#fbf5e6"), bump=0.1, scale=0.5)
    sk = M("Haut", skin, rough=0.5)
    hair = M("Haar", "#1c1410", rough=0.45)
    band = M("Schärpe", sash, rough=0.6)
    h = 0.62 * s
    ob = R.revolve([(0.16 * s, 0), (0.15 * s, 0.05 * s), (0.11 * s, h * 0.55), (0.10 * s, h * 0.8), (0.06 * s, h * 0.86)], linen, n=24)
    ob.location = (x, y, z)
    R.revolve([(0.112 * s, h * 0.5), (0.116 * s, h * 0.54), (0.112 * s, h * 0.58)], band, n=24).location = (x, y, z)
    R.cyl((x, y, z + h * 0.84), (x, y, z + h * 0.95), 0.035 * s, 0.035 * s, sk, n=10)
    R.sphere((x, y, z + h * 1.06), 0.1 * s, sk, sub=3)
    R.sphere((x - 0.02 * s * math.cos(face), y - 0.02 * s * math.sin(face), z + h * 1.09), 0.106 * s, hair, sx=1.0, sy=1.0, sz=0.85, sub=3)
    # Arme: Schulter → Hand
    for side in (-1, 1):
        sh = Vector((x + side * 0.095 * s * math.sin(face), y - side * 0.095 * s * math.cos(face), z + h * 0.8))
        if side == 1 and arm:
            hand = sh + Vector((math.cos(face) * 0.22 * s, math.sin(face) * 0.22 * s, 0.12 * s * arm))
        else:
            hand = sh + Vector((0.02 * s * math.cos(face), 0.02 * s * math.sin(face), -0.24 * s))
        R.cyl(tuple(sh), tuple(hand), 0.032 * s, 0.028 * s, sk, n=10)
        R.sphere(tuple(hand), 0.036 * s, sk, sub=2)


def haus(x, y, z, w=1.3, d=1.0, hgt=0.75):
    br = R.brick_mat()
    # px-Maßstab der Ziegeltextur passt nicht; eigene Lehmfarbe mit Ziegeln in passender Größe
    mud = material("Lehmputz", "#d6ae78", rough=0.95, noise=("#c79c66", "#e2bd88"), bump=0.4, scale=3)
    b = R.box(x, x + w, y, y + d, z - 0.2, z + hgt, mud, bevel=0.03)
    R.box(x - 0.05, x + w + 0.05, y - 0.05, y + d + 0.05, z + hgt, z + hgt + 0.07, material("Dachkante", "#c49864", rough=0.9), bevel=0.02)
    R.box(x + 0.5, x + 0.8, y - 0.01, y + 0.02, z, z + 0.48, material("Tür", "#5c3a1e", rough=0.8))
    for k in range(3):
        R.box(x + 0.15 + k * 0.08, x + 0.2 + k * 0.08, y - 0.01, y + 0.02, z + 0.42, z + 0.58, material("Fenster", "#3b2718"))
    # Sonnendach aus Palmwedeln auf Pfosten
    wood = material("Holz", "#8a5a32", rough=0.8)
    for px, py in ((0.1, 0.15), (0.6, 0.15), (0.1, 0.75), (0.6, 0.75)):
        R.cyl((x + px, y + py, z + hgt + 0.07), (x + px, y + py, z + hgt + 0.42), 0.025, 0.025, wood, n=6)
    R.box(x + 0.0, x + 0.75, y + 0.05, y + 0.85, z + hgt + 0.42, z + hgt + 0.47, material("Wedeldach", "#7f9a45", rough=0.8, noise=("#6b8a3a", "#a1b05a"), bump=0.6, scale=12))


def speicher(x, y, z, r=0.32, n=3):
    mud = material("Speicherlehm", "#d8b27c", rough=0.95, noise=("#c79c66", "#e6c290"), bump=0.4, scale=3)
    for k in range(n):
        cx = x + k * (2 * r + 0.06)
        R.revolve([(r, 0), (r * 1.02, r * 0.8), (r * 0.85, r * 1.6), (r * 0.4, r * 2.05), (0.01, r * 2.15)], mud, n=32).location = (cx, y, z - 0.05)
        R.box(cx - 0.1, cx + 0.1, y - r * 0.9, y - r * 0.8, z + r * 0.8, z + r * 1.1, material("Luke", "#5c3a1e"))
    R.box(x - r - 0.1, x + (n - 1) * (2 * r + 0.06) + r + 0.1, y - r - 0.12, y - r - 0.06, z - 0.1, z + 0.22, mud, bevel=0.02)


def nilmesser(x, y, z0, top):
    stone = material("Kalkstein", "#cbbfa6", rough=0.9, noise=("#b9ac92", "#ddd2bb"), bump=0.5, scale=4)
    R.box(x - 0.2, x + 0.2, y - 0.2, y + 0.2, z0, top, stone, bevel=0.02)
    R.box(x - 0.27, x + 0.27, y - 0.27, y + 0.27, top, top + 0.08, stone, bevel=0.02)
    marks = {"zu wenig": (1.42, "#c0573a"), "gut": (1.78, "#4f8a3a"), "zu viel": (2.14, "#c0573a")}
    for k, (zz, col) in marks.items():
        R.box(x - 0.21, x + 0.21, y - 0.215, y - 0.19, zz - 0.035, zz + 0.035, material("Marke " + k, col, rough=0.5))
    for zz in [z0 + 0.12 * i for i in range(1, int((top - z0) / 0.12))]:
        R.box(x - 0.21, x - 0.1, y - 0.21, y - 0.195, zz - 0.008, zz + 0.008, material("Kerbe", "#7d7262"))


def boot(x, y, z):
    reed = material("Schilfboot", "#c9b06a", rough=0.8, noise=("#9c8443", "#d8c27a"), bump=0.5, scale=10)
    pts = []
    n = 16
    for i in range(n + 1):
        t = i / n
        pts.append((x - 0.6 + 1.2 * t, y, z + 0.04 + 0.12 * (2 * t - 1) ** 4))
    for i in range(n):
        t = (i + 0.5) / n
        r = 0.1 * math.sin(math.pi * t) + 0.02
        R.cyl(pts[i], pts[i + 1], r, r, reed, n=10)
    figur((x + 0.15, y, z + 0.05), sash="#2c6c98", skin="#8a5130", arm=0.8, face=math.pi * 0.9)
    R.cyl((x - 0.25, y + 0.05, z + 0.1), (x - 0.65, y + 0.1, z + 1.0), 0.015, 0.015, material("Stake", "#8a5a32"), n=6)


def build():
    reset(samples=96)
    world_color((0.86, 0.80, 0.70), 0.9)
    s = sun(strength=3.2, angle=4)
    s.rotation_euler = Vector((0.55, 0.85, -0.75)).normalized().to_track_quat("-Z", "Y").to_euler()
    terrain()
    water(LEVEL)
    # Tisch / Grund, auf dem das Diorama steht
    mesh("Tisch", [(-30, -30, BOTTOM - 0.01), (46, -30, BOTTOM - 0.01), (46, 40, BOTTOM - 0.01), (-30, 40, BOTTOM - 0.01)], [(0, 1, 2, 3)],
         material("Tisch", "#efe3c8", rough=0.9))
    nilmesser(1.5, 0.6, 0.1, 2.5)
    # Hof auf dem Plateau
    haus(13.3, 2.6, 2.25)
    speicher(13.6, 4.6, 2.25)
    # Familie schaut aufs Wasser
    figur((12.9, 1.7, 2.22), sash="#b8432a", arm=0.9, face=math.pi)
    figur((13.45, 1.35, 2.24), sash="#5c8a2a", skin="#8a5130", face=math.pi * 0.95)
    figur((14.0, 1.7, 2.25), sash="#86509a", skin="#b5784a", kind=True, face=math.pi * 1.05)
    figur((14.45, 1.3, 2.26), sash="#c78a1e", skin="#74462a", kind=True, face=math.pi)
    boot(6.8, 3.2, LEVEL)
    # Palmen: am Hof und am Ufer (ragen aus dem Wasser)
    for (px, py, pz, k, sd) in ((15.2, 2.0, 2.3, 0.022, 1), (12.7, 5.6, 2.3, 0.025, 2), (15.6, 5.2, 2.6, 0.02, 3),
                                (3.0, 6.0, 0.8, 0.022, 4), (8.0, 6.4, 1.2, 0.02, 5), (10.8, 6.2, 1.6, 0.024, 6)):
        place(lambda sd=sd: R.palme(sd % 2 == 1, sd), (px, py, pz), k, rot=sd * 0.8)
    for (px, py) in ((0.6, 2.0), (0.9, 4.2), (0.4, 5.8)):
        place(lambda: R.papyrus(int(px * 10)), (px, py, 0.15), 0.02)
    # Kamera: schräg von vorn oben, Tiefenschärfe
    cam = bpy.data.cameras.new("Kamera")
    cam.lens = 35
    cam.dof.use_dof = True
    cam.dof.aperture_fstop = 0.6
    co = bpy.data.objects.new("Kamera", cam)
    bpy.context.scene.collection.objects.link(co)
    co.location = (8.0, -16.0, 11.0)
    target = Vector((8.0, 3.0, 1.0))
    co.rotation_euler = (target - co.location).to_track_quat("-Z", "Y").to_euler()
    cam.dof.focus_distance = (target - co.location).length
    sc = bpy.context.scene
    sc.camera = co
    sc.render.film_transparent = False
    sc.render.resolution_x, sc.render.resolution_y = 1600, 686
    render(os.path.join(OUT, "stil-diorama.png"))


if __name__ == "__main__":
    build()
