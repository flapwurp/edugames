# Im Rhythmus des Nils 0.7 – Blender-Grafik (Test)

**Stand:** 14.12.2026. Neue Version **nur der Grafik**, zum Ausprobieren neben 0.6 (Rob: „Verändere nichts am
didaktischen Konzept, aber du darfst alles an der Grafik verändern“). 0.6 in `im-rhythmus-des-nils/` bleibt die
Fassung für den Unterricht. 0.7 steht nicht auf der Startseite; erreichbar unter `im-rhythmus-des-nils-v07/`.

**Unverändert (Test prüft das):** `sim.js`, `content.js`, `gesture.js`, `lehrer.js` sind dieselben Dateien wie in 0.6,
also gleicher Ablauf, gleiche Texte, Zahlen, Gesten, Merksätze, Quellencheck und Urteil. Ändert Rob dort etwas
in 0.6, muss es hier mitgezogen werden (`tests/im-rhythmus-des-nils-v07.test.js` schlägt sonst an).

**Neu in 0.7**
- **Diorama-Querschnitt aus Blender:** Das Niltal ist eine Scheibe mit sichtbarer Oberseite (18 px Tiefe) und
  Erdschichten im Schnitt (schwarzer Nilschlamm unter den Feldern, Sand, Kies, Fels). Die Vorderkante liegt genau
  auf dem alten Profil, deshalb stimmen Felder, Figuren und Tippflächen weiter.
- **Ferne Landschaft je Jahreszeit** (Nil, Felder, Palmenhaine, Wüstenklippen im Dunst): Achet dunstig, Peret
  grün und klar, Schemu gelb und heiß, Sirius-Morgen nachtblau.
- **Felder je Bodenzustand** als gerenderte Oberflächen: rissig-trocken, nasser glänzender Schlamm mit Pfützen,
  Furchen, Furchen mit Saatkörnern, Brache mit Stroh. Getreide in zwei Reihen (vorn und hinten) für Tiefe.
- **Gebäude und Pflanzen** als Blender-Sprites mit dunkelbrauner Kontur (passt zu den gezeichneten Figuren):
  Lehmziegelhaus (auch Rohbau und Ruine), Kuppelspeicher aufgeschnitten (Getreide zeichnet weiter das Spiel,
  damit die Füllung stimmt), Dorfspeicher, Deich, Erdwall, Feldhütte, Nilmesser, Dattelpalme, Papyrus.
- **Wasser:** Oberfläche als Streifen in die Tiefe, durchscheinende Schnittfläche, Wellen, Glitzern, Lichtstreifen;
  Flut trüb und schlammig. **Steigen und Fallen ist animiert**: Der Pegel wandert vom alten zum neuen Stand.
  Wechselt das Wasser dabei von Flut zu Nil (oder umgekehrt), geht die Farbe **allmählich** von trüb zu blau über,
  und der Schlick in der Flut verschwindet mit (Rob, 14.12.2026).
- **Felder werden erst nass, wenn das Wasser sie berührt** (Rob, 14.12.2026): Während der Pegel steigt, wechselt
  jedes Feld erst dann auf Schlamm, wenn die Wasserlinie seine Oberfläche erreicht; beim Fallen tauchen die Felder
  der Reihe nach als frischer Schlamm auf.
- **Bewegung:** Palmen und Papyrus wiegen sich, das Getreide neigt sich im Wind, Schleierwolken ziehen, ein
  Ibis-Schwarm fliegt vorbei, Sterne und Sirius funkeln. Alles aus, wenn das iPad „Bewegung reduzieren“ meldet.
- Licht der Tageszeit (Sirius-Morgen dunkel getönt), weiche Schatten unter den Figuren, Fries unter der Kopfleiste,
  Papyrus-Papier im Hintergrund, plastischere Knöpfe.
