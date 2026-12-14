"""Stilprobe C für Version 0.8: Niltal als Papiertheater (Jahr 1, Höchststand in Achet).

Ausgeschnittene Papierebenen hintereinander, echte Schatten dazwischen. Vorn der Schnitt durchs Gelände,
dahinter das Wasser als eigene Papierlage, Figuren als ganze Scherenschnitte aus mehreren Lagen.
Aufruf: python stil_papier.py  → _roh/stil-papier.png (1600 × 686)
"""
import math
import os
import sys

import bpy
from mathutils import Vector

HERE = os.path.dirname(__file__)
sys.path.insert(0, os.path.join(HERE, "..", "nil-blender"))
from common import reset, world_color, sun, hex_rgb, render, rng  # noqa

OUT = os.path.join(HERE, "_roh")
LEVEL = 4.0
R = rng(7)
_mats = {}


def paper(col):
    if col in _mats:
        return _mats[col]
    m = bpy.data.materials.new("Papier " + col)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hex_rgb(col), 1)
    b.inputs["Roughness"].default_value = 0.92
    b.inputs["Specular IOR Level"].default_value = 0.15
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 60
    nz.inputs["Detail"].default_value = 8
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.12
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    _mats[col] = m
    return m


def rough_edge(pts, amp=0.012, step=0.08):
    """Kanten leicht unregelmäßig wie von Hand geschnitten."""
    out = []
    for (x0, z0), (x1, z1) in zip(pts, pts[1:] + pts[:1]):
        L = math.hypot(x1 - x0, z1 - z0)
        n = max(1, int(L / step))
        for i in range(n):
            t = i / n
            out.append((x0 + (x1 - x0) * t + R.uniform(-amp, amp), z0 + (z1 - z0) * t + R.uniform(-amp, amp)))
    return out


def shape(pts, y, col, thick=0.04, edge=True, name="Papier"):
    """Ausgeschnittenes Papier: 2D-Umriss (x, z) in Tiefe y."""
    if edge:
        pts = rough_edge(pts)
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = thick / 2
    sp = cu.splines.new("POLY")
    sp.points.add(len(pts) - 1)
    for p, (x, z) in zip(sp.points, pts):
        p.co = (x, z, 0, 1)
    sp.use_cyclic_u = True
    ob = bpy.data.objects.new(name, cu)
    ob.rotation_euler = (math.pi / 2, 0, 0)
    ob.location = (0, y, 0)
    bpy.context.scene.collection.objects.link(ob)
    cu.materials.append(paper(col))
    return ob


def circle(cx, cz, r, n=28):
    return [(cx + math.cos(2 * math.pi * i / n) * r, cz + math.sin(2 * math.pi * i / n) * r) for i in range(n)]


def ellipse(cx, cz, rx, rz, n=28, a0=0, a1=2 * math.pi):
    return [(cx + math.cos(a0 + (a1 - a0) * i / n) * rx, cz + math.sin(a0 + (a1 - a0) * i / n) * rz) for i in range(n + 1)]


# ---------- Gelände ----------
PROF = [(-0.5, 1.4), (2.1, 1.4), (2.6, 2.4), (5.7, 2.4), (6.1, 3.0), (9.2, 3.0), (9.6, 3.6), (12.3, 3.6), (12.9, 4.4), (16.5, 4.4)]


def ground_z(x):
    for (x0, z0), (x1, z1) in zip(PROF, PROF[1:]):
        if x0 <= x <= x1:
            return z0 + (z1 - z0) * (x - x0) / (x1 - x0)
    return PROF[-1][1]


def gelaende():
    shape(PROF + [(16.5, -0.5), (-0.5, -0.5)], 0.0, "#c99863", name="Boden")
    # Erdschichten als einzelne Lagen davor
    shape([(2.3, 1.7), (5, 1.85), (8, 1.65), (12, 1.95), (16.5, 1.8), (16.5, -0.5), (2.3, -0.5)], -0.03, "#b5844f", name="Schicht unten")
    shape([(-0.5, 0.95), (5, 1.1), (10, 0.9), (16.5, 1.05), (16.5, -0.5), (-0.5, -0.5)], -0.06, "#94653b", name="Fels")
    # Kemet unter den Feldern (schwarzer Schlamm)
    for x0, x1, z in ((2.6, 5.7, 2.4), (6.1, 9.2, 3.0), (9.6, 12.3, 3.6)):
        shape([(x0 + 0.02, z + 0.01), (x1 - 0.02, z + 0.01), (x1 - 0.06, z - 0.32), (x0 + 0.06, z - 0.3)], -0.02, "#2e231a", name="Kemet")
    # Hof: Sand obenauf
    shape([(12.9, 4.42), (16.5, 4.42), (16.5, 4.1), (13.1, 4.12)], -0.02, "#e6cd98", name="Sand")
    # Flussbett dunkler
    shape([(-0.5, 1.42), (2.1, 1.42), (2.4, 1.0), (-0.5, 1.0)], -0.02, "#6e4a30", name="Flussbett")


