# Porträts für die Weimar-Simulation: Anleitung und Prompt für das Bildmodell

Stand: 16.12.2026. Die gezeichneten Figuren in `portraets.js` sind Platzhalter. Sie sollen später durch
gemalte Bilder ersetzt werden, die Rob mit einem Bildmodell erzeugt.

## 1. Was gebraucht wird

- **24 Bilder:** 8 Gruppen mal 3 Stimmungen (zufrieden, unruhig, verprellt).
- **Format:** quer, Seitenverhältnis 3:2 (zum Beispiel 1536 × 1024 Pixel). Später verkleinert auf etwa 960 × 640.
- **Dateinamen:** `<kürzel>-<stimmung>.webp`, zum Beispiel `msp-zufrieden.webp`, `off-verprellt.webp`.
  Kürzel: `msp`, `usp`, `spa`, `off`, `sol`, `gew`, `unt`, `mit`. JPG geht auch, dann in `content.js`
  bei `BILDER` die Endung auf `"jpg"` ändern.
- **Einschalten:** Bilder in diesen Ordner (`weimar-simulation/bilder/`) legen und in `content.js`
  `BILDER.an` auf `true` setzen.
- **Vorlagen:** `vorlage-alle.jpg` zeigt alle 24 Platzhalter. In `vorlagen/` liegt jede Gruppe einzeln
  (`msp.jpg` usw.). Die Vorlagen zeigen nur Aufbau, Figur und Hintergrund, **nicht** den gewünschten Stil.

### Bildausschnitt (wichtig)

Das Spiel schneidet die Bilder je nach iPad-Lage unterschiedlich zu: quer oben und unten (bis 1,85:1),
hochkant links und rechts (bis 1,15:1). Darum:

- Kopf und Schultern **mittig**; der Kopf liegt im mittleren Drittel der Bildbreite.
- Hutoberkante nicht höher als 15 % vom oberen Rand, Kinn bei etwa 55–60 % der Bildhöhe.
- Wichtiges nur im mittleren Bereich (etwa 60 % der Breite, 70 % der Höhe). Der Rand ist Hintergrund.
- Kein Rahmen, keine Schrift im Bild. Rahmen und Namen setzt das Spiel selbst.

## 2. Empfohlener Ablauf (damit die drei Gesichter zusammenpassen)

1. **Stil festlegen:** Erst eine Figur erzeugen (am besten `gew-zufrieden`), bis der Stil passt.
   Dieses Bild dann bei allen weiteren Figuren als Stilreferenz mitgeben, wenn das Modell das kann.
2. **Pro Gruppe:** Zuerst die Stimmung „zufrieden“ mit Teil A (Stil) + Teil B (Figur) + Teil C (zufrieden).
3. **Die anderen beiden Stimmungen nicht neu erzeugen, sondern das Bild bearbeiten lassen**
   (Bildbearbeitung oder „Edit“ mit dem fertigen Bild als Eingabe), mit Teil D. Sonst ändern sich Gesicht,
   Kleidung und Hintergrund, und man erkennt die Figur nicht wieder.
4. Prüfen (Abschnitt 5), umbenennen, verkleinern, in den Ordner legen.

Die Prompts sind auf Englisch, weil die meisten Bildmodelle damit genauer arbeiten.

---

## Teil A: Stil (bei jedem Bild voranstellen)

```
A painted character portrait for a historical strategy game set in Berlin, November 1918 to January 1919
(the German Revolution, the first weeks of the Weimar Republic). Style: a hand-painted digital illustration
in the manner of late-19th / early-20th-century oil painting, like the character portraits in grand strategy
games — visible soft brushwork, slightly muted, earthy colour palette (umber, slate blue, field grey, ochre,
dark red accents), warm low winter-evening light from the left, gentle rim light, soft painterly background
that stays clearly less detailed than the figure. It must read unmistakably as a painting, not as a photograph.

Composition: landscape format 3:2. One single person, shown from the chest up, centred, facing the viewer
in a slight three-quarter view, eyes looking towards the viewer. The head sits in the middle third of the
image width; top of the head or hat no higher than 15% below the top edge; chin at about 55–60% of the height.
Keep all important details within the central 60% of the width. The background fills the whole image.

The person is a typical, dignified representative of a social group, not a famous individual and not a
caricature. Realistic proportions, natural skin texture, period-correct clothing and hairstyle (1918).
No text, no letters, no numbers, no logos, no frame, no border, no signature, no watermark.
```

## Teil B: die acht Figuren

**msp – MSPD-Basis** (eine Frau; bewusst, wegen des Frauenwahlrechts 1918)
```
A working-class woman of about 35, a member of the Social Democratic Party (majority SPD) in Berlin. Tidy,
practical clothes: a dark blue-grey wool coat over a high-collared light blouse, a simple felt hat with a
narrow brim, hair pinned up. A small red carnation pinned to her coat. Calm, sensible, determined face,
tired from the war years. Background: a Berlin tenement street (Mietskasernen) at dusk in winter, gas lamps,
a few blurred passers-by.
```

**usp – USPD**
```
A man of about 45, a functionary of the Independent Social Democrats (USPD), a former teacher or editor.
Round wire-rimmed glasses, a neat dark moustache, short side-parted hair, a worn dark grey three-piece suit,
white stiff collar, a dark red tie. Thoughtful, intellectual, a little impatient. Background: a smoky,
crowded meeting hall with silhouettes of listeners and wooden benches, warm lamplight.
```

