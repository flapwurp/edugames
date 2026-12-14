# Blender-Grafik für „Im Rhythmus des Nils“ 0.7

Diese Skripte erzeugen alle Bilder in `im-rhythmus-des-nils-v07/img/`. Sie laufen **nicht** im Spiel. Das Spiel
lädt nur die fertigen WebP-Dateien (keine externen Requests, kein Build-Schritt).

## Einmalig einrichten
Blender als Python-Modul (gleiche Version wie beim Erstellen: 5.3) und Pillow in eine eigene Umgebung:

```bash
python3 -m venv ~/nil-blender-venv
```

```bash
~/nil-blender-venv/bin/pip install bpy pillow
```

## Neu rendern
Im Ordner `scripts/nil-blender/` nacheinander (Rohbilder landen in `_roh/`, nicht im Repo):

```bash
~/nil-blender-venv/bin/python gelaende.py      # Diorama-Scheibe Niltal + Dorfplatz (je ca. 1 Min.)
```

```bash
~/nil-blender-venv/bin/python hintergrund.py   # ferne Landschaft: dawn, achet, peret, schemu (je ca. 1 Min.)
```

```bash
~/nil-blender-venv/bin/python felder.py        # Feldoberflächen je Bodenzustand
```

```bash
~/nil-blender-venv/bin/python requisiten.py    # Palmen, Papyrus, Häuser, Speicher, Deich, Nilmesser, Rind, Schaduf, Berufe …
```

```bash
~/nil-blender-venv/bin/python figuren.py       # Menschen als Gliederpuppe (Glieder je Hautton, Köpfe, Rumpf, Schurz)
```

```bash
~/nil-blender-venv/bin/python nachbearbeitung.py   # Kontur, Zuschnitt, WebP, img/sprites.js
```

Einzelne Teile: Namen anhängen, z. B. `requisiten.py haus speicher` oder `hintergrund.py peret`.

## Wie die Bilder zur SVG-Szene passen
- 1 Blender-Einheit = 100 SVG-Pixel (Gelände) bzw. 1 SVG-Pixel (Sprites). Die Kamera schaut orthografisch
  von vorn. Was hinten liegt, wird um 0,1 × Tiefe angehoben (Schrägbild). So liegt die **Vorderkante** des
  Geländes pixelgenau auf dem Profil `SURF` aus `scene.js`. Felder, Figuren, Gesten und Tippflächen bleiben
  dort, wo sie in 0.6 waren. Die Oberseite erscheint als 18 px hoher Streifen (`BAND` in `scene.js`).
- Wer das Geländeprofil in `scene.js` ändert, muss `SURF` in `gelaende.py` gleich ändern und neu rendern.
- `img/sprites.js` enthält für jedes Sprite Größe und Ankerpunkt (meist der Fußpunkt). `assets.js` setzt die
  Bilder damit an dieselbe Stelle wie früher die gezeichneten SVGs. Die Funktionsnamen sind gleich geblieben.
- Die Kontur (dunkelbraun, wie bei den Figuren) entsteht in `nachbearbeitung.py`, nicht in Blender.