def wasser():
    """Flut: eine Lage hinter dem Geländeschnitt, oben eine helle Wellenkante."""
    xr = 12.3 + (LEVEL - 3.6) / 0.8 * 0.6
    top = []
    x = -0.5
    while x < xr:
        top.append((x, LEVEL + 0.03 * math.sin(x * 5.0)))
        x += 0.1
    body = top + [(xr, LEVEL), (xr, 1.0), (-0.5, 1.0)]
    shape(body, 0.05, "#8e9b6b", edge=False, name="Flut")
    # Wellenkante und zwei Wellenbänder
    band = top + [(xr, LEVEL - 0.08)] + [(p[0], p[1] - 0.1) for p in reversed(top)]
    shape(band, 0.04, "#b9c08f", edge=False, name="Welle")
    for k, dz in enumerate((0.55, 1.15)):
        pts = []
        x = -0.4
        lim = xr - 0.4 - k * 0.8
        while x < lim:
            pts.append((x, LEVEL - dz + 0.04 * math.sin(x * 4 + k)))
            x += 0.1
        shape(pts + [(p[0], p[1] - 0.05) for p in reversed(pts)], 0.045, "#a1ab7a", edge=False, name="Wellenband")


def hintergrund():
    shape([(-1, -1), (17, -1), (17, 10), (-1, 10)], 3.0, "#f4e4c1", edge=False, name="Himmel")
    shape(circle(11.2, 7.6, 0.75), 2.8, "#e6a23c", name="Sonne")
    shape(circle(11.2, 7.6, 0.95), 2.85, "#f0c879", name="Sonnenhof")
    # Wüstenklippen hinten
    shape([(8.5, 4.0), (9.5, 5.4), (11.0, 5.5), (11.8, 6.1), (14.0, 6.2), (14.8, 6.8), (17, 6.8), (17, 3.8)], 2.0, "#e7c98f", name="Klippe fern")
    shape([(10.5, 4.0), (11.4, 5.0), (12.8, 5.1), (13.4, 5.6), (17, 5.6), (17, 3.8)], 1.6, "#ddb779", name="Klippe")
    shape([(-1, 4.0), (-1, 5.2), (0.8, 5.0), (2.2, 5.4), (3.6, 4.9), (4.8, 4.6), (5.5, 4.0)], 1.8, "#e7c98f", name="Klippe links")
    # grüner Talstreifen und ferne Palmen
    shape([(-1, 3.9), (17, 3.9), (17, 4.35), (11, 4.45), (5, 4.32), (-1, 4.4)], 1.2, "#a9b97e", name="Tal")
    for i in range(16):
        x = 0.3 + i * 0.78 + R.uniform(-0.15, 0.15)
        palme(x, 4.32, 0.55 + R.uniform(-0.08, 0.1), 0.9 + R.uniform(0, 0.1), "#8fae6e", "#a7876a", small=True)


def palme(x, z, h, y, leaf="#4f8a3a", trunk="#8a6440", small=False):
    lean = 0.08 * h
    shape([(x - 0.05 * h, z), (x + 0.05 * h, z), (x + lean + 0.03 * h, z + h), (x + lean - 0.03 * h, z + h)], y + 0.01, trunk, name="Stamm")
    top = (x + lean, z + h)
    n = 7 if small else 9
    for k in range(n):
        a = math.pi * (0.05 + 0.9 * k / (n - 1))
        L = h * (0.55 if small else 0.62) * (0.8 + 0.2 * math.sin(k * 2.1))
        tip = (top[0] + math.cos(a) * L, top[1] + math.sin(a) * L * 0.45 - L * 0.35 * abs(math.cos(a)))
        mid = ((top[0] + tip[0]) / 2, (top[1] + tip[1]) / 2 + 0.12 * L)
        w = 0.09 * L
        shape([top, (mid[0] - w * math.sin(a), mid[1] + w), tip, (mid[0] + w * math.sin(a), mid[1] - w)], y - 0.002 * k, leaf, edge=not small, name="Wedel")


# ---------- Figuren (Scherenschnitt aus mehreren Lagen) ----------
SKIN = ["#a3653a", "#8a5130", "#b5784a", "#74462a"]


