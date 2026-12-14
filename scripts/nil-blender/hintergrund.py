"""Ferne Landschaft hinter der Geländescheibe, je Jahreszeit eine Fassung (land-dawn/achet/peret/schemu.png).

Perspektivische Kamera in Augenhöhe, Blick das Niltal entlang: links der Nil, der in die Ferne läuft,
Felder und Palmenhaine, rechts und links die Kalksteinklippen am Rand der Wüste. Der Himmel bleibt
durchsichtig (zeichnet das Spiel als Verlauf), die Ferne verblasst im Dunst.
Aufruf: python hintergrund.py [dawn achet peret schemu]
"""
import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import *  # noqa

SEASON = {
    # Dunst, Felder (2 Töne), Ufergrün, Sonne (Richtung, Stärke, Farbe), Welt
    "dawn":   dict(haze="#4d4457", fields=("#4a3e3a", "#574838"), green="#3c4636", sun=((-0.9, 0.3, -0.12), 1.2, (1.0, 0.55, 0.45)), world=((0.10, 0.10, 0.20), 0.9), cliff="#6b5a60", water="#3c4a6a"),
    "achet":  dict(haze="#e7e0c4", fields=("#9a7b52", "#8c6d45"), green="#6f8a4a", sun=((0.3, 0.6, -0.75), 3.0, (1.0, 0.93, 0.8)), world=((0.75, 0.75, 0.68), 0.7), cliff="#e0bf8f", water="#6f8e86"),
    "peret":  dict(haze="#d6e4e4", fields=("#6f9c3e", "#8cb352"), green="#4f8a34", sun=((-0.4, 0.6, -0.7), 3.2, (1.0, 0.97, 0.9)), world=((0.6, 0.7, 0.8), 0.7), cliff="#e5c595", water="#3f86a8"),
    "schemu": dict(haze="#f1e2bd", fields=("#cfae62", "#b99550"), green="#879044", sun=((0.2, 0.5, -0.85), 3.6, (1.0, 0.92, 0.75)), world=((0.8, 0.75, 0.62), 0.7), cliff="#ecca93", water="#4f8aa0"),
}