- **Menschen als Gliederpuppe aus Blender** (Rob: „die übrigen Texturen auch“): Oberarm, Unterarm mit Hand,
  Oberschenkel, Unterschenkel mit Fuß (je Hautton, abgewandte Seite etwas dunkler), Rumpf im Leinengewand, Schurz
  (stehend/sitzend) und Kopf mit Hals und Haar (Perücke oder kurz) sind einzelne Bilder, deren Ankerpunkt im Gelenk
  liegt. `person()` setzt sie mit denselben Posen und Gelenkwinkeln wie 0.6 zusammen und dreht sie nur, darum
  bleiben alle Posen, Gesten und Requisiten-Positionen gleich. Licht kommt fast von vorn, damit gedrehte Glieder
  stimmig aussehen. Schärpe und kleine Werkzeuge (Sichel, Hacke, Seil, Saatbeutel …) bleiben gezeichnet.
- **Rind** (gefleckt und dunkel), **Schaduf** (Gestell, schwenkbarer Balken mit Lehmklumpen, Eimer, Trog),
  **Grenzstein** (stehend und umgestürzt), **Töpferscheibe und Krüge, Webrahmen, Kornsäcke, Körbe** ebenfalls aus
  Blender. Der Schaduf-Balken und der Eimer sind eigene Teile, damit die Geste sie weiter bewegt.
- Gezeichnet (SVG) bleiben: Getreide und Pflanzen auf den Feldern (Hunderte, zufällig verteilt), Pflug und Joch,
  Körbe beim Ziehen, Symbole und Bedienelemente.
- **Überlagerungen bereinigt:** Deich als Erdwall mit runden Schultern und Erdschichten im Schnitt (statt Ziegelturm),
  nur oberhalb des Geländes sichtbar; Dorfhäuser gestaffelt statt ineinander; Schlamm-Felder brauner.

**Technik:** Bilder liegen als WebP in `img/` (zusammen ca. 0,8 MB), erzeugt mit den Skripten in
`scripts/nil-blender/` (Anleitung dort). Kein externer Request, kein Build-Schritt im Spiel.

**Offen für Rob:** Gefällt der Stil? Ist alles noch so klar lesbar wie in 0.6 (besonders Wasserstand am
Nilmesser, Felder unter Wasser, Bodenzustände)? Auf dem Schul-iPad testen (Flüssigkeit der Animationen).
Wenn ja: 0.6 nach `archiv/nil-v0.6` und 0.7 an ihre Stelle. Die Galerie (`galerie.html`) zeigt die neuen
Bausteine, schneidet einige Kacheln aber knapp ab.

---

# Im Rhythmus des Nils – Design-Entscheidungen

**Stand:** Version 0.6, Fassung für den ersten Einsatz in der 6e (6.11.2026). Grafik von Rob abgenommen (`galerie.html`).
Ältere Versionen sind nicht mehr öffentlich spielbar; ihr Code liegt in den Branches `archiv/nil-v0.1` bis `archiv/nil-v0.5`.

**Fach / Gruppe:** Geschichte, Klasse 6 (Pilot: 6e) · **Sozialform:** Einzelarbeit, ein iPad pro Person, quer
**Leitfrage:** Das alte Ägypten – ein Geschenk des Nils?
**Kompetenz:** SK – den Einfluss naturgegebener Voraussetzungen auf die Entstehung der Hochkultur Ägyptens erklären;
UK3 – historisches Handeln unter Berücksichtigung von Handlungsspielräumen beurteilen; Quelle und eigene Erfahrung unterscheiden
**Platz in der Reihe:** ersetzt Forum Geschichte 6, S. 44–45 („Das alte Ägypten – ein Geschenk des Nils?“); Einstieg in
Ägypten, danach Merkmale einer Hochkultur und Stationenlernen.
**Dauer:** Ziel 20–25 Min. – beim Einsatz in der 6e messen · Bedienoberfläche auf Deutsch

## Sachwissen am Ende (von Rob festgelegt)
1. Der Nil steigt vier Monate lang deutlich an.
2. Danach bleibt fruchtbarer Schlamm zurück; er wird untergepflügt, es wird gesät (vereinfacht: Getreide),
   vier Monate später wird geerntet.
3. Danach liegen die Felder vier Monate brach; man widmet sich anderen Aufgaben.
4. Dieser Rhythmus führte zum Kalender: drei Jahreszeiten zu je vier Monaten.
5. Die Flut war unsicher: zu stark → Zerstörung, zu schwach → Versorgungsprobleme.
6. Als Antwort entstanden Dörfer: Schutz vor Überflutung; Vorräte anlegen und verteilen; daraus Arbeitsteilung
   und neue Berufe.