**spa – Spartakus und Linksradikale**
```
A young man of about 25, a radical left-wing activist of the Spartacus League, a former factory worker and
soldier. Flat cloth cap, a plain field-grey army tunic with all insignia removed, a red scarf knotted at
the neck, short hair, clean-shaven. Energetic, idealistic, defiant posture. No weapon. Background: a street
demonstration in Berlin with blurred red flags without symbols or writing and a crowd, cold grey winter light
with a reddish glow.
```

**off – Offiziere**
```
A senior Prussian army officer of about 55 (a colonel of the old imperial army, late 1918). Field-grey
uniform tunic (model 1915) with a standing collar and subtle red piping, a field-grey peaked cap with a
red band and two small round cockades, a short grey moustache, upright military bearing. A small black-and-white
ribbon in the buttonhole (Iron Cross ribbon). No spiked helmet, no weapon drawn. Background: the courtyard of a
Berlin barracks in grey winter light, brick buildings, a flagpole without a flag.
```

**sol – Soldaten und Matrosen**
```
A young navy sailor of about 22, a member of a sailors' council in November 1918. Dark navy-blue sailor's
uniform with a wide collar with white stripes and a black neckerchief, a round sailor's cap (no readable
writing on the cap ribbon), a red armband on the upper arm (sign of the soldiers' and sailors' councils).
Open, self-confident face. Behind him, slightly blurred, a soldier in a field-grey greatcoat. Background:
a grey harbour with warships and cranes in the mist (Kiel), or a Berlin street.
```

**gew – Gewerkschaften**
```
A trade union official of about 50, a skilled metal worker by origin. Full, slightly greying beard, flat cap,
a dark waistcoat over a collarless shirt with rolled-up sleeves, a watch chain. Strong, experienced,
pragmatic face. Background: a large factory with chimneys and smoke at dusk, workers' silhouettes at the gate.
```

**unt – Unternehmer**
```
An industrialist of about 60, the owner of a large engineering works. Grey hair, a neatly trimmed grey
moustache, a dark three-piece suit with a high stiff wing collar and a dark silk tie, a gold watch chain.
Serious, self-assured, worried. No top hat, no cigar, no exaggerated features — a dignified businessman,
not a propaganda caricature. Background: a wood-panelled office with a large window showing factory halls
and chimneys in the distance.
```

**mit – Bürgerliche Mitte**
```
A middle-class man of about 45, a lawyer or civil servant, a supporter of a liberal or Catholic centre party.
A bowler hat, round glasses, a trimmed moustache, a brown overcoat over a suit with a white collar and tie.
Respectable, cautious, worried about order. Background: a neoclassical public building with columns
(a parliament or ministry) in winter evening light.
```

> **Variante für „mit“ (Entscheidung von Rob offen):** Statt des Mannes eine Frau, etwa eine Lehrerin von
> 40 Jahren, die sich 1919 für eine liberale Partei engagiert, zum Beispiel: „A middle-class woman of about
> 40, a teacher, active in a liberal party in 1919. A dark wide-brimmed hat, a high-collared blouse with a
> brooch, a tailored dark coat …“ (Hintergrund wie oben).

## Teil C: Stimmung beim ersten Bild

```
Facial expression: content and reassured — a slight, confident smile, relaxed eyebrows, open friendly eyes,
relaxed shoulders. Subtle, not grinning.
```

## Teil D: die beiden anderen Stimmungen (als Bildbearbeitung des fertigen Bildes)

**unruhig**
```
Edit this image. Keep the person, face shape, age, clothing, hat, pose, lighting, background and painting
style exactly the same. Change ONLY the facial expression to: uneasy and sceptical — eyebrows slightly
drawn together, lips pressed into a flat line, a wary, doubtful look, slightly raised shoulders. Subtle and
dignified, not exaggerated.
```

**verprellt**
```
Edit this image. Keep the person, face shape, age, clothing, hat, pose, lighting, background and painting
style exactly the same. Change ONLY the facial expression to: angry and disappointed — eyebrows pulled down
and together, a vertical frown line, mouth turned down, jaw tense, a hard, reproachful look. Clearly
displeased but not shouting, no violence, no caricature.
```

## Negativ-Prompt (für Modelle mit eigenem Feld, z. B. Stable Diffusion oder Flux)

```
photograph, photorealistic photo, 3d render, anime, cartoon, caricature, comic, exaggerated features,
ethnic stereotype, text, letters, writing, logo, watermark, signature, frame, border, multiple people in
focus, weapon pointed, blood, violence, swastika, nazi symbols, modern clothing, modern objects, distorted
hands, extra fingers, cropped head
```

## 5. Prüfliste vor dem Einbau

- **Darstellung, keine Quelle:** Wirkt das Bild klar gemalt? Ein fotoähnliches Bild könnten Schülerinnen und
  Schüler für ein historisches Foto halten. Dann neu erzeugen.
- **Keine echte Person:** Das Gesicht darf niemandem ähneln, etwa Ebert, Liebknecht, Luxemburg, Groener oder Noske.
- **Keine Karikatur:** Keine Figur wird lächerlich oder bedrohlich dargestellt, besonders nicht Spartakus
  und Unternehmer. Keine stereotypen Gesichtszüge.
- **Keine Waffen, keine Symbole:** keine Hakenkreuze, keine lesbare Schrift auf Fahnen oder Mützenbändern.
- **Zeitgemäß:** Kleidung um 1918, keine modernen Dinge. Keine Pickelhaube: An der Front hatte sie seit 1916 der Stahlhelm ersetzt, für das Porträt eines Offiziers passt die Schirmmütze.
- **Wiedererkennbar:** Sieht die Figur in allen drei Stimmungen gleich aus (Kleidung, Hintergrund, Licht)?
- **Ausschnitt:** Ist der Kopf mittig und bleibt er ganz zu sehen, wenn man links und rechts je ein Viertel abdeckt?
