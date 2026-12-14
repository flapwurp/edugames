"""Rohbilder aus _roh/ → fertige WebP-Dateien in im-rhythmus-des-nils-v07/img/ und img/sprites.js.

- Gelände und Landschaften: auf den sichtbaren Ausschnitt (y 118–520) zugeschnitten.
- Sprites: dunkelbraune Kontur um die Silhouette (wie bei den gezeichneten Figuren), dann WebP.
- sprites.js: Größe und Ankerpunkt jedes Sprites in SVG-Pixeln, damit scene.js sie richtig setzt.
Aufruf: python nachbearbeitung.py
"""
import glob
import json
import os
import sys

from PIL import Image, ImageFilter

sys.path.insert(0, os.path.dirname(__file__))
RAW = os.path.join(os.path.dirname(__file__), "_roh")
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "im-rhythmus-des-nils-v07", "img")
VIEW_Y, VIEW_H = 118, 402
INK = (59, 39, 24)


def outline(im, radius):
    a = im.getchannel("A").point(lambda v: 255 if v > 90 else 0)
    grown = a.filter(ImageFilter.MaxFilter(2 * radius + 1)).filter(ImageFilter.GaussianBlur(0.8))
    ink = Image.new("RGBA", im.size, INK + (0,))
    ink.putalpha(grown)
    ink.alpha_composite(im)
    return ink


def save(im, name, q=82):
    os.makedirs(OUT, exist_ok=True)
    im.save(os.path.join(OUT, name), "WEBP", quality=q, method=6)
    print(name, os.path.getsize(os.path.join(OUT, name)) // 1024, "KB")


def view_crop(im, scale=2):
    return im.crop((0, VIEW_Y * scale, im.width, (VIEW_Y + VIEW_H) * scale))


def main():
    for n in ("gelaende", "dorfplatz"):
        p = os.path.join(RAW, n + ".png")
        if os.path.exists(p):
            save(view_crop(Image.open(p).convert("RGBA")), n + ".webp", q=84)
    for p in sorted(glob.glob(os.path.join(RAW, "land-*.png"))):
        im = view_crop(Image.open(p).convert("RGBA"))
        save(im, os.path.basename(p)[:-4] + ".webp", q=78)
    meta = {}
    for p in sorted(glob.glob(os.path.join(RAW, "sprites", "*.png"))):
        name = os.path.basename(p)[:-4]
        with open(p[:-4] + ".json") as fh:
            meta[name] = json.load(fh)
        im = Image.open(p).convert("RGBA")
        im = outline(im, meta[name].pop("outline", 3))
        save(im, name + ".webp", q=86)
    for p in sorted(glob.glob(os.path.join(RAW, "felder", "*.png"))):
        name = os.path.basename(p)[:-4]
        save(Image.open(p).convert("RGBA"), name + ".webp", q=84)
        with open(p[:-4] + ".json") as fh:
            meta[name] = json.load(fh)
    with open(os.path.join(OUT, "sprites.js"), "w") as fh:
        fh.write("/* Erzeugt von scripts/nil-blender/nachbearbeitung.py – nicht von Hand ändern.\n"
                 "   Je Bild: Breite w und Höhe h in SVG-Pixeln, Ankerpunkt (ax, ay) von links oben gemessen. */\n")
        fh.write("export const SPRITES = " + json.dumps(meta, indent=1, sort_keys=True) + ";\n")


if __name__ == "__main__":
    main()
