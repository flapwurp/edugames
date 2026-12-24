# Reactor Rescue – Design-Entscheidungen

**Fach / Gruppe:** Englisch, Klasse 8–9 · **Sozialform:** Paar, ein iPad pro Person
**Kompetenz:** dialogisches Sprechen (beschreiben, nachfragen, anweisen, aushandeln); Leseverstehen eines technischen Textes
**Grammatik:** Konditionalsätze – Typ 1 in den Anweisungen, Typ 3 nach einer Explosion; dazu unless, Passiv (Engineer)

## Spielprinzip
Info-Gap: Der **Operator** sieht den Raumschiff-Reaktor (Kabel, Hebel, Codeschloss, Typenschild), hat aber kein Handbuch.
Der **Expert** hat das Handbuch, sieht aber den Reaktor nicht. Rollenwechsel nach jedem Reaktor.

## Festgelegte Entscheidungen
- **Info-Gap strikt:** Das Handbuch beschreibt das Gerät nicht. Der Expert darf nicht zum Vorleser werden – bis zur richtigen Anweisung braucht es Beschreibung, Nachfragen und Kombinieren. Dass die fertige Anweisung am Ende vorgelesen wird, ist in Ordnung.
- **Handbuch knapp und tabellarisch**, wenig Fließtext. Bilder nur zur Erklärung von Begriffen (z. B. „hot wire“ mit rotem und gelbem Kabel), nie als Abbild des konkreten Reaktors.
- **Reihenfolge je Modul:** Anweisungen → Nachschlagetabelle → Begriffe.
- **Fachbegriffe bewusst begrenzt:** hot, cold, neutral, marked, plain, run a diagnostic, pulses, steady. Sonst einfaches Englisch (cut, top/bottom wire).
- **Unit-Codes** (K-12, R-20, C-9 …) verbinden Gerät und Handbuch; der Unit-Index enthält auch Baugruppen, die nicht verbaut sind.
- **Codeschloss** braucht Informationen aus anderen Modulen (z. B. erneuter TEST am Kabelmodul) – TEST bleibt deshalb nach dem Lösen bedienbar.
- **Keine Kurbel** o. ä. Mechaniken, bei denen der Expert den Bildschirm des Operators sehen müsste.
- **Fehler:** 3 erlaubt (Cadet, Engineer); nach der Explosion ein Typ-3-Satz mit der richtigen Lösung.
- **Synchronisation:** Bestätigungscode (3 Ziffern), der zugleich die Fehlerzahl überträgt.
- **Rahmung:** Raumschiff-Reaktor statt Bombe; Explosion als Comic-„KA-BOOM“.

## Level
| Level | Handbuch | Besonderheiten |
|---|---|---|
| Cadet | ein Modell (HELIOS), Begriffe im Modul, Glossar | 7 Min. |
| Engineer | zwei Modelle, zwei Tabellen je Modul, eigenes Begriffskapitel, Service-Bulletins | 8 Min., bis 6 Kabel, 4–5 Hebel |

## Offen / geplant
- Ob die Begriffe auch im Engineer-Level ans Ende des Moduls wandern (Rob entscheidet nach Test).
- Module Coolant (Einfüllstutzen) und Symbols (abstrakte Zeichen, ab Engineer), Level Chief Engineer.
- Regelvarianten für wiederholten Einsatz.

## Neues Handbuch in jedem Spiel (24.12.2026, von Claude selbstständig umgesetzt, mit Rob zu prüfen)
- Setzt den offenen Punkt „Regelvarianten für wiederholten Einsatz“ um: Tabellen (K-12, K-40, Table R, A, B, C) und die Reihenfolge der Code-Regeln werden aus dem Spielcode gemischt.
  Anweisungen A–H, Begriffe und Aufbau bleiben gleich. Sinnlose Kombinationen sind ausgeschlossen (`never` in `rules.js`). Abschalten: `newManualEveryGame: false`.
- Grafik: Reaktorkern wird mit Zeit und Fehlern heißer (blau → orange → rot), Weltraum-Hintergrund, Handbuch immer auf hellem Papier, Comic-Explosion.
