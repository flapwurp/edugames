# Front Page – Design-Entscheidungen

**Stand:** Alpha (24.12.2026), von Claude ohne Rückfragen entworfen und gebaut (Rob: „autonom“). Alle Punkte unten sind **Vorschläge, mit Rob zu prüfen**. Noch nicht auf dem iPad und nicht im Unterricht erprobt.

**Fach / Gruppe:** Englisch, Klasse 9 · **Sozialform:** Paar, ein iPad pro Person, Rücken an Rücken
**Platz in der Reihe:** Green Line 5, Text and media smart 1 (Dealing with news reports); auch als Übung vor der Klassenarbeit oder später bei Unit 2 (news report)
**Kompetenz:** Informationen mündlich weitergeben (reported speech, *according to*), Aussagen vergleichen, Gerüchte und unzuverlässige Zeugen erkennen; Merkmale von quality und popular newspaper anwenden; Schlagzeilen schreiben
**Dauer:** 2 Geschichten, zusammen ca. 20–25 Minuten (geschätzt)

## Spielprinzip
1. **Fakten prüfen (Info-Gap):** Die **Reporter**-Seite hat ein Foto und Aussagen von Augenzeugen, die **Editor**-Seite Fahrpläne, Listen und Berichte.
   Jeder Fakt (Wer? Wann? Wie viele/Wo? Warum? Was danach?) ergibt sich nur aus beidem zusammen: „Die Fähre nach Santa Cruz legte gerade ab“ + Fahrplan = Uhrzeit.
   Dazu kommen Gerüchte (Hörensagen, Social-Media-Posts), die direkt eine falsche Antwort nennen.
2. **Schreiben (Info-Gap umgekehrt):** Reporter weiß, für welche Zeitung geschrieben wird und wie sie klingt, Editor kennt die Fakten. Beide wählen für je zwei Teile
   den passenden Satz: einer stimmt, einer hat den falschen Stil, einer den falschen Fakt.
3. **Titelseite:** Beide schreiben eine eigene Schlagzeile (mit Tipps, nicht bewertet), vergleichen sie und einigen sich.

**Grundkriterium:** Aussagen vergleichen und weitergeben ist hier selbst die Spielmechanik; ohne Sprechen lässt sich kein Fakt erschließen (Test „info gap“).

## Entscheidungen
- **Level ändern Hilfen und Anspruch:** „Local news“ mit Fragetipps und nur verlässlichen Zeugen; „Breaking news“ mit zwei Widersprüchen, die sich über die Polizeinotizen auflösen, Tipps nur auf Wunsch (kostenlos).
- **Fehler:** Der *fact checker* sagt, welche Fakten falsch sind (−1 Stern). Beim dritten Nein oder nach Ablauf der Zeit wird aufgelöst. Danach steht zu jedem Fakt, wie man darauf kommen konnte.
- **Synchronisation:** ein *print code* (3 Ziffern, überträgt die Zahl der Fehlversuche) über `shared/sync.js`.
- **Varianten:** vier Geschichten; Zuordnung, Zeugen, Gerüchte und Zeitungstyp kommen aus dem Spielcode. Pro Spiel zwei verschiedene Geschichten und beide Zeitungstypen.
- **Themen:** Kalifornien (passend zu Unit 1), alles frei erfunden, niemand wird verletzt, keine echten Personen, Filme oder Zeitungen. Amerikanisches Englisch.
- **Reflexion:** nicht im Spiel. Möglicher Anschluss: vollständigen news report ins Heft schreiben oder Schlagzeilen im Plenum vergleichen.

## Offen
- Dauer und Schwierigkeit nach dem ersten Einsatz anpassen (`seconds` in `content.js`).
- Weitere Geschichten (z. B. Australien zu Unit 2): neuer Block in `content.js` plus Bild in `scenes.js`.
