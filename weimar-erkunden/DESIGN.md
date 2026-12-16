# Weimar erkunden – Design-Entscheidungen

**Stand:** erster Entwurf, 16.12.2026. Noch nicht im Unterricht erprobt.

**Was es ist:** **kein Spiel**, sondern interaktives Unterrichtsmaterial für zwei Doppelstunden. Es folgt einer
klassischen Didaktik mit Leitfrage, Erarbeitung, Sicherung und Urteil, nutzt aber, was das iPad besser kann als das
Buch: Modelle zum Umschalten und Durchspielen, antippbare Verfassungsartikel, Begriffe zum Nachschlagen. Steht deshalb
**nicht** auf der Startseite und nicht in `games.js`. Erreichbar über `weimar-erkunden/` (Ordnername in
Kleinschreibung mit Bindestrich wie alle Ordner im Repo; Rob wollte „Weimar erkunden“).

**Fach / Gruppe:** Geschichte, Klasse 9 · **Sozialform:** Paare an einem iPad (vorgeschlagen, offen)
**Lehrplan:** IF 7 Weimarer Republik, UV 1 (Novemberrevolution, Weimarer Reichsverfassung)
- SK: Unterschiede zwischen parlamentarischer Demokratie und Rätesystem erläutern
- SK: an der WRV Kontinuität und Wandel erläutern
- UK: Handlungsspielräume und Verantwortung bei der Etablierung der Demokratie beurteilen (nur angerissen)
- Methode: Verfassungsschaubild
**Lehrwerk:** Cornelsen, S. 108 f. („Welche Staatsform für Deutschland?“) und S. 110 f. („Die politische Ordnung der
Weimarer Republik“)

## Entscheidungen von Rob (Dezember 2026)
- Die Weimar-Simulation ist nicht der richtige Weg; auch weitere Spielideen (Vorhersage, Zuordnung, Adventure,
  Planspiel) wurden verworfen. Zu viel Agency kostet Kontrolle über das, was gelernt wird.
- Stattdessen **klassischer Unterricht mit vollen technischen Möglichkeiten** (wie im Römerprojekt der 6er),
  gebaut auf den beiden Doppelseiten des Buchs.
- Schwerpunkt **staatstheoretisch**: wie ein Rätesystem und eine parlamentarische Demokratie funktionieren, dann
  Aufbau der Weimarer Verfassung. „Schwierigkeiten der jungen Demokratie“ dürfen vorkommen, sind aber nicht Hauptziel.
- Das Material der Simulation muss nicht vollständig wiederverwendet werden.
- **Grafikstil der Simulation** (angelehnt an Victoria 3) wird übernommen.

## Aufbau
Startseite mit zwei Karten, danach je eine Zeitleiste von Schritten. Jeder Schritt hat oben die Leitfrage,
unten eine feste Leiste (Zurück · Festhalten · Weiter). „Weiter“ wird erst frei, wenn der Schritt bearbeitet ist.

### Stunde 1 – Welche Staatsform für Deutschland? (`#staatsform`)
1. **9. November** – Scheidemann und Liebknecht (Buch M2/M3) nebeneinander; beide lesen.
2. **Wer wählt?** – acht erfundene Menschen von 1918 (Porträts aus der Simulation). Umschalter Rätesystem /
   parlamentarische Demokratie zeigt, wer jeweils mitbestimmen darf und warum.
3. **Aufbau** – animierte Pyramide Basisgruppe → Nationalrat (Buch M1) gegen eine einzige Wahl zum Parlament.
4. **Auftrag** – erfundene Streitfrage (Bergwerke in Gemeineigentum). Die SuS sind gleichzeitig Delegierte im
   Kreisrat (imperatives Mandat) und Abgeordnete (freies Mandat). Wer im Rat gegen den Auftrag stimmt, wird
   abberufen; wer im Parlament stur bleibt, findet keine Mehrheit. Beide Möglichkeiten ausprobieren.
5. **Gewalten** – Gewaltenteilung gegen Gewaltenbündelung im Rat.
6. **Tabelle** – Sicherung, druckbar.
7. **Urteil** – Rätekongress Dezember 1918: Positionen MSPD, USPD, Spartakusbund; dann was beschlossen wurde.

### Stunde 2 – Die politische Ordnung der Weimarer Republik (`#verfassung`)
1. **Weimar** – Wahl zur Nationalversammlung 1919 als Halbkreis; SuS suchen eine Mehrheit (≥ 212).
2. **Schaubild** – Verfassungsschaubild zum Antippen; jedes Organ zeigt seine Verbindungen und die Artikel im
   Wortlaut. Fünf Suchaufgaben.
3. **Wege** – drei Wege Schritt für Schritt: Gesetz, Kanzler (ernennen und stürzen), Notfall (Art. 48).
4. **1871 – 1919** – Umschalter Kaiserreich / Republik im selben Schaubild; sechs Tabellenzeilen als Wandel,
   Kontinuität oder beides einordnen (Buch Aufgabe 2a).
5. **Tabelle** – Sicherung, druckbar.
6. **Urteil** – „die demokratischste Demokratie der Welt“ (Buch Aufgabe 3) mit dem Fall „Kanzler ohne Mehrheit“
   (Aufgaben 4 und 5); Skala und kurze schriftliche Begründung (bleibt nur in `sessionStorage`).

## Leitlinien, wie sie hier umgesetzt sind
- **Festhalten:** je Schritt eine Frage mit genau einer richtigen Antwort. Falsche Antwort → Erklärung, was richtig
  wäre und warum, und der Knopf ist einige Sekunden gesperrt (spürbare Folge, keine Punkte).
- **Hilfen:** Begriffe im Text sind antippbar (höchstens drei Sätze), Glossar jederzeit über „Begriffe“.
- **Quellen:** Reden und Verfassungsartikel im Wortlaut mit Beleg, Kürzungen mit […]. Alles Erfundene ist als
  erfunden gekennzeichnet (Personen, Streitfrage). Die Modelle sind als Modelle gekennzeichnet
  („Ein Rätesystem gab es in Deutschland nie als fertigen Plan“).
- **Keine Daten:** nur `sessionStorage`, keine Verbindung nach außen.
- **Inhalte:** alles in `content.js`; Logik in `logik.js` (ohne DOM, getestet), Lage des Schaubilds in `layout.js`.

## Vor dem Einsatz am Buch prüfen
- Wortlaut Scheidemann und Liebknecht gegen Buch S. 109 (M2/M3); Belegangaben übernommen.
- Rätekongress: Abstimmung über den Antrag Däumig (344 : 98).
- Zitat „demokratischste Demokratie der Welt“: Zuschreibung an Eduard David und Beleg.
- 1871, Notfall: Art. 68 (Kriegszustand) – reicht die Vereinfachung?
- Wahlrecht des Offiziers im Rätesystem steht auf „offen“ (Soldatenräte) – so gewollt?

## Offene Fragen an Rob
- Paararbeit oder Einzelarbeit?
- Dekonstruktion: Soll am Ende eine Frage „Was zeigt ein Schaubild nicht?“ stehen, oder bleibt das im Unterricht?
- Soll das Material auf einer eigenen Übersichtsseite (wie das Römerprojekt) verlinkt werden?
