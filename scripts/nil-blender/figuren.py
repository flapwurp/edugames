"""Menschen als Gliederpuppe: jedes Körperteil ein eigenes Sprite mit dem Gelenk als Ankerpunkt.

assets.js/person() setzt die Teile wie bisher über die Gelenkwinkel der Posen zusammen und dreht sie
(rotate um den Ankerpunkt). Darum zeigen alle Glieder hier senkrecht nach unten (der Rumpf nach oben) und
das Licht kommt fast von vorn: so sehen die Teile in jeder Drehung stimmig aus.

Teile (Maße in SVG-Pixeln wie in assets.js):
  fig-oa-<h>  Oberarm 13 lang         fig-ua-<h>  Unterarm 13 mit Hand
  fig-os-<h>  Oberschenkel 18         fig-us-<h>  Unterschenkel 17 mit Fuß
  <h> = Hautton 0–5 (vorn) bzw. 0b–5b (abgewandte Seite, etwas dunkler)
  fig-kopf-<n>  Kopf mit Hals und Haar, n = 0–5 (Hautton n, kurzes Haar bei n % 3 == 1)
  fig-rumpf     Leinengewand, Hüfte → Schulter (24)
  fig-rock / fig-rock-sitz   Schurz ab der Hüfte (19 bzw. 15)
Aufruf: python figuren.py [teil …]
"""
import json
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import *  # noqa
from requisiten import M, sphere, revolve

SCALE = 6          # Pixel je SVG-Pixel (Figuren werden in den Gesten bis 1,3fach vergrößert)
PAD = 1.5
OUTLINE = 6        # Konturbreite in Render-Pixeln (= 1 SVG-Pixel)
SPR = os.path.join(RAW, "sprites")

SKIN = ["#a3653a", "#8a5130", "#b5784a", "#74462a", "#9c5d36", "#c08857"]
LINEN = "#f4ecd9"
HAIR = "#1c1410"


def shade(hx, amt):
    """wie shade() in assets.js"""
    n = int(hx[1:], 16)
    r, g, b = n >> 16, (n >> 8) & 255, n & 255
    t, p = (0 if amt < 0 else 255), abs(amt)
    r, g, b = (round((t - c) * p + c) for c in (r, g, b))
    return "#%02x%02x%02x" % (r, g, b)


def skin_col(h):
    i = int(h[0])
    return shade(SKIN[i], -0.14) if h.endswith("b") else SKIN[i]


def skin_mat(col):
    m = M("Haut", col, rough=0.55, noise=(shade(col, -0.06), shade(col, 0.05)), bump=0.05, scale=0.8, spec=0.25)
    b = m.node_tree.nodes["Principled BSDF"]
    if "Subsurface Weight" in b.inputs:
        b.inputs["Subsurface Weight"].default_value = 0.08
    return m