def hazy(name, color, haze, k=420.0, rough=0.9, spec=0.1, tex=None):
    """Material, das mit der Entfernung zur Kamera in die Dunstfarbe übergeht."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    out = nt.nodes["Material Output"]
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*hex_rgb(color), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = spec
    if tex:
        tex(nt, b)
    cam = nt.nodes.new("ShaderNodeCameraData")
    mth = nt.nodes.new("ShaderNodeMath")
    mth.operation = "DIVIDE"
    mth.inputs[1].default_value = k
    nt.links.new(cam.outputs["View Distance"], mth.inputs[0])
    ex = nt.nodes.new("ShaderNodeMath")
    ex.operation = "EXPONENT"
    neg = nt.nodes.new("ShaderNodeMath")
    neg.operation = "MULTIPLY"
    neg.inputs[1].default_value = -1
    nt.links.new(mth.outputs[0], neg.inputs[0])
    nt.links.new(neg.outputs[0], ex.inputs[0])
    inv = nt.nodes.new("ShaderNodeMath")
    inv.operation = "SUBTRACT"
    inv.inputs[0].default_value = 1
    nt.links.new(ex.outputs[0], inv.inputs[1])
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*hex_rgb(haze), 1)
    em.inputs["Strength"].default_value = 1.0
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(inv.outputs[0], mix.inputs[0])
    nt.links.new(b.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    return m


def patchwork(c1, c2):
    def f(nt, b):
        tc = nt.nodes.new("ShaderNodeTexCoord")
        mp = nt.nodes.new("ShaderNodeMapping")
        mp.inputs["Scale"].default_value = (0.03, 0.01, 1)
        nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
        vor = nt.nodes.new("ShaderNodeTexVoronoi")
        vor.inputs["Scale"].default_value = 1.0
        nt.links.new(mp.outputs["Vector"], vor.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.interpolation = "CONSTANT"
        ramp.color_ramp.elements[0].color = (*hex_rgb(c1), 1)
        ramp.color_ramp.elements[1].position = 0.5
        ramp.color_ramp.elements[1].color = (*hex_rgb(c2), 1)
        bw = nt.nodes.new("ShaderNodeRGBToBW")
        nt.links.new(vor.outputs["Color"], bw.inputs[0])
        nt.links.new(bw.outputs[0], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])
    return f


def palm_proto(mat_trunk, mat_leaf, seed):
    """Einfache Dattelpalme (für die Ferne): gebogener Stamm, Wedel als geknickte Bänder."""
    r = rng(seed)
    h = r.uniform(7, 12)
    lean = r.uniform(-0.12, 0.12)
    verts, faces = [], []
    segs = 8
    for i in range(segs + 1):
        t = i / segs
        cx, cz = lean * h * t * t, h * t
        rad = 0.45 - 0.15 * t
        for k in range(6):
            a = k / 6 * 2 * math.pi
            verts.append((cx + math.cos(a) * rad, math.sin(a) * rad, cz))
    for i in range(segs):
        for k in range(6):
            a, b = i * 6 + k, i * 6 + (k + 1) % 6
            faces.append((a, b, b + 6, a + 6))
    trunk = mesh("Stamm", verts, faces, mat_trunk)
    top = Vector((lean * h, 0, h))
    lv, lf = [], []
    for k in range(26):
        a = k * 2.39996 + r.uniform(-0.2, 0.2)       # goldener Winkel: Wedel rundum
        e = [0.9, 0.45, 0.05, -0.35][k % 4] + r.uniform(-0.1, 0.1)   # Erhebung: Krone wird rund
        L = r.uniform(4.0, 5.4)
        droop = r.uniform(0.25, 0.6)
        base = len(lv)
        for j in range(6):
            t = j / 5
            d = Vector((math.cos(a) * math.cos(e) * L * t, math.sin(a) * math.cos(e) * L * t, math.sin(e) * L * t - droop * L * t * t))
            w = 1.3 * math.sin(math.pi * min(1, t * 1.2 + 0.1))
            side = Vector((-math.sin(a), math.cos(a), 0)) * w
            lv.append(tuple(top + d + side))
            lv.append(tuple(top + d - side))
        for j in range(5):
            i0 = base + j * 2
            lf.append((i0, i0 + 1, i0 + 3, i0 + 2))
    leaves = mesh("Wedel", lv, lf, mat_leaf)
    for ob in bpy.context.scene.objects:
        ob.select_set(False)
    for ob in (trunk, leaves):
        ob.select_set(True)
    bpy.context.view_layer.objects.active = trunk
    bpy.ops.object.join()
    return trunk


def landscape(key):
    S = SEASON[key]
    reset(samples=40)
    s = bpy.context.scene
    s.render.resolution_x, s.render.resolution_y = 2300, 1120
    cam = bpy.data.cameras.new("Kamera")
    cam.lens = 35
    cam.sensor_width = 36
    cam.clip_end = 6000
    co = bpy.data.objects.new("Kamera", cam)
    s.collection.objects.link(co)
    co.location = (0, 0, 2.2)
    co.rotation_euler = (math.radians(90), 0, 0)
    s.camera = co
    world_color(S["world"][0], S["world"][1])
    sv = sun()
    sv.rotation_euler = Vector(S["sun"][0]).normalized().to_track_quat("-Z", "Y").to_euler()
    sv.data.energy = S["sun"][1]
    sv.data.color = S["sun"][2]
    haze = S["haze"]

    # Boden: Felder als Flickenteppich, am Fluss grüner Streifen
    ground = hazy("Felder", S["fields"][0], haze, tex=patchwork(*S["fields"]))
    mesh("Boden", [(-3000, 2, 0), (3000, 2, 0), (3000, 5000, 0), (-3000, 5000, 0)], [(0, 1, 2, 3)], ground)
    # Nil: läuft von links unten in die Ferne
    water = hazy("Nil", S["water"], haze, rough=0.15, spec=0.6)
    green = hazy("Ufer", S["green"], haze)
    wv, wf, gv, gf = [], [], [], []
    ys = [2, 6, 12, 25, 50, 100, 200, 400, 800, 1600, 3000]
    for i, y in enumerate(ys):
        cx = -0.55 * y - 3
        w = 14 + y * 0.04
        wv += [(cx - w, y, 0.03), (cx + w, y, 0.03)]
        gv += [(cx + w, y, 0.02), (cx + w + 10 + y * 0.05, y, 0.02)]
        if i:
            a = 2 * (i - 1)
            wf.append((a, a + 1, a + 3, a + 2))
            gf.append((a, a + 1, a + 3, a + 2))
    mesh("Nil", wv, wf, water)
    # Klippen am Wüstenrand
    cliff = hazy("Klippe", S["cliff"], haze, k=2600, tex=lambda nt, b: None)

    def cliffs(x0, x1, y0, y1, hmin, hmax, seed, n=40, out=1):
        """Steilkante entlang der Linie (x0, y0)–(x1, y1); out = +1: Hochfläche rechts, −1: links."""
        r = rng(seed)
        nx = out
        verts, faces = [], []
        for i in range(n + 1):
            t = i / n
            x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
            h = r.uniform(hmin, hmax) if i % 3 else r.uniform(hmin * 0.8, hmax * 0.9)
            verts += [(x, y, 0), (x + nx * (22 + r.uniform(-8, 8)), y, h), (x + nx * 600, y, h * 1.02)]
        for i in range(n):
            a = 3 * i
            faces += [(a, a + 3, a + 4, a + 1), (a + 1, a + 4, a + 5, a + 2)] if out < 0 else [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
        ob = mesh("Klippen", verts, faces, cliff)
        mod = ob.modifiers.new("teilen", "SUBSURF")
        mod.levels = 2
        mod.render_levels = 2
        tex = bpy.data.textures.new("Fels", "CLOUDS")
        tex.noise_scale = 6
        dm = ob.modifiers.new("Furchen", "DISPLACE")
        dm.texture = tex
        dm.strength = 5
        return ob
    cliffs(250, 1300, 500, 4000, 55, 85, 3, n=90)
    cliffs(-1500, -3600, 1500, 4000, 90, 130, 4, n=60, out=-1)
    # Palmenhaine
    trunk = hazy("Stamm", "#7c5a3a", haze, k=650)
    leaf = hazy("Wedel", S["green"] if key != "dawn" else "#2f3a2c", haze, k=650)
    protos = [palm_proto(trunk, leaf, 30 + i) for i in range(4)]
    for p in protos:
        p.location = (0, -500, -100)   # Vorlagen aus dem Bild
    r = rng(77)
    groves = [(-150, 300, 50), (20, 340, 40), (-60, 480, 70), (60, 600, 60), (-260, 620, 80), (-40, 820, 110), (-400, 1000, 120), (90, 950, 70)]
    for gx, gy, rad in groves:
        for k in range(int(rad * 0.9)):
            x, y = gx + r.gauss(0, rad * 0.6), gy + r.gauss(0, rad * 0.5)
            if y < 220 or (-0.55 * y - 3 - 30 < x < -0.55 * y - 3 + 30):
                continue
            ob = bpy.data.objects.new("Palme", r.choice(protos).data)
            s.collection.objects.link(ob)
            ob.location = (x, y, 0)
            ob.rotation_euler = (0, 0, r.uniform(0, 6.28))
            sc = r.uniform(0.8, 1.2)
            ob.scale = (sc, sc, sc)
    render(os.path.join(RAW, f"land-{key}.png"))


if __name__ == "__main__":
    for k in sys.argv[1:] or ["dawn", "achet", "peret", "schemu"]:
        landscape(k)