def figur(x, z, y, n=0, k=1.0, left=True, arm="haengt", sash="#b8432a"):
    """Ganze Figur, Höhe 1.0·k, schaut nach links (zum Fluss) oder rechts."""
    sk = SKIN[n % 4]
    d = -1 if left else 1
    P = lambda pts: [(x + d * px * k, z + pz * k) for px, pz in pts]
    shape(P([(-0.075, 0), (-0.025, 0), (-0.03, 0.4), (-0.08, 0.4)]), y + 0.012, sk, name="Bein")
    shape(P([(0.02, 0), (0.07, 0), (0.075, 0.4), (0.025, 0.4)]), y + 0.006, sk, name="Bein")
    shape(P([(-0.095, -0.005), (0.11, -0.005), (0.11, 0.035), (-0.06, 0.035)]), y + 0.004, "#3b2718", name="Fuß")
    shape(P([(-0.14, 0.33), (0.15, 0.33), (0.1, 0.62), (-0.1, 0.62)]), y, "#f6efdc", name="Schurz")
    shape(P([(-0.1, 0.58), (0.1, 0.58), (0.12, 0.85), (-0.11, 0.85)]), y - 0.002, sk, name="Rumpf")
    shape(P([(-0.11, 0.58), (0.11, 0.58), (0.11, 0.63), (-0.11, 0.63)]), y - 0.004, sash, name="Schärpe")
    shape(P(ellipse(0.005, 0.85, 0.125, 0.07, 16, math.pi, 2 * math.pi)), y - 0.004, "#2f8a7d", name="Kragen")
    shape(P([(-0.03, 0.84), (0.04, 0.84), (0.04, 0.92), (-0.03, 0.92)]), y - 0.001, sk, name="Hals")
    shape(P(circle(0.02, 0.99, 0.1, 22) + [])[:22], y - 0.003, sk, name="Kopf")
    shape(P([(0.11, 0.99), (0.15, 0.95), (0.11, 0.94)]), y - 0.003, sk, name="Nase")
    shape(P([(-0.1, 0.9), (-0.11, 1.03), (-0.06, 1.1), (0.04, 1.11), (0.11, 1.06), (0.11, 1.02), (0.02, 1.02), (0.0, 0.9)]), y - 0.005, "#1c1410", name="Perücke")
    shape(P(ellipse(0.075, 0.995, 0.028, 0.014, 12)), y - 0.007, "#f6efdc", edge=False, name="Auge")
    shape(P(circle(0.085, 0.995, 0.009, 10)), y - 0.009, "#1c1410", edge=False, name="Pupille")
    # Arme
    shape(P([(-0.04, 0.82), (-0.0, 0.83), (-0.06, 0.5), (-0.1, 0.5)]), y + 0.01, sk, name="Arm hinten")
    if arm == "zeigt":
        shape(P([(0.02, 0.84), (0.06, 0.8), (0.34, 0.95), (0.33, 1.0)]), y - 0.011, sk, name="Arm vorn")
    elif arm == "stake":
        shape(P([(0.02, 0.84), (0.06, 0.8), (0.22, 0.7), (0.2, 0.66)]), y - 0.011, sk, name="Arm vorn")
    else:
        shape(P([(0.03, 0.83), (0.07, 0.82), (0.08, 0.5), (0.04, 0.5)]), y - 0.011, sk, name="Arm vorn")


def hof():
    gz = 4.4
    palme(15.6, gz, 2.2, 0.35)
    palme(13.1, gz, 1.7, 0.4)
    # Haus mit Sonnendach
    shape([(13.9, gz), (15.4, gz), (15.4, gz + 1.0), (13.9, gz + 1.0)], 0.2, "#d9a866", name="Haus")
    shape([(13.8, gz + 0.98), (15.5, gz + 0.98), (15.5, gz + 1.08), (13.8, gz + 1.08)], 0.19, "#b9844e", name="Dachkante")
    shape([(14.75, gz), (15.05, gz), (15.05, gz + 0.5), (14.9, gz + 0.58), (14.75, gz + 0.5)], 0.19, "#3b2718", name="Tür")
    shape([(14.1, gz + 0.6), (14.45, gz + 0.6), (14.45, gz + 0.75), (14.1, gz + 0.75)], 0.19, "#3b2718", name="Fenster")
    for px in (14.0, 14.7):
        shape([(px, gz + 1.08), (px + 0.05, gz + 1.08), (px + 0.05, gz + 1.45), (px, gz + 1.45)], 0.21, "#6e4626", name="Pfosten")
    shape([(13.9, gz + 1.42), (14.85, gz + 1.42), (14.8, gz + 1.52), (13.95, gz + 1.54)], 0.2, "#7f9a45", name="Wedeldach")
    # Kuppelspeicher
    for cx, s in ((16.0, 1.0), (13.55, 0.8)):
        shape([(cx - 0.32 * s, gz)] + ellipse(cx, gz + 0.45 * s, 0.32 * s, 0.55 * s, 18, math.pi, 0)[::-1][:-1] + [(cx + 0.32 * s, gz)], 0.25, "#e3bd83", name="Speicher")
        shape([(cx - 0.08 * s, gz + 0.55 * s), (cx + 0.08 * s, gz + 0.55 * s), (cx + 0.08 * s, gz + 0.7 * s), (cx - 0.08 * s, gz + 0.7 * s)], 0.24, "#3b2718", name="Luke")
    # Familie (schaut zum Wasser)
    figur(13.0, gz, 0.1, n=0, arm="zeigt")
    figur(13.45, gz, 0.11, n=1, sash="#2c6c98")
    figur(13.85, gz, 0.12, n=2, k=0.75, sash="#86509a")
    figur(14.2, gz, 0.13, n=3, k=0.75, sash="#c78a1e")