Zusätzlich (Rob): Der Nil schenkt Wasser und Schlamm, aber nicht die Arbeit – jede Arbeit kostet Arbeitskraft.

## Spielprinzip
Querschnitt durch das Niltal: links der Nil mit Nilmesser, nach rechts ansteigend drei Felder (Ufer, Mitte, oben),
dann der Hof bzw. ab Jahr 3 das Dorf hinter dem Deich, dahinter die Wüste. Wasserstand, Schlamm, Pflanzen und Vorrat
sind direkt sichtbar. Oben das Kalenderband (Achet, Peret, Schemu – ägyptischer Name, deutsche Übersetzung darunter),
unten Text und Knöpfe links, Vorrat, Arbeitskraft und neue Merksätze rechts.

Vier Jahre, **kein Zufall** – alle Kinder spielen dieselbe Abfolge (Rob):

| Jahr | Flut | Lernschritt |
|---|---|---|
| 1 | gut | **Rhythmus** – Sirius, Flut, Schlamm, Aussaat, Ernte, Brache; der Kalender entsteht; Arbeit kostet Kraft |
| 2 | **zu niedrig** | **Unsicherheit** – nur das Uferfeld wird nass, Schaduf als mühsame Hilfe, Hunger droht; danach Dorfbau |
| 3 | **zu hoch** | **Das Dorf als Antwort** – Deich hält, Grenzsteine fort (Streit), späte kleine Ernte, Dorfspeicher hilft |
| 4 | gut | **Arbeitsteilung** – ein Beruf in der Familie; Vergleich mit Jahr 1 bei gleicher Flut |

Reihenfolge begründet: Jahr 2 zeigt die schleichende Gefahr (Hunger), die eine Familie allein nicht auffängt; Jahr 3 die
dramatische (Zerstörung) – und dass das Dorf beides auffängt. Jahr 4 zeigt, was die Arbeitsteilung bringt.

## Ablauf
Jedes Jahr: **Sirius** → **Achet** (vier Monate, Wasser steigt Monat für Monat am Nilmesser) → **Peret** (Felder
bestellen, Wachstum; vier Monate nach der Aussaat ist das Getreide reif) → **Schemu** (Ernte, „Reicht es für ein Jahr?“, Trockenzeit) → Jahresende.

- **Jahr 1:** Alle drei Felder überschwemmt, der Hof bleibt trocken. Je Feld: Grenzstein aufrichten, pflügen, säen;
  dann ernten. Trockenzeit: Körbe flechten und tauschen (Rob: zeigt, dass die Menschen in der Trockenzeit anderen
  Arbeiten nachgehen).
- **Jahr 2:** Höchststand unter der Marke, nur das Uferfeld wird nass. Entscheidung **Schaduf bauen oder nicht**; mit
  Schaduf Eimer für Eimer auf das mittlere Feld (ab 3 Eimern kleine, ab 6 volle Ernte). Das obere Feld bleibt trocken.
  Danach **„Die Familien beraten“** und **Dorfbau in einem Durchgang**: Deich, Häuser, Dorfspeicher bauen und füllen.
  Die Familie arbeitet mit, bis ihre Arbeitskraft aufgebraucht ist; wer viel geschöpft hat, trägt weniger bei – die
  anderen gleichen das aus. Das Dorf wird immer fertig. Beitrag zum Dorfspeicher nur, wenn Getreide übrig ist.
- **Jahr 3:** Wasser bis an die Deichkrone, gestrichelt die Höhe ohne Deich; die Feldhütte wird fortgerissen, das Dorf
  bleibt trocken. Wasser steht zwei Monate länger: späte Aussaat, kurze Halme. Alle Grenzsteine sind fort – **Streit
  mit den Nachbarn**, man misst selbst nach (das erlebte Problem begründet später den Landvermesser). Der Dorfspeicher
  versorgt alle, die zu wenig haben. Trockenzeit: Deich ausbessern (Pflicht, geht vor), dann Körbe. Ende: „Gemeinsam
  überstanden“.
