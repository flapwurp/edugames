# EduGames

Lernspiele für Englisch und Geschichte. Die ersten beiden sind Info-Gap-Spiele: Zwei Spieler:innen sitzen Rücken an Rücken,
jede Person sieht nur die Hälfte der Informationen – gelöst wird das Spiel nur durch Sprechen.

Läuft im Browser (iPad Safari), ohne Anmeldung, ohne Server, ohne Datenspeicherung.

**Live:** https://flapwurp.github.io/edugames/

| Spiel | Für | Inhalt |
|---|---|---|
| [Who is it?](who-is-it/) | Kl. 5–7 | Personen beschreiben (has got, is wearing), Fragen stellen; Team- und Versus-Modus |
| [Reactor Rescue](reactor-rescue/) | Kl. 8–9 | Bedienungsanleitung lesen, Konditionalsätze, präzise beschreiben und anweisen |
| [Front Page](front-page/) | Kl. 9 (Alpha) | Reporter und Redaktion prüfen gemeinsam Fakten (Zeugen, Foto, Listen, Gerüchte) und schreiben eine Titelseite: reported speech, according to, quality vs. popular newspaper, headlines |
| [Spot the Difference](spot-the-difference/) | Kl. 6 (Prototyp) | Zwei fast gleiche Bilder (Geburtstagsfeier, Park): beschreiben, fragen, widersprechen – there is/are, Präpositionen, Farben, Zahlen, present progressive |
| [Im Rhythmus des Nils](im-rhythmus-des-nils/) | Geschichte Kl. 6 | Einzelspiel (iPad quer): vier Jahre am Nil – Flut, Schlamm, Kalender, Arbeitskraft und Gesten, Schaduf, Deich, Vorräte, Berufe; Quellencheck und Urteil „Ein Geschenk des Nils?“ · [Grafik-Galerie](im-rhythmus-des-nils/galerie.html) |

## Werkzeuge (`tools/`)

Keine Lernspiele im Sinne der Leitlinien, sondern Unterrichtswerkzeuge für den Laptop an der digitalen Tafel. Sie stehen nicht auf der Startseite, sondern sind nur direkt erreichbar, z. B. https://flapwurp.github.io/edugames/tools/vocab-football/

| Werkzeug | Für | Inhalt |
|---|---|---|
| [Vocab Football](tools/vocab-football/) | Englisch Kl. 6 und 9 | Digitaler Vokabelfußball: zwei Teams schreiben an der Tafel, bei richtiger Antwort wird der Ball per Wischen Richtung Tor gespielt. Vokabellisten in `tools/vocab-football/content.js` oder spontan einfügen |

## Labor (`labor/`)

Technische Experimente für größere Spiele (Gerätecheck, Engine, Bilder, Effekte, Multiplayer, Ladezeit). Nicht für den Unterricht, nicht auf der Startseite, nur direkt erreichbar: https://flapwurp.github.io/edugames/labor/ – Im Labor (und nur dort) darf das Framework Phaser 4 genutzt werden: `labor/vendor/phaser.esm.min.js`.

| Schritt | Inhalt |
|---|---|
| [1 Gerätecheck](labor/01-geraetecheck/) | Was kann das Gerät: Grafik, Leistung (bewegte Figuren bei 60 fps), Touch, Ton, Speicher, Download-Rate |
| [2 Engine-Test](labor/02-engine/) | „Flussfahrt“ mit Phaser 4: Atlas, Animationen, Partikel, Kamera, Minikarte, Touch-Steuerung, Ton, Vollbild. Grafiken und Klänge erzeugt `labor/02-engine/werkzeug/atlas.py` |
| [3 Bilder im Spiel](labor/03-bilder/) | Echte Bilder: NASA-Satellitenbild als Karte, Gizeh-Panorama in Parallax-Ebenen, Menna-Malerei als Quelle mit Umzeichnung. Texte in `content.js`, Bildnachweise in `NACHWEISE.md`, Bildbearbeitung mit `werkzeug/bilder.py` |
| [5 Gizeh im Tageslauf](labor/05-effekte/) | Eigener WebGL-Shader (ohne Phaser) setzt die Foto-Ebenen aus Schritt 3 zusammen: Tageszeit, Licht, Schatten, Hitzeflimmern; Klangkulisse aus Web Audio (`ton.js`). Schritt 4 übersprungen, weil `content.js` schon Standard ist |
| [6 Zwei iPads, ein Raum](labor/06-multiplayer/) | Echtzeit über Supabase Realtime (Frankfurt), ohne Bibliothek direkt per WebSocket (`verbindung.js`): Raumcode, Anwesenheit, Fingerbewegungen, Verzögerungsmessung, automatisches Neuverbinden. Lokaler Test mit nachgebautem Server: `node labor/06-multiplayer/werkzeug/testserver.js 8787`, dann `?server=http://localhost:8787` |
| [8 Paare und Lehrer-Monitor](labor/08-klasse/) | Schatzsuche für Paare: Welt aus Klassencode + Paarnummer (`spiel.js`, `shared/random.js`), übertragen werden nur Züge; gleichzeitige Züge und Neuladen werden aufgelöst. Monitor hört 15 Paar-Kanäle über eine Verbindung (`realtime.js`), simulierte Testpaare 12–15 |