def nilmesser():
    x = 1.0
    shape([(x - 0.22, 1.2), (x + 0.22, 1.2), (x + 0.22, 5.2), (x - 0.22, 5.2)], 0.07, "#e8dfca", name="Nilmesser")
    shape([(x - 0.3, 5.15), (x + 0.3, 5.15), (x + 0.3, 5.32), (x - 0.3, 5.32)], 0.065, "#d6c9ac", name="Kapitell")
    for i in range(1, 32):
        zz = 1.2 + i * 0.125
        w = 0.14 if i % 4 == 0 else 0.07
        shape([(x - 0.22, zz - 0.012), (x - 0.22 + w, zz - 0.012), (x - 0.22 + w, zz + 0.012), (x - 0.22, zz + 0.012)], 0.066, "#8f8470", edge=False, name="Kerbe")
    for zz, col in ((3.6, "#c0573a"), (4.0, "#4f8a3a"), (4.4, "#c0573a")):
        shape([(x - 0.25, zz - 0.045), (x + 0.25, zz - 0.045), (x + 0.25, zz + 0.045), (x - 0.25, zz + 0.045)], 0.064, col, name="Marke")


def boot():
    x, z = 7.2, LEVEL - 0.06
    pts = [(x - 0.95, z + 0.28)] + [(x - 0.8 + 1.6 * t, z - 0.12 * math.sin(math.pi * t)) for t in [i / 12 for i in range(13)]] + [(x + 0.95, z + 0.28), (x + 0.75, z + 0.08), (x - 0.75, z + 0.08)]
    shape(pts, 0.03, "#d8b25e", name="Boot")
    for i in range(7):
        bx = x - 0.6 + i * 0.2
        shape([(bx, z + 0.06), (bx + 0.02, z + 0.06), (bx + 0.02, z - 0.06), (bx, z - 0.06)], 0.028, "#a6802e", edge=False, name="Bund")
    shape([(x - 0.45, z + 0.05), (x - 0.42, z + 0.05), (x - 0.82, z + 1.4), (x - 0.85, z + 1.4)], 0.036, "#6e4626", name="Stake")
    figur(x + 0.05, z + 0.08, 0.034, n=1, left=True, arm="stake", sash="#2c6c98")


def ibisse():
    for (x, z, s) in ((5.0, 7.4, 1), (5.5, 7.65, 0.9), (6.0, 7.35, 0.95)):
        shape([(x, z), (x + 0.25 * s, z + 0.12 * s), (x + 0.5 * s, z), (x + 0.3 * s, z + 0.04 * s), (x + 0.25 * s, z - 0.03 * s), (x + 0.2 * s, z + 0.04 * s)], 2.2, "#3b2718", name="Ibis")


def build():
    reset(samples=96)
    world_color((0.95, 0.9, 0.8), 0.42)
    s = sun(strength=2.3, angle=2)
    s.rotation_euler = Vector((0.5, 1.0, -0.6)).normalized().to_track_quat("-Z", "Y").to_euler()
    hintergrund()
    gelaende()
    wasser()
    nilmesser()
    hof()
    boot()
    ibisse()
    cam = bpy.data.cameras.new("Kamera")
    cam.type = "ORTHO"
    cam.ortho_scale = 16.4
    co = bpy.data.objects.new("Kamera", cam)
    bpy.context.scene.collection.objects.link(co)
    co.location = (8.0, -40, 4.55)
    co.rotation_euler = (math.pi / 2, 0, 0)
    sc = bpy.context.scene
    sc.camera = co
    sc.render.film_transparent = False
    sc.render.resolution_x, sc.render.resolution_y = 1600, 686
    render(os.path.join(OUT, "stil-papier.png"))


if __name__ == "__main__":
    build()