- **Jahr 4:** Gute Flut wie in Jahr 1. Noch in Achet (Felder unter Wasser) **beraten die Familien über Berufe**; alle
  vier sind zu sehen, die Beschreibung jedes Berufs knüpft an das an, was in Jahr 3 viel Kraft gekostet hat.
  Nach der Wahl ist der eigene markiert. Der Vorteil wird im Lauf des Jahres sichtbar.
- **Bilanz** → **Quellencheck (Nilhymnus)** → **Urteil mit Satzgeländer** → optional **Denkanstoß** für Schnelle.

Tausch von Körben nur in Jahr 1, 3 und 4 – nach der schlechten Flut in Jahr 2 hat niemand Getreide zum Tauschen.
Kürzen, falls zu lang: zuerst die Monate in Achet zusammenfassen, nie die Quellenarbeit.

## Arbeitskraft
- **Balken ohne Zahlen** (Rob: Zahlen waren „zu excelig“). Die Länge zeigt linear die verbleibende Arbeitskraft; der
  schraffierte Teil mit Sichel am Ende ist die Kraft für die Ernte der Felder, die in diesem Jahr noch geerntet werden.
  Ein Feld kann man nur beginnen, wenn die Kraft bis zur Ernte reicht. Während der Flut erholt sich die Familie, der
  Balken ist zu Jahresbeginn wieder voll.
- Begriff **„Arbeitskraft“**; „Zeit“ als Alternative im Hinterkopf behalten (Rob).
- **Gesten statt Tippen, ohne Zeitdruck** (`gesture.js`): Grenzstein = nach oben wischen · Grenze neu festlegen =
  Messseil ziehen · pflügen = Gespann über das Feld ziehen · säen = hin und her · ernten = mit der Sichel durch die
  Halme · Schaduf = Seil ziehen und loslassen · Deich/Häuser/Speicher = Korb vom Haufen ans Ziel ziehen · Körbe
  flechten = Zickzack. Abbrechen ist erlaubt, der Fortschritt bleibt. Antippen zeigt nur einen Hinweis; Enter erledigt
  die Arbeit (Barrierefreiheit). Auf den Schul-iPads in Safari getestet (Rob).
- **Kein Fischfang** (Rob: führt vom Lernziel weg).

## Verlieren (Option C, Rob)
- **Hunger schwächt:** Je Sack, der im Vorjahr fehlte, startet das nächste Jahr mit weniger Arbeitskraft
  (`NUM.hungerSchwaeche`); Hinweis beim Sirius. Geschwächt in Jahr 3 reicht es noch für die Felder, für Deich und Körbe
  bleibt wenig („Die Nachbarn bessern den Deich für euch mit aus“). Am Ende von Jahr 4 fehlt dann ein Sack.
- **Schwerer Hunger kostet den Hof:** Fehlen in Jahr 2 mindestens `NUM.hofVerlassen` (4) Säcke, muss die Familie den
  Hof verlassen – mit den jetzigen Zahlen nur ohne Schaduf und mit höchstens einem Korb in Jahr 1. Der Bildschirm nennt
  die Gründe. Weiter nur mit „Noch einmal ab der Trockenzeit in Jahr 1“ (kein Überspringen, sonst fehlen Deich,
  Dorfspeicher und Berufe).

## Berufe (Jahr 4)
Jede Familie stellt **einen** Beruf, der **einen** gleich großen Vorteil bringt (+3 Säcke), damit der Vergleich in der
Klasse offen bleibt. Berufe werden immer mit dem Bedarf des Dorfes begründet – keine Gleichung „mehr Getreide = mehr Berufe“.

| Beruf | Vorteil in Jahr 4 | sichtbar als |
|---|---|---|
| Töpfer | Krüge aus Nilschlamm, beim Händler gegen 3 Säcke getauscht | Buchung im Speicher |
| Weberin | Leinen gegen Kupfersicheln: Ernten kostet weniger Kraft, übrige Kraft → Körbe | Kupfersichel bei der Ernte |
| Landvermesser | misst nach der Flut aus und setzt die Grenzsteine: kein Streit, keine Kraft dafür → Körbe | Steine stehen schon |
| Speicherverwalter | misst, schreibt auf, verteilt gerecht, hält den Speicher bereit; Lohn aus dem Dorfspeicher: 3 Säcke | Buchung „Lohn“ |

