"""Gemeinsame Helfer für die Blender-Renderings von „Im Rhythmus des Nils“ (Version 0.7).

Koordinaten: Die Szene des Spiels ist ein SVG mit 1150 × 560 Einheiten (x nach rechts, y nach unten).
In Blender gilt 1 Einheit = 100 SVG-Pixel:  X = x / 100,  Z = (560 - y) / 100,  Y = Tiefe (nach hinten).
Die Kamera schaut orthografisch genau von vorn. Damit man die Oberseite des Geländes sieht, wird alles,
was hinten liegt, um SHEAR · Tiefe angehoben (Schrägbild wie bei einem Diorama). Die Vorderkante liegt
deshalb pixelgenau dort, wo das Spiel Felder, Figuren und Wasser zeichnet.
"""
import math
import os
import random

import bpy
import addon_utils

W, H = 1150, 560
SHEAR = 0.1          # Anhebung je Tiefeneinheit
DEPTH = 1.8          # Tiefe der Geländescheibe → 18 px Oberseite im Bild
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "im-rhythmus-des-nils-v07", "img")
RAW = os.path.join(os.path.dirname(__file__), "_roh")


def bx(x):
    return x / 100.0


def bz(y):
    return (H - y) / 100.0


def P(x, y, d=0.0):
    """SVG-Punkt (x, y) in Tiefe d → Blender-Koordinate (geschert)."""
    return (bx(x), d, bz(y) + SHEAR * d)


def reset(samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    addon_utils.enable("cycles")
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGBA"
    s.view_settings.view_transform = "Standard"
    s.view_settings.look = "None"
    s.world = bpy.data.worlds.new("Welt")
    s.world.use_nodes = True
    return s


def world_color(rgb, strength=1.0):
    w = bpy.context.scene.world
    bg = w.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (*rgb, 1)
    bg.inputs[1].default_value = strength


def ortho_camera(x0=0, y0=0, x1=W, y1=H, scale=2):
    """Orthografische Kamera, die genau den SVG-Ausschnitt x0..x1 × y0..y1 zeigt."""
    s = bpy.context.scene
    cam = bpy.data.cameras.new("Kamera")
    cam.type = "ORTHO"
    w, h = x1 - x0, y1 - y0
    cam.ortho_scale = max(w, h) / 100.0
    cam.clip_start = 0.01
    cam.clip_end = 200
    ob = bpy.data.objects.new("Kamera", cam)
    s.collection.objects.link(ob)
    ob.location = (bx((x0 + x1) / 2), -50, bz((y0 + y1) / 2))
    ob.rotation_euler = (math.pi / 2, 0, 0)
    s.camera = ob
    s.render.resolution_x = int(round(w * scale))
    s.render.resolution_y = int(round(h * scale))
    s.render.resolution_percentage = 100
    return ob


def sun(rot=(50, 0, -35), strength=3.5, color=(1.0, 0.95, 0.85), angle=6):
    l = bpy.data.lights.new("Sonne", "SUN")
    l.energy = strength
    l.color = color
    l.angle = math.radians(angle)
    ob = bpy.data.objects.new("Sonne", l)
    bpy.context.scene.collection.objects.link(ob)
    ob.rotation_euler = tuple(math.radians(a) for a in rot)
    return ob


def mesh(name, verts, faces, mat=None, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        ob.data.materials.append(mat)
    return ob


def hex_rgb(h):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    # sRGB → linear
    return tuple(((v + 0.055) / 1.055) ** 2.4 if v > 0.04045 else v / 12.92 for v in c)


def material(name, color, rough=0.9, noise=None, bump=0.0, spec=0.2, scale=40.0, detail=6.0, coords="Object"):
    """Prinzipien-Material. noise=(dunkel, hell) mischt zwei Farben über Rauschen; bump > 0 macht Körnung."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = spec
    col = hex_rgb(color) if isinstance(color, str) else color
    bsdf.inputs["Base Color"].default_value = (*col, 1)
    if noise or bump:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        nz = nt.nodes.new("ShaderNodeTexNoise")
        nz.inputs["Scale"].default_value = scale
        nz.inputs["Detail"].default_value = detail
        nt.links.new(tc.outputs[coords], nz.inputs["Vector"])
        if noise:
            ramp = nt.nodes.new("ShaderNodeValToRGB")
            a, b = noise
            ramp.color_ramp.elements[0].color = (*hex_rgb(a), 1)
            ramp.color_ramp.elements[1].color = (*hex_rgb(b), 1)
            ramp.color_ramp.elements[0].position = 0.35
            ramp.color_ramp.elements[1].position = 0.65
            nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
            nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
        if bump:
            bp = nt.nodes.new("ShaderNodeBump")
            bp.inputs["Strength"].default_value = bump
            nz2 = nt.nodes.new("ShaderNodeTexNoise")
            nz2.inputs["Scale"].default_value = scale * 4
            nz2.inputs["Detail"].default_value = 4
            nt.links.new(tc.outputs[coords], nz2.inputs["Vector"])
            nt.links.new(nz2.outputs["Fac"], bp.inputs["Height"])
            nt.links.new(bp.outputs["Normal"], bsdf.inputs["Normal"])
    return m


def render(path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    s = bpy.context.scene
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)
    print("gerendert:", path)


def rng(seed):
    return random.Random(seed)


def add_object(ob):
    bpy.context.scene.collection.objects.link(ob)
    return ob