def linen_mat():
    """Leinen: hell, matt, feine senkrechte Falten."""
    m = M("Leinen", LINEN, rough=0.85, noise=("#eee3ca", "#f8f1e1"), bump=0.0, scale=0.25, spec=0.1)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.bands_direction = "X"
    wv.inputs["Scale"].default_value = 0.28
    wv.inputs["Distortion"].default_value = 1.5
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.25
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def hair_mat():
    m = M("Haar", HAIR, rough=0.45, noise=("#18110d", "#261b14"), bump=0.0, scale=0.6, spec=0.35)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wv = nt.nodes.new("ShaderNodeTexWave")
    wv.bands_direction = "Z"
    wv.inputs["Scale"].default_value = 0.9
    wv.inputs["Distortion"].default_value = 2
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.5
    nt.links.new(wv.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def capsule(L, r0, r1, mat, up=False, flat=0.8, n=24):
    """Glied vom Gelenk (Ursprung) nach unten (oder oben), Enden halbrund."""
    prof = []
    k = 6
    s = 1 if up else -1
    # Profil von unten nach oben für revolve: (radius, z)
    pts = []
    for i in range(k + 1):                      # Halbkugel am Gelenk
        a = math.pi / 2 * i / k
        pts.append((r0 * math.cos(a), s * -r0 * math.sin(a) * 0.9))
    for i in range(1, 6):                       # Schaft
        t = i / 6
        pts.append((r0 + (r1 - r0) * t + 0.25 * math.sin(t * math.pi), s * L * t))
    for i in range(k + 1):                      # Halbkugel am Ende
        a = math.pi / 2 * i / k
        pts.append((r1 * math.cos(a), s * (L + r1 * math.sin(a) * 0.9)))
    pts = [(max(r, 0.001), z) for r, z in pts]
    pts.sort(key=lambda p: p[1])
    ob = revolve(pts, mat, n=n, name="Glied")
    ob.scale = (1, flat, 1)
    return ob


def ellipsoid(c, rx, ry, rz, mat, sub=3):
    return sphere(c, 1.0, mat, sx=rx, sy=ry, sz=rz, sub=sub)


# ---------- Teile ----------

def oberarm(h):
    capsule(13, 2.6, 2.3, skin_mat(skin_col(h)))


def unterarm(h):
    m = skin_mat(skin_col(h))
    capsule(13, 2.4, 2.0, m)
    ellipsoid((0.4, 0, -13.6), 3.0, 2.4, 3.3, m)       # Hand


def oberschenkel(h):
    capsule(18, 3.2, 2.8, skin_mat(skin_col(h)))


def unterschenkel(h):
    m = skin_mat(skin_col(h))
    capsule(17, 2.9, 2.2, m)
    ellipsoid((3.4, 0, -18.0), 5.4, 2.6, 2.3, m)       # Fuß nach vorn


def rumpf():
    m = linen_mat()
    capsule(24, 7.0, 6.6, m, up=True, flat=0.62, n=32)


def rock(sitz=False):
    """Schurz: Kegelstumpf mit elliptischem Querschnitt, unten weiter, mit Falten."""
    L = 15 if sitz else 19
    w0, w1 = 7.5, (9 if sitz else 11.5)
    m = linen_mat()
    prof = [(w1, -L), (w1 - 0.2, -L + 1.2)] + [(w0 + (w1 - w0) * (1 - t) ** 1.1, -L * (1 - t)) for t in (0.25, 0.5, 0.75, 0.95)] + [(w0 - 0.4, 0.4)]
    ob = revolve(prof, m, n=40, name="Schurz")
    ob.scale = (1, 0.55, 1)
    # Bund
    revolve([(w0 + 0.3, -1.6), (w0 + 0.6, -0.8), (w0 + 0.3, 0.2)], M("Bund", "#e6d8b8", rough=0.8), n=40).scale = (1, 0.58, 1)


def _shell(c, rx, ry, rz, keep, mat, sub=6):
    """Haarschale: Ellipsoid, nur Flächen behalten, deren Mitte keep(x, z) erfüllt."""
    me = bpy.data.meshes.new("Haar")
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=1.0)
    for v in bm.verts:
        v.co = Vector((c[0] + v.co.x * rx, c[1] + v.co.y * ry, c[2] + v.co.z * rz))
    drop = [f for f in bm.faces if not keep(f.calc_center_median().x, f.calc_center_median().z)]
    bmesh.ops.delete(bm, geom=drop, context="FACES")
    mod_solid = None
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new("Haar", me)
    bpy.context.scene.collection.objects.link(ob)
    ob.data.materials.append(mat)
    mod_solid = ob.modifiers.new("Dicke", "SOLIDIFY")
    mod_solid.thickness = 0.6
    return ob