Landvermesser ohne Kanalbau (Rob). Speicherverwalter als bezahlte Verwaltungsarbeit (Umverteilung aus dem Speicher) –
von Rob abgenommen (6.11.2026).

## Zahlen (versteckt, `content.js` → `NUM`)
Bedarf 10 Säcke je Jahr; Arbeitskraft 48. Kosten: Grenzstein 3, Grenze nach Hochwasser 4, pflügen 4, säen 2, ernten 4
(Kupfersichel 1), Schaduf bauen 4, Eimer 2, Korb 3 (= 1 Sack), Deich ausbessern 2. Ertrag je Feld: gut 4, Uferfeld
in Jahr 2 3, mittleres Feld mit Schaduf 2 (3 Eimer) bzw. 4 (6 Eimer), spät in Jahr 3 3. Dorfspeicher hilft in Jahr 3
mit bis zu 8 Säcken.

Wege (geprüft mit `simulate()` in `tests/im-rhythmus-des-nils.test.js`): Jahr 1 3 Körbe; Jahr 2 ohne Schaduf Hunger
(2 Säcke fehlen), mit 3 Eimern gerade so, mit 6 Eimern gerade so + 1 Sack Beitrag; Jahr 3 Dorfspeicher hilft bzw.
gerade so; Jahr 4 mit jedem Beruf 9 Säcke am Ende (ohne Beruf wären es 6). Werte nach dem ersten Einsatz anpassen.

## Merksätze (Papyrusrolle)
Jeder Punkt des Sachwissens wird an einer festen Stelle erlebt; danach erscheint ein Merksatz auf der Papyrusrolle
(jederzeit aufrufbar, in der Bilanz vollständig). Texte in `content.js` → `MERKSAETZE`.

| Merksatz | erscheint |
|---|---|
| steigt | J1, Höchststand in Achet |
| schlamm, kraft | J1 nach der Ernte |
| brache | J1, Trockenzeit |
| kalender | J1, Ende der Trockenzeit |
| niedrig | J2 nach der Ernte |
| hoch, deich | J3, Höchststand in Achet |
| vorrat | J3 nach der Ernte |
| berufe | J4, Berufswahl |
| teilung | J4, Trockenzeit |

## Festgelegte Entscheidungen
- **Reflexion im Spiel (Ausnahme von der Grundregel):** Bilanz, Quellencheck und Satzgeländer gehören ins Spiel.
  **Keine Tastatureingabe:** Das Urteil wird im Heft formuliert.
- **Bilanz:** Tabelle über alle vier Jahre (Flut, Ernte, gestapelter Kraftbalken je Jahr, Hilfe, Ergebnis, Vorrat)
  und der Vergleich Jahr 1 – Jahr 4 (gleiche Flut, Unterschied = Beruf).
- **Dekonstruktion:** im Unterrichtsgespräch. Im Spiel nur ein Impuls für Schnelle („Das Spiel ist eine Darstellung“)
  mit Denkanstößen zum Aufklappen: Dauer der Dorf- und Berufsentstehung (viele Generationen statt vier Jahre),
  Schaduf erst etwa ab 2000 v. Chr. (Angabe Rob), Landbesitz, Vorhersage der Flut, gleichbleibende Arbeitskraft.
