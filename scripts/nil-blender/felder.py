"""Feldoberflächen je Bodenzustand (feld-trocken, -brache, -schlamm, -gepflueg, -gesaet).

Ein 640 px breiter Streifen derselben Diorama-Scheibe: oben die Oberfläche (18 px Tiefe), vorn die oberen
12 px der Schnittkante. Das Spiel schneidet daraus das Stück für ein Feld aus (scene.js → fieldSoil).
Aufruf: python felder.py [zustand …]
"""
import math
import os
import sys
import json

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from common import *  # noqa
from requisiten import M, sphere

WIDTH, ABOVE, BELOW = 640, 26, 12
DEPTH_PX = 180
DIR = os.path.join(RAW, "felder")


def cracks_mat(name, base, dark, rough=0.95):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Roughness"].default_value = rough
    b.inputs["Specular IOR Level"].default_value = 0.1
    tc = nt.nodes.new("ShaderNodeTexCoord")
    vor = nt.nodes.new("ShaderNodeTexVoronoi")
    vor.feature = "DISTANCE_TO_EDGE"
    vor.inputs["Scale"].default_value = 0.09
    nt.links.new(tc.outputs["Object"], vor.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*hex_rgb(dark), 1)
    ramp.color_ramp.elements[0].position = 0.02
    ramp.color_ramp.elements[1].color = (*hex_rgb(base), 1)
    ramp.color_ramp.elements[1].position = 0.06
    nt.links.new(vor.outputs["Distance"], ramp.inputs["Fac"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.3
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "OVERLAY"
    mix.inputs["Factor"].default_value = 0.3
    nt.links.new(ramp.outputs["Color"], mix.inputs[6])
    nt.links.new(nz.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], b.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.8
    nt.links.new(ramp.outputs["Color"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], b.inputs["Normal"])
    return m


def slab(height_fn, top_mat, front_mat, nx=320, ny=24):
    """Scheibe 0..WIDTH × 0..DEPTH_PX; Oberfläche z = height_fn(x, y), vorn bis -BELOW-4."""
    verts, faces = [], []
    for j in range(ny + 1):
        y = DEPTH_PX * j / ny
        for i in range(nx + 1):
            x = WIDTH * i / nx
            verts.append((x, y, height_fn(x, y) if j else min(height_fn(x, y), height_fn(x, 0))))
    for j in range(ny):
        for i in range(nx):
            a = j * (nx + 1) + i
            faces.append((a, a + 1, a + nx + 2, a + nx + 1))
    mesh("Oberfläche", verts, faces, top_mat, smooth=True)
    fv, ff = [], []
    for i in range(nx + 1):
        x = WIDTH * i / nx
        fv += [(x, 0, height_fn(x, 0)), (x, 0, -BELOW - 4)]
        if i:
            a = 2 * (i - 1)
            ff.append((a, a + 2, a + 3, a + 1))
    mesh("Schnitt", fv, ff, front_mat)


def shear_all():
    dg = bpy.context.evaluated_depsgraph_get()
    for o in [o for o in bpy.context.scene.objects if o.type == "MESH"]:
        me = bpy.data.meshes.new_from_object(o.evaluated_get(dg))
        me.transform(o.matrix_world)
        for v in me.vertices:
            v.co.z += SHEAR * v.co.y
        o.modifiers.clear()
        o.data = me
        o.matrix_world.identity()


def state(name):
    reset(samples=48)
    world_color((0.62, 0.68, 0.76), 0.6)
    sv = sun(strength=3.2)
    sv.rotation_euler = Vector((0.42, 0.55, -0.72)).normalized().to_track_quat("-Z", "Y").to_euler()
    r = rng(sum(map(ord, name)))
    kemet = M("Kemet", "#33271d", noise=("#2a2018", "#46362a"), bump=0.6, scale=0.25)
    if name in ("trocken", "brache"):
        base, dark = ("#d6b880", "#8f6c3f") if name == "trocken" else ("#c7a36c", "#7f5f36")
        top = cracks_mat("Rissig", base, dark)
        front = M("Kruste", "#c29a63", noise=("#a8834f", "#d0ab74"), bump=0.5, scale=0.2)
        slab(lambda x, y: 0.6 * math.sin(x * 0.07 + y * 0.05) + 0.4 * math.sin(x * 0.21), top, front)
        if name == "brache":
            straw = M("Stroh", "#c9a85a", rough=0.8)
            for k in range(160):
                x, y = r.uniform(4, WIDTH - 4), r.uniform(6, DEPTH_PX - 6)
                a = r.uniform(0, 6.28)
                from requisiten import cyl
                cyl((x, y, 0.4), (x + math.cos(a) * 5, y + math.sin(a) * 5, 0.6), 0.5, 0.5, straw, n=4)
    elif name == "schlamm":
        top = M("Nassschlamm", "#3b2614", rough=0.55, noise=("#2a1a0c", "#4e331b"), bump=0.4, scale=0.15, spec=0.12)
        slab(lambda x, y: 1.2 * math.sin(x * 0.05 + y * 0.03) + 0.8 * math.sin(x * 0.13 - y * 0.07), top, kemet)
        water = M("Pfütze", "#5a4a32", rough=0.15, spec=0.35)
        for k in range(9):
            x, y = r.uniform(20, WIDTH - 20), r.uniform(25, DEPTH_PX - 20)
            rx, ry = r.uniform(6, 16), r.uniform(4, 10)
            verts = [(x + math.cos(t / 16 * 6.283) * rx, y + math.sin(t / 16 * 6.283) * ry, 1.4) for t in range(16)]
            mesh("Pfütze", verts, [tuple(range(16))], water)
    else:   # gepflueg, gesaet: Furchen in die Tiefe
        top = M("Furchen", "#3a2c20", noise=("#2e231a", "#4b3a2a"), bump=0.9, scale=0.35)
        step = 12.0
        slab(lambda x, y: 3.2 * (0.5 - 0.5 * math.cos(2 * math.pi * x / step)) ** 1.3 + 0.4 * math.sin(y * 0.2 + x), top, kemet, nx=640)
        if name == "gesaet":
            seed = M("Korn", "#e6c25a", rough=0.5, bump=0.1)
            for k in range(420):
                x, y = r.uniform(2, WIDTH - 2), r.uniform(2, DEPTH_PX - 4)
                ph = ((x / step) % 1)
                if 0.25 < ph < 0.75:
                    continue
                sphere((x, y, 0.8), 0.9, seed, sx=1.4, sy=0.9, sz=0.7, sub=1)
    shear_all()
    s = bpy.context.scene
    cam = bpy.data.cameras.new("Kamera")
    cam.type = "ORTHO"
    cam.ortho_scale = WIDTH
    cam.clip_end = 5000
    co = bpy.data.objects.new("Kamera", cam)
    s.collection.objects.link(co)
    H_ = ABOVE + BELOW
    co.location = (WIDTH / 2, -1000, (ABOVE - BELOW) / 2)
    co.rotation_euler = (math.pi / 2, 0, 0)
    s.camera = co
    s.render.resolution_x = WIDTH * 2
    s.render.resolution_y = H_ * 2
    os.makedirs(DIR, exist_ok=True)
    render(os.path.join(DIR, f"feld-{name}.png"))
    with open(os.path.join(DIR, f"feld-{name}.json"), "w") as fh:
        json.dump(dict(w=WIDTH, h=H_, ax=0, ay=ABOVE), fh)


if __name__ == "__main__":
    for n in sys.argv[1:] or ["trocken", "brache", "schlamm", "gepflueg", "gesaet"]:
        state(n)