def kopf(n):
    sk = SKIN[n % 6]
    m = skin_mat(sk)
    hm = hair_mat()
    short = n % 3 == 1
    r = 7.6
    ellipsoid((0, 0, 0), r, r * 0.92, r, m, sub=4)                     # Kopf
    # Hals bis unter die Schulter (Schulter liegt 11 unter der Kopfmitte)
    from requisiten import cyl
    cyl((0.6, 0, -4), (-0.4, 0, -13.5), 2.7, 3.0, m, n=16)
    # Nase, Lippen, Kinn
    from requisiten import cyl as _cyl
    _cyl((6.6, -0.4, 0.6), (9.0, -0.4, -1.8), 1.5, 0.55, m, n=12)     # Nase, spitz nach vorn unten
    ellipsoid((7.3, -0.4, -4.4), 0.9, 1.3, 0.35, M("Mund", shade(sk, -0.22), rough=0.5))
    ellipsoid((4.6, 0, -5.4), 2.8, 3.2, 2.2, m)                          # Kinn
    # Auge (ägyptisch: dunkel umrandet, mandelförmig) auf der Kamera-Seite
    ey = -math.sqrt(max(0.1, (r * 0.92) ** 2 - 4.2 ** 2 - 1.3 ** 2)) - 0.1
    ellipsoid((4.3, ey, 1.3), 1.9, 0.5, 0.95, M("Augenweiß", "#efe6d2", rough=0.4))
    ellipsoid((4.9, ey - 0.25, 1.3), 0.8, 0.35, 0.8, M("Pupille", "#120c09", rough=0.3, spec=0.5))
    ellipsoid((4.0, ey + 0.05, 2.55), 2.6, 0.45, 0.4, hm)               # Brauenstrich / Lidstrich
    # Ohr
    ellipsoid((-0.6, -r * 0.88, -0.6), 1.6, 0.7, 2.3, m)
    if short:
        # Kappe: hinten und oben, vorn bis zur Stirn
        _shell((-0.5, 0, 0.6), 8.1, 7.6, 8.0,
               lambda x, z: z > 0.88 * (x + 6.6) - 3.5 and z > -3.8, hm)
    else:
        # Perücke bis zur Schulter, Gesicht frei
        _shell((-1.8, 0, -1.4), 8.8, 8.3, 10.2,
               lambda x, z: (x < -1.3 or z > 1.1 * (x + 1) - 1) and z > -9.6, hm)


PARTS = {}
for i in range(6):
    for h in (str(i), f"{i}b"):
        PARTS[f"fig-oa-{h}"] = (lambda h=h: oberarm(h))
        PARTS[f"fig-ua-{h}"] = (lambda h=h: unterarm(h))
        PARTS[f"fig-os-{h}"] = (lambda h=h: oberschenkel(h))
        PARTS[f"fig-us-{h}"] = (lambda h=h: unterschenkel(h))
    PARTS[f"fig-kopf-{i}"] = (lambda i=i: kopf(i))
PARTS["fig-rumpf"] = rumpf
PARTS["fig-rock"] = lambda: rock(False)
PARTS["fig-rock-sitz"] = lambda: rock(True)


def frame_and_render(name):
    s = bpy.context.scene
    dg = bpy.context.evaluated_depsgraph_get()
    xs, zs = [], []
    for o in s.objects:
        if o.type != "MESH":
            continue
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        for v in me.vertices:
            w = ev.matrix_world @ v.co
            xs.append(w.x)
            zs.append(w.z)
        ev.to_mesh_clear()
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
    meta = dict(w=round(x1 - x0, 2), h=round(z1 - z0, 2), ax=round(-x0, 2), ay=round(z1, 2), outline=OUTLINE)
    with open(os.path.join(SPR, name + ".json"), "w") as fh:
        json.dump(meta, fh)


def build(name):
    reset(samples=32)
    world_color((0.66, 0.66, 0.68), 0.55)
    # Licht fast von vorn (leicht von oben links), damit gedrehte Glieder stimmig bleiben
    sv = sun(strength=2.6)
    sv.rotation_euler = Vector((0.25, 1.0, -0.35)).normalized().to_track_quat("-Z", "Y").to_euler()
    PARTS[name]()
    frame_and_render(name)


if __name__ == "__main__":
    for n in sys.argv[1:] or list(PARTS):
        build(n)