- **Schaduf bleibt** (Rob): zeigt die Innovation; im Profil gezeichnet, bei der Arbeit animiert.
- **Getreide** in Säcken im aufgeschnittenen Kuppelspeicher; jede Änderung als Buchung sichtbar. Start mit leerem Speicher.
- **Familie:** vier Figuren ohne feste Geschlechterrollen; alle arbeiten auf dem Feld. Ernte immer mit derselben Figur.
- **Kein Staat, keine Abgaben, kein Saatgut-Posten.**
- **Dorfgründung** ist gemeinsames Bauen, keine Entscheidung – so lernen alle dasselbe über Schutz und Vorräte.
- **Grafik:** eigene SVGs, einheitlicher flächiger Stil, Querschnitt. Berufe in einer eigenen Nahansicht des Dorfes.
- **Querformat** (Rob). Hochkant funktioniert es auch, mit Hinweis „quer halten“. Kein Doppeltipp-Zoom.
- **Pause** jederzeit; Zustand nur in `sessionStorage`.
- **Vollbild** (Rob, 6.11.2026): Knopf rechts in der Kopfzeile, weil auf dem iPad sonst die Safari-Leiste den unteren
  Rand verdeckt. Nutzt die Fullscreen-API und erscheint nur, wenn der Browser sie kann; Safari zeigt im Vollbild oben links ein ✕ zum Beenden.

## Quelle: der große Nilhymnus
Im Spiel heißt sie „Der große Nilhymnus“ (Titel im TLA), nicht „M3“ – die Buchzählung ergibt außerhalb des Buches
keinen Sinn, und die Übersetzung ist nicht die aus dem Buch (Rob, 6.11.2026).

Großer Nilhymnus (Lied auf Hapi, den Gott der Nilflut), 2. Jahrtausend v. Chr. Verwendet wird die Übersetzung von
Peter Dils im **Thesaurus Linguae Aegyptiae** (Text-ID PMARXRST45A6PL4SDWQ7URKABI, Korpus-Ausgabe 20, Zugriff 6.11.2026),
Lizenz CC BY-SA 4.0 – von Rob ausgewählt (6.11.2026). Die Schulbuchfassung nach Assmann (1975) wird **nicht** verwendet
(urheberrechtlich geschützt, Repo und Seite sind öffentlich).

Auszug in derselben Auswahl wie im Schulbuch: Verse 2, 7–8, 9, 15, 26–27, 59 (Zählung nach van der Plas wie im TLA).
Bearbeitung, in der Angabe vermerkt: Auslassungen mit […]; die Klammerzeichen { } und 〈 〉 (Tilgungen und Ergänzungen
der Herausgeber) weggelassen, die Wörter darin bleiben stehen – außer in Vers 7, wo die getilgte Lesart „auf der Fahrt
nach Süden zu dem Kataraktengebiet“ als Auslassung […] erscheint. Bei Varianten („oder: …“, Schrägstrich) ist eine
ausgewählt (Rob: liest sich sonst holprig) – Vers 7 „Zugvögel“, Vers 9 „weich“ und „verarmt“ (passt zur Aussage
„werden die Menschen arm“), Vers 15 „alles Gute“, Vers 59 „Langhornrinder“. Übrige runde Klammern bleiben unverändert.

## Quellencheck
Aussagen in zufälliger Reihenfolge per Ziehen oder Antippen an die passende Stelle im Lied oder in das Feld „Steht nicht
im Lied – das zeigt nur mein Spiel“. Falsche Zuordnung → Tipp, Karte bleibt liegen.
**Sagt die Quelle:** Leben, Nahrung, Regelmäßigkeit, Not bei schwacher Flut, Verehrung als Gott ·
**Belegt die Quelle nicht:** Arbeit der Menschen, Gefahr einer zu hohen Flut, Dörfer und Deiche.

Abschnitte mit zugeordneter Aussage sind hellgrün hinterlegt. Die rechte Spalte (Aussagen in zwei Spalten, Feld „Steht
nicht im Lied“ ohne Erklärungen) muss in die sichtbare Höhe passen – sonst ist das untere Feld auf dem iPad nicht
erreichbar, weil man auf den Karten nicht scrollen kann (Rob, 6.11.2026). Sind alle Aussagen zugeordnet, erscheint
der Denkanstoß zur Quellenkritik als Fenster („Moment mal!“, `QUELLTEXT.denk`): Warum fehlt die Arbeit der Menschen?
Was für ein Text ist das, wen spricht er an, was soll er bewirken? „Weiter“ scrollt zur Zusammenfassung. Sicherung
im Heft: später entscheiden.