## So funktioniert das Zusammenspiel ohne Server

Spieler 1 startet ein Spiel und bekommt einen vierstelligen Code (die erste Ziffer ist das Level).
Spieler 2 gibt den Code ein. Beide Geräte erzeugen aus dem Code dieselbe Spielwelt und zeigen
jeweils ihre Hälfte. Am Ende einer Runde liest eine Person einen dreistelligen Bestätigungscode vor,
damit beide Geräte denselben Stand haben (`shared/sync.js`).

## Inhalte selbst ändern

- `games.js` – Kacheln der Startseite: Fach, Beschreibung, Klassenstufe, Spielerzahl, Minuten, Alpha/Beta, Vorschaubild
Texte, Redemittel, Zeiten und Level stehen jeweils in `content.js`:

- `who-is-it/content.js` – Level, Redemittel, Merkmale der Personen
- `reactor-rescue/content.js` – Level, Zeiten, Redemittel, Glossar
- `front-page/content.js` – Geschichten (Fakten, Zeugenaussagen, Listen, Artikelsätze), Zeitungen, Zeit, Redemittel, Glossar
- `spot-the-difference/content.js` – Level, Zeit, Zeitabzug für Fehltipps, Redemittel, Wörter für die Sätze in der Auflösung
- `tools/vocab-football/content.js` – Vokabellisten (Englisch ; Deutsch, eine Zeile pro Vokabel) und Torwart-Stärke
- `im-rhythmus-des-nils/content.js` – alle Texte, Zahlen (Ernte, Bedarf, Arbeitskraft und Kosten jeder Arbeit, Schaduf-Eimer, Dorfspeicher, Berufe), Merksätze, Quelle (Nilhymnus), Begriffe

Nur die Wörter zwischen den Anführungszeichen ändern, Kommas und Klammern stehen lassen.
Die Regeln im Reactor-Handbuch stehen in `reactor-rescue/rules.js`, weil jeder Regeltext
direkt neben dem Code steht, der ihn prüft.

## Aufbau

```
index.html            Startseite (Fachumschalter, Kacheln aus games.js)
games.js              Spiele auf der Startseite
scripts/thumbs.py     erzeugt die Vorschaubilder in shared/thumbs/ (Python, Playwright)
shared/               gemeinsamer Code (Zufall aus dem Spielcode, Sitzung, Sync, Dialoge, Schriften)
who-is-it/            app.js (Bildschirme) · people.js (Personen erzeugen/zeichnen) · content.js · style.css
reactor-rescue/       app.js (Bildschirme) · rules.js (Reaktor + Regeln) · manual.js (Handbuch) · content.js · style.css
front-page/           app.js (Bildschirme) · story.js (Fakten, Zeugen, Gerüchte aus dem Code, Schlagzeilen-Tipps) · scenes.js (Pressefotos) · content.js · style.css
spot-the-difference/  app.js (Bildschirme) · spot.js (Bilder und Unterschiede aus dem Code, Tippen prüfen, Sätze) · party.js / park.js (Szenen: Orte, Zeichnungen) · figures.js (Kinder, Tiere, Dinge) · content.js · style.css
im-rhythmus-des-nils/ app.js (Bildschirme) · gesture.js (Wischgesten) · sim.js (Ablauf, Ernte, Arbeitskraft, Versorgung) · scene.js (Querschnitt) · assets.js (Zeichnungen) · galerie.html · content.js
tools/vocab-football/ app.js (Bildschirme, Spielfeld, Wischen, Klänge) · match.js (Ablauf, Torschuss, Listen lesen) · content.js · style.css
tests/                automatische Prüfungen (z. B. „jeder Reaktor ist lösbar“)
```

## Lokal testen

```
npm test              # automatische Prüfungen (Node 20+)
npm run serve         # Seite unter http://localhost:8000 öffnen
```

Die Seiten müssen über einen Webserver geöffnet werden (nicht per Doppelklick), weil sie aus mehreren Dateien bestehen.