## Urteil (Rob, 6.11.2026)
**Formulierung (Rob, 7.11.2026):** wie bei Herodot und im Buch – **Ägypten ist das Geschenk, der Nil der Schenkende.**
Überall „Das alte Ägypten – ein Geschenk des Nils?“ bzw. „Ägypten war (nur zum Teil) ein Geschenk des Nils“, nie
„Der Nil war ein Geschenk“. Nur die Hymnus-Zeile lobt den Nil selbst.

Ziel: ein klares historisches Sachurteil zur Leitfrage. Satzgeländer **Einerseits / Andererseits / Insgesamt**; zu
jeder Zeile wählen die SuS einen **Stichpunkt** (keine fertigen Nebensätze) und schreiben die Sätze selbst ins Heft.

| Zeile | Liste (`content.js` → `BELEGE`) |
|---|---|
| Einerseits war Ägypten ein Geschenk des Nils. Im Spiel zeigt sich das daran, dass … | `pro`: nur, was für „Geschenk“ spricht (Schlamm, Ernte Jahr 1, gute Flut) |
| Auch im Nilhymnus wird der Nil gelobt: … | `quelle`: nur Lob aus dem Hymnus |
| Andererseits … | `contra`: Arbeitskraft, Jahr 2 und 3, Schaduf (nur wenn gebaut), Hunger oder knappe Ernte (je nach Weg), Armut im Hymnus |
| Insgesamt war Ägypten … | `fazit`: genau zwei Ergebnisse – „ein Geschenk des Nils“ oder „nur zum Teil ein Geschenk des Nils“ (darunter fallen unsichere Flut und dass es die Ernte erst durch Arbeit und Dorfgemeinschaft gab) |

Jede Liste hat genau eine Aufgabe, deshalb ergibt jede Kombination ein stimmiges Urteil (auf dem Schaduf-Weg 108,
ohne Schaduf 90 – alle im Browser durchgeklickt; Test in `tests/im-rhythmus-des-nils.test.js`). Welche Spiel-Stichpunkte
erscheinen, bestimmt `urteilListen` in `sim.js`. Nicht im Urteil: „Lied = Gebet“ (steht im Quellencheck), Deich,
Speicher und Berufe als Einzelbelege (stecken im Ergebnis „nur zum Teil“).

## Abdeckung des Verfassertexts S. 44–45
| Inhalt im Buch | im Spiel |
|---|---|
| Nilschwemme, Schlamm, fruchtbares Land | J1 Achet/Peret |
| Anbau, Land liegt brach | J1 Peret/Schemu |
| Kalender, Sirius | Kalenderband, Sirius zu Jahresbeginn |
| Flut zu hoch / zu niedrig, Hungersnot | J2, J3 |
| Deiche, Dämme als Gemeinschaftsarbeit | J2 Dorfbau, J3 Deich ausbessern |
| Schaduf (M2) | J2 |
| Vorräte in Speichern für schlechte Jahre | J1–J3 |
| Arbeitsteilung, Handwerk, Landvermesser | J3 Streit um Grenzen, J4 Berufe und ihre Vorteile |
| Händler (Tausch) | J4: Krüge gegen Getreide, Leinen gegen Kupfersicheln |
| Tempel- und Pyramidenbau, Mathematiker | nicht im Spiel – Unterrichtsgespräch bzw. Stationen |

## Lehrerkonsole (Rob, 6.11.2026)
Zum Prüfen ohne Durchspielen: Adresse mit `#lehrer` aufrufen, Passwort eingeben (`lehrer.js`, im Code steht nur der
SHA-256-Wert; kein echter Schutz, soll nur Kinder fernhalten). Danach bleibt unten links „Lehrkraft“, bis der Tab zu ist.
Ein Sprung startet ein neues Spiel und spielt es mit den normalen Regeln bis zur Stelle vor (`jumpTo` in `app.js`).
Der „Weg“ legt fest, wie vorgespielt wird (Körbe in Jahr 1, Schaduf, Eimer, Beruf); „Hof verlassen“ nimmt immer den
Verlierer-Weg. Neue Phasen müssen in `autoStep` (app.js) und in `ZIELE` (lehrer.js) ergänzt werden.

## Offen
- Spieldauer und Werte nach dem ersten Einsatz in der 6e anpassen.
