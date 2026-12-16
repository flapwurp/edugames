/* Weimar-Simulation – Inhalte Phase 1 (Lagetisch). Nur Daten, ohne Programmierkenntnisse änderbar.

   PROTOTYP: Die Richtungen der Wirkungen stammen aus dem Ereigniskatalog (Ereigniskatalog/Lagetisch, Dez. 2026).
   Die STÄRKEN sind Platzhalter, bis die Wirkungstabelle steht. Sie dienen nur dazu, das Spielgefühl zu testen.

   Wirkung: Kürzel → Stufe von -2 bis +2.
   furcht (bei Lagemeldungen): erhöht die Furcht vor einem Umsturz von links um so viele Stufen (siehe FURCHT).
     Akteure: msp, usp, spa, off, sol, gew, unt, mit
     Werte:   V (Versorgung), O (Ordnung), L (Legitimation), E (Einheit der Arbeiterbewegung), Vw (Verwaltung)
   Regler: name (lang), kurzname (auf dem Schieberegler, sonst name), kurz (Beschriftung der Stufen).
   Texte: [[Begriff]] oder [[Begriff|angezeigtes Wort]] wird unterstrichelt und erklärt (Eintrag in GLOSSAR).
   beleg: Arbeitsnotiz, erscheint nicht im Spiel. „prüfen“ = noch nicht am Original geprüft. */

export const AKTEURE = [
  { id: "msp", name: "MSPD-Basis", interesse: "Ordnung, ein gewähltes Parlament. Die Nationalversammlung soll über den neuen Staat entscheiden." },
  { id: "usp", name: "USPD", interesse: "Den Staat umbauen, bevor gewählt wird. Die Räte sollen stark sein." },
  { id: "spa", name: "Spartakus und Linksradikale", interesse: "Eine Räterepublik. Sie lehnen die Nationalversammlung ab. Sie sind wenige, aber viele fürchten sie." },
  { id: "off", name: "Offiziere", interesse: "Befehlsgewalt behalten, Ruhe und Ordnung, Kampf gegen die Linksradikalen." },
  { id: "sol", name: "Soldaten und Matrosen", interesse: "Sold, schnelle Entlassung, Mitsprache statt Drill." },
  { id: "gew", name: "Gewerkschaften", interesse: "Anerkennung, Achtstundentag, Arbeit für die Heimkehrer." },
  { id: "unt", name: "Unternehmer", interesse: "Ihr Eigentum behalten. Keine Sozialisierung." },
  { id: "mit", name: "Bürgerliche Mitte", interesse: "Ein gewähltes Parlament und ein Rechtsstaat (DDP, Zentrum)." }
];

export const WERTE = [
  { id: "V", name: "Versorgung", text: "Lebensmittel, Kohle und Arbeit für die Heimkehrer." },
  { id: "O", name: "Ordnung", text: "Wie viel Gewalt gibt es auf der Straße?" },
  { id: "L", name: "Legitimation", text: "Mit welchem Recht regiert ihr? Gewählt hat euch niemand." },
  { id: "E", name: "Einheit", text: "Halten die Arbeiterparteien MSPD und USPD noch zusammen?" },
  { id: "Vw", name: "Verwaltung", text: "Arbeiten die Ämter und Ministerien noch für euch?" }
];

export const START = {
  akteure: { msp: 60, usp: 55, spa: 45, off: 50, sol: 50, gew: 55, unt: 45, mit: 45 },
  werte: { V: 35, O: 50, L: 35, E: 60, Vw: 60 }
};

export const AUSGANGSLAGE = {
  titel: "Berlin, November 1918",
  absaetze: [
    "Der Kaiser hat abgedankt, die Republik ist ausgerufen. Ihr seid der [[Rat der Volksbeauftragten]]: drei Mitglieder der [[MSPD]], drei der [[USPD]]. Gewählt hat euch niemand.",
    "Der Krieg ist verloren. Millionen Soldaten kommen nach Hause und brauchen Arbeit. Die [[Seeblockade]] läuft weiter, Lebensmittel und Kohle sind knapp.",
    "Die Beamten in den Ministerien arbeiten weiter, die Offiziere führen weiter das Heer. Eine eigene Truppe habt ihr nicht.",
    "Euer Auftrag: einen neuen Staat einrichten. Wie er aussehen soll, ist offen. Ihr habt drei Monate bis zur Wahl."
  ]
};

/* ---------- Baustellen mit Reglern ---------- */
export const BAUSTELLEN = [
  { id: "b1", titel: "Wer soll entscheiden?",
    regler: [
      { id: "raete", name: "Macht der Räte", start: 1, kurz: ["beratend", "kontrol\u00adlieren", "regieren"], stufen: [
        { text: "Räte nur beratend", wirkung: { mit: 1, off: 1, unt: 1, usp: -1, spa: -2, sol: -1 } },
        { text: "Räte kontrollieren die Regierung", wirkung: { usp: 1, sol: 1, mit: -1, off: -1 } },
        { text: "Räte regieren", wirkung: { spa: 2, usp: 1, mit: -2, off: -2, unt: -2, Vw: -1 } }
      ] },
      { id: "wahl", name: "Wahltermin", start: 0, kurz: ["bald", "später"], stufen: [
        { text: "bald wählen", wirkung: { mit: 1, msp: 1, usp: -1, L: 1 } },
        { text: "später wählen", wirkung: { usp: 1, spa: 1, mit: -1, off: -1 } }
      ] }
    ] },
  { id: "b2", titel: "Wer hat die Waffen?",
    regler: [
      { id: "offiziere", name: "Umgang mit den alten Offizieren", kurzname: "Alte Offiziere", start: 1, kurz: ["zusammen\u00adarbeiten", "kontrol\u00adlieren", "ablösen"], stufen: [
        { text: "eng zusammenarbeiten", wirkung: { off: 2, Vw: 1, usp: -1, spa: -1, sol: -1 } },
        { text: "Offiziere unter Kontrolle der Soldatenräte", wirkung: { sol: 1, usp: 1, off: -1 } },
        { text: "Offiziere ablösen", wirkung: { sol: 1, spa: 1, off: -2, O: -1, Vw: -1 } }
      ] }
    ] },
  { id: "b3", titel: "Was tun gegen Gewalt auf der Straße?",
    regler: [
      { id: "haerte", name: "Härte gegen Unruhen", start: 0, kurz: ["verhan\u00addeln", "Polizei", "Militär"], stufen: [
        { text: "verhandeln", wirkung: { usp: 1, E: 1, off: -1, mit: -1 } },
        { text: "Polizei und Volkswehr", wirkung: { mit: 1, spa: -1 } },
        { text: "Militär", wirkung: { off: 1, O: 1, usp: -2, spa: -2, E: -1, sol: -1 } }
      ] }
    ] },
  { id: "b4", titel: "Wem sollen die Fabriken gehören?",
    regler: [
      { id: "sozial", name: "Tempo der [[Sozialisierung]]", kurzname: "Sozialisierung", start: 1, kurz: ["sofort", "schritt\u00adweise", "später"], stufen: [
        { text: "sofort", wirkung: { usp: 1, spa: 1, unt: -2, mit: -1, V: -1 } },
        { text: "Schritt für Schritt", wirkung: { unt: -1, gew: 1 } },
        { text: "später, das Parlament soll entscheiden", wirkung: { unt: 1, mit: 1, usp: -1, spa: -1 } }
      ] }
    ] },
  { id: "b5", titel: "Heimkehr, Arbeit und Brot", regler: [],
    hinweis: "Hier gibt es keinen Regler. Ob es genug Brot und Kohle gibt, hängt vor allem an der Blockade, an der Ernte und an der Kohleförderung." }
];

/* ---------- Die drei Monate ---------- */
export const MONATE = [
  { id: "nov", titel: "November 1918",
    lagemeldungen: [
      { titel: "Waffenstillstand", datum: "11. November",
        text: "Der Krieg ist vorbei. Das Heer muss die besetzten Gebiete in wenigen Wochen räumen. Die [[Seeblockade]] geht weiter.",
        wirkung: { V: -1 }, beleg: "LeMO Rat der Volksbeauftragten; OUP Blockade und Waffenstillstand" },
      { titel: "Schon beschlossen", datum: "12. November",
        text: "Euer Aufruf an das Volk: Frauen dürfen wählen, das Wahlalter sinkt auf 20, der [[Achtstundentag]] kommt.",
        wirkung: { gew: 1, msp: 1 }, beleg: "Aufruf vom 12.11.1918 – Wortlaut prüfen" },
      { titel: "Unternehmer und Gewerkschaften einigen sich", datum: "15. November",
        text: "Ohne euch zu fragen: Die Unternehmer erkennen die [[Gewerkschaften]] an und versprechen den Achtstundentag. Heimkehrer bekommen ihre alten Stellen zurück. Dafür bleiben die Fabriken in den Händen der Besitzer.",
        wirkung: { gew: 1, unt: 1, spa: -1 }, beleg: "Stinnes-Legien-Abkommen, LeMO/GHDI" }
    ],
    zuspitzungen: [
      { id: "ohl", baustelle: "b2", titel: "Die Heeresleitung bietet Hilfe an",
        text: "Die [[Oberste Heeresleitung]] meldet sich. Sie will das Heer geordnet nach Hause führen. Sie erwartet, dass die Offiziere ihre Befehlsgewalt behalten.",
        beleg: "Ebert-Groener-Pakt (LeMO), Groener (GHDI): nur Groeners Version überliefert, kein Tauschhandel",
        optionen: [
          { text: "Die Hilfe annehmen", vertreten: "Ebert, MSPD-Führung",
            wirkung: { off: 2, Vw: 1, O: 1, usp: -1, spa: -1 } },
          { text: "Ablehnen, die Soldatenräte sollen das Heer heimführen", vertreten: "linke USPD, Spartakus (prüfen)",
            wirkung: { off: -2, sol: 1, spa: 1, mit: -1, O: -1 } }
        ] },
      { id: "heimkehr", baustelle: "b5", titel: "Millionen Soldaten kommen heim",
        text: "Die Soldaten wollen entlassen werden und Arbeit finden. In den Städten fehlen Arbeitsplätze, Kohle und Wohnungen.",
        beleg: "Demobilmachungsamt, Wiedereinstellungspflicht – Quelle und Daten prüfen",
        optionen: [
          { text: "Betriebe verpflichten, die Heimkehrer wieder einzustellen", vertreten: "Demobilmachungsamt, Gewerkschaften",
            wirkung: { gew: 1, sol: 1, unt: -1 } },
          { text: "Die Entlassungen strecken", vertreten: "Platzhalter, Beleg fehlt",
            wirkung: { sol: -2, off: 1 } }
        ] },
      { id: "termin", baustelle: "b1", titel: "Wann wird gewählt?",
        text: "Die MSPD will bald eine [[Nationalversammlung]] wählen lassen. Die USPD will erst den Staat umbauen. Stellt den Wahltermin ein.",
        beleg: "LeMO Rat der Volksbeauftragten; Termin 16.2.1919 durch den Rat prüfen",
        regler: "wahl" }
    ] },
  { id: "dez", titel: "Dezember 1918",
    lagemeldungen: [
      { titel: "Der Waffenstillstand wird verlängert", datum: "13. Dezember",
        text: "Die Siegermächte verlängern den Waffenstillstand. Die Blockade bleibt. Auch die schlechte Ernte und fehlende Kohle machen den Winter hart.",
        wirkung: { V: -1 }, beleg: "Verlängerung in Trier – Datum prüfen" },
      { titel: "Der Rätekongress entscheidet", datum: "16. bis 21. Dezember",
        text: "Die Räte aus dem ganzen Reich tagen in Berlin. Die meisten gehören zur MSPD. Sie legen die Wahl auf den 19. Januar und lehnen ein [[Rätesystem]] ab. Den Wahltermin bestimmt jetzt nicht mehr ihr.",
        wirkung: { L: 1, mit: 1, spa: -1 }, sperrt: { regler: "wahl", stufe: 0 },
        beleg: "Reichsrätekongress (LeMO); Abstimmungsergebnis Däumig prüfen" },
      { titel: "Fachleute legen einen Plan vor", datum: "Dezember",
        text: "Nur Wirtschaftszweige, die dafür bereit sind, sollen dem Staat gehören, zuerst der Bergbau. Vorher muss die Produktion wieder laufen.",
        wirkung: {}, beleg: "Sozialisierungskommission, Vorschlag vom 11.12.1918 (FES-Chronik)" }
    ],
    zuspitzungen: [
      { id: "hamburg", baustelle: "b2", titel: "Die Räte wollen die Offiziere entmachten",
        text: "Der Rätekongress hat die [[Hamburger Punkte]] beschlossen. Die Heeresleitung protestiert scharf.",
        beleg: "Beschluss 18.12.1918, Ausführung Januar 1919 – neue Quelle nötig",
        optionen: [
          { text: "Sofort umsetzen", vertreten: "USPD, Soldatenräte", wirkung: { sol: 1, usp: 1, off: -2 } },
          { text: "Aufschieben und abschwächen", vertreten: "MSPD-Führung, Heeresleitung", wirkung: { off: 1, sol: -1, usp: -1, E: -1 } }
        ] },
      { id: "matrosen", baustelle: "b3", titel: "Matrosen besetzen die Reichskanzlei",
        text: "Die [[Volksmarinedivision]] soll das Stadtschloss räumen. Es geht auch um ausstehenden Sold. Die Matrosen besetzen die Reichskanzlei und halten den Stadtkommandanten fest.",
        beleg: "Weihnachtskämpfe (LeMO). Truppeneinsatz brachte historisch keine Ordnung.",
        optionen: [
          { text: "Verhandeln und den Sold zahlen", vertreten: "USPD-Volksbeauftragte", wirkung: { sol: 1, off: -1, E: 1 } },
          { text: "Truppen einsetzen", vertreten: "Ebert", wirkung: { off: 1, sol: -2, usp: -2, E: -2, O: -1 } }
        ] },
      { id: "truppe", baustelle: "b2", titel: "Eine eigene Truppe?",
        text: "Ihr habt keine Soldaten, auf die ihr euch sicher verlassen könnt. Woher soll eine Truppe kommen?",
        beleg: "Volkswehrgesetz 12.12.1918 (HUP); Freikorps (LeMO); Noske und die Freikorps (Cambridge)",
        optionen: [
          { text: "Eine [[Volkswehr]] aufstellen", vertreten: "Rat, Soldatenräte", wirkung: { sol: 1, off: -1 } },
          { text: "[[Freikorps]] unter alten Offizieren zulassen", vertreten: "Heeresleitung, Teile der MSPD-Führung",
            wirkung: { off: 2, O: 1, E: -1, usp: -2, spa: -2 } }
        ] }
    ] },
  { id: "jan", titel: "Januar 1919",
    lagemeldungen: [
      { titel: "Die USPD verlässt den Rat", datum: "29. Dezember",
        text: "Die drei USPD-Mitglieder treten aus. Sie streiten mit der MSPD über den Kurs gegenüber dem Militär. Zwei MSPD-Politiker rücken nach.",
        textSchonRaus: "Die USPD sitzt schon nicht mehr im Rat. Zwei MSPD-Politiker haben ihre Plätze übernommen.",
        wirkung: { E: -2, usp: -1 }, uspdAustritt: true,
        beleg: "LeMO Rat der Volksbeauftragten (dort 28.12.); beschlossen: 29.12.1918" },
      { titel: "Die KPD wird gegründet", datum: "30. Dezember bis 1. Januar",
        text: "Spartakus und andere Linksradikale gründen die Kommunistische Partei. Gegen den Rat von Rosa Luxemburg beschließen sie, die Wahl zu [[boykottieren]].",
        wirkung: { mit: -1, off: -1 }, furcht: 1, beleg: "FES-Chronik KPD-Gründungsparteitag; LeMO Spartakusbund" },
      { titel: "Der Polizeipräsident wird abgesetzt", datum: "4. Januar",
        text: "Die preußische Regierung setzt den Berliner Polizeipräsidenten Eichhorn ab, einen USPD-Mann. Hunderttausende gehen auf die Straße.",
        wirkung: { O: -1, usp: -1 }, furcht: 1, beleg: "LeMO – eigene Seite zum Januar 1919 suchen" }
    ],
    zuspitzungen: [
      { id: "januar", baustelle: "b3", titel: "Januarunruhen",
        text: "Ein Revolutionsausschuss erklärt eure Regierung für abgesetzt. Bewaffnete besetzen das Zeitungsviertel. Viele Arbeiter wollen aber keinen Kampf, sondern Einigung.",
        beleg: "LeMO Spartakusbund/Freikorps; Jesse/Köhler. Folgetext zu den Morden vom 15.1.: offen (Rob)",
        optionen: [
          { text: "Verhandeln", vertreten: "USPD-Vermittler, Teile der Berliner Arbeiter", wirkung: { E: 1, usp: 1, off: -1, mit: -1, O: -1 } },
          { text: "Regierungstruppen und Freikorps einsetzen", vertreten: "Noske, MSPD-Führung",
            wirkung: { O: 1, off: 1, E: -2, usp: -2, spa: -2, L: -1 },
            kopplung: { zuspitzung: "truppe", option: 1, wirkung: { O: 1 } } }
        ] },
      { id: "bergbau", baustelle: "b4", titel: "Die Bergarbeiter streiken",
        text: "Im Ruhrgebiet streiken die Bergarbeiter. Räte wollen die Zechen selbst vergesellschaften. Ohne Kohle frieren die Städte und stehen die Fabriken.",
        beleg: "Verordnung Bergbau 18.1.1919 (museum-digital); Streik und Essener Konferenz prüfen",
        optionen: [
          { text: "Eine Verordnung: Aufsicht und Arbeiterausschüsse im Bergbau", vertreten: "Rat (18.1.1919)", wirkung: { gew: 1, unt: -1 } },
          { text: "Die Vergesellschaftung der Zechen zusagen", vertreten: "USPD, Räte im Ruhrgebiet", wirkung: { usp: 1, spa: 1, unt: -2, mit: -1, V: -1 } }
        ] }
    ] }
];

/* ---------- Zahnräder (Wirkungsmodell, Vorschlag 16.12.2026) ----------
   Jeden Monat wirken beim Abschließen nacheinander:
   1. die Regler und die Entscheidungen des Monats (oben),
   2. KOPPLUNGEN: Entscheidungen, die erst zusammen eine Folge haben,
   3. RUECKWIRKUNGEN: Werte verändern die Stimmung der Gruppen, und unzufriedene Gruppen verändern die Werte.
   Bedingungen (alle müssen zutreffen):
     regler: { id: [erlaubte Stufen] }        wahl: { Zuspitzung: [Optionen] } (gilt ab dieser Entscheidung)
     werte/akteure: { Kürzel: "<30" oder ">60" }   furcht: "<30" oder ">60"
   text erscheint im Bericht als Grund. beleg: Arbeitsnotiz. */
export const KOPPLUNGEN = [
  { id: "heimfuehrung", wenn: { wahl: { ohl: [1] } }, wirkung: { V: -1, O: -1 },
    text: "Ohne die Offiziere gerät die Heimkehr der Soldaten durcheinander",
    beleg: "Konzept 4.5: geordnete Rückführung braucht das alte Offizierskorps (LeMO Ebert-Groener-Pakt)" },
  { id: "fuehrerlos", wenn: { regler: { haerte: [2], offiziere: [2] } }, wirkung: { O: -1, L: -1 },
    text: "Ihr setzt auf Militär, habt aber die Offiziere abgelöst: Niemand führt die Truppen",
    beleg: "Konzept 3: Der Rat hat keine eigene Armee. Logische Kopplung, kein eigener Beleg" },
  { id: "freikorps", wenn: { wahl: { truppe: [1] } }, wirkung: { O: 1, E: -1, usp: -1, L: -1 },
    text: "Die Freikorps bringen Ruhe, aber auch Gewalt gegen Arbeiter",
    beleg: "Konzept 4.5; LeMO Freikorps; Noske und die Freikorps (Cambridge)" },
  { id: "volkswehr", wenn: { wahl: { truppe: [0] }, regler: { haerte: [2] } }, wirkung: { O: -1 },
    text: "Die Volkswehr ist klein und kaum ausgebildet. Für harte Einsätze reicht sie nicht",
    beleg: "Volkswehr und Soldatenräte (HUP) – Stärke prüfen" },
  { id: "produktion", wenn: { regler: { sozial: [0] }, werte: { V: "<35" } }, wirkung: { V: -1, unt: -1 },
    text: "Sofort umbauen, während die Produktion stockt: Die Versorgung leidet",
    beleg: "Sozialisierungskommission 11.12.1918: Voraussetzung ist die Wiederbelebung der Produktion (FES-Chronik)" },
  { id: "entente", wenn: { regler: { raete: [2] } }, wirkung: { V: -1 },
    text: "Die Siegermächte sehen eine Räterepublik mit Sorge. Die Blockade wird nicht gelockert",
    beleg: "Konzept 4.2, Rahmen Außenpolitik – nur vorsichtig, Beleg prüfen" },
  { id: "ohneAuftrag", wenn: { regler: { raete: [0], wahl: [1] } }, wirkung: { L: -1, msp: -1 },
    text: "Keine Wahl in Sicht und die Räte haben nichts zu sagen: Wer hat euch beauftragt?",
    beleg: "Konzept 4.2: Legitimation kommt bis zur Wahl nur aus den Räten (Vollzugsrat, LeMO Rat)" },
  { id: "doppelterAuftrag", wenn: { regler: { raete: [1], wahl: [0] } }, wirkung: { L: 1 },
    text: "Die Räte stehen hinter euch, und bald wird gewählt",
    beleg: "Konzept 4.2; LeMO Rat der Volksbeauftragten (Bestätigung durch den Vollzugsrat)" }
];

export const RUECKWIRKUNGEN = [
  // Werte → Gruppen
  { wenn: { werte: { V: "<30" } }, wirkung: { msp: -1, sol: -1, gew: -1 },
    text: "Hunger und Kälte", beleg: "Versorgungslage Winter 1918/19 (Blockade, Ernte, Kohle)" },
  { wenn: { werte: { O: "<30" } }, wirkung: { mit: -1, unt: -1, off: -1 },
    text: "Angst vor Chaos auf der Straße", beleg: "Konzept 4.1: Ordnung als Interesse von Bürgertum und Offizieren" },
  { wenn: { werte: { E: "<30" } }, wirkung: { msp: -1, usp: -1, gew: -1 },
    text: "Die Arbeiterbewegung zerstreitet sich", beleg: "Konzept 4.1: SPD verliert Anhänger an USPD und KPD" },
  { wenn: { werte: { L: "<30" } }, wirkung: { mit: -1, msp: -1 },
    text: "Niemand hat euch gewählt", beleg: "Konzept 4.2" },
  { wenn: { werte: { Vw: "<30" } }, wirkung: { V: -1 },
    text: "Die Ämter verteilen Lebensmittel und Kohle nicht mehr richtig", beleg: "Beamtentum 1918 (APuZ); Konzept 4.1" },
  // Gruppen → Werte
  { wenn: { akteure: { off: "<35" } }, wirkung: { O: -1 },
    text: "Die Offiziere halten die Truppen nicht mehr zusammen", beleg: "Konzept Leitplanke 8: Druckmittel der OHL ist Entzug von Unterstützung" },
  { wenn: { akteure: { sol: "<35" } }, wirkung: { O: -1 },
    text: "Unzufriedene Soldaten und Matrosen ziehen bewaffnet durch die Städte", beleg: "Weihnachtskämpfe (LeMO)" },
  { wenn: { akteure: { gew: "<35" } }, wirkung: { V: -1 },
    text: "Streiks legen Betriebe lahm", beleg: "Streikwelle Winter 1918/19 – Beleg prüfen" },
  { wenn: { akteure: { usp: "<35" } }, wirkung: { E: -1 },
    text: "Die USPD streitet offen mit der MSPD", beleg: "USPD-Austritt 29.12.1918 (LeMO)" }
];

/* Spartakus: reale Stärke gering, Furcht vor einem Umsturz hoch (Leitplanke 7).
   Die Furcht ist ein eigener Wert (0–100), sie wirkt auf Bürgertum, Unternehmer und Offiziere. */
export const FURCHT = {
  start: 45,
  steigt: [
    { wenn: { akteure: { spa: "<35" } }, um: 1, text: "Spartakus ist wütend und ruft zu Protesten auf" },
    { wenn: { werte: { O: "<35" } }, um: 1, text: "Unruhe auf der Straße" },
    { wenn: { regler: { raete: [2] } }, um: 1, text: "Die Räte sollen regieren" }
  ],
  sinkt: [
    { wenn: { werte: { O: ">60" } }, um: 1, text: "Ruhe auf der Straße" }
  ],
  folgen: [
    { wenn: { furcht: ">60", regler: { haerte: [0] } }, wirkung: { mit: -1, unt: -1, off: -1 },
      text: "Viele fürchten einen Umsturz von links und verlangen ein hartes Vorgehen" }
  ],
  beleg: "Leitplanke 7; Rätekongress: kaum ein Dutzend Spartakus-Delegierte (Konzept 4.1); Januarunruhen (LeMO)"
};

/* Warnungen im Monatsbericht, bevor ein Scheiter-Ende eintritt */
export const WARNUNGEN = {
  putsch: "Die Offiziere sind kurz davor, euch die Gefolgschaft zu verweigern.",
  meuterei: "Die Soldaten und Matrosen gehorchen kaum noch.",
  links: "Die Linksradikalen rüsten zum Kampf, und auf der Straße ist es unruhig.",
  handlungsunfaehig: "Ordnung, Anerkennung und Verwaltung brechen gleichzeitig weg."
};

/* ---------- Scheitern (Konzept 4.6). Schwellen sind Platzhalter. ---------- */
export const ENDEN = {
  putsch: { titel: "Es kommt zum Putsch",
    text: "Die Offiziere sehen in euch keine Regierung mehr, der sie folgen wollen. Truppen besetzen Berlin. Die Wahl und damit die Demokratie kann nicht eingeführt werden." },
  links: { titel: "Ein Umsturzversuch von links",
    text: "Bewaffnete Linksradikale versuchen, euch zu stürzen, und auf der Straße herrscht Chaos. Bis zur Wahl kommt ihr nicht." },
  meuterei: { titel: "Die Soldaten meutern",
    text: "Soldaten und Matrosen gehorchen niemandem mehr. Ihr habt keine Truppe, die euch schützt. Die Wahl kann nicht stattfinden." },
  handlungsunfaehig: { titel: "Der Rat ist handlungsunfähig",
    text: "Die Straße ist unruhig, niemand erkennt euch an und die Ämter arbeiten nicht mehr für euch. Ihr könnt den Staat nicht mehr lenken. Die Wahl kann nicht stattfinden." },
  historisch: "So ist es nicht geschehen. Historisch fand die Wahl am 19. Januar 1919 statt."
};

/* Reales Ergebnis der Wahl vom 19.1.1919 (Konzept 5.2) */
export const WAHLERGEBNIS = {
  sitze: 423, beteiligung: "83 Prozent",
  parteien: [
    { name: "SPD (MSPD)", prozent: "37,9", sitze: 165 },
    { name: "Zentrum", prozent: "19,7", sitze: 91 },
    { name: "DDP", prozent: "18,5", sitze: 75 },
    { name: "DNVP", prozent: "10,3", sitze: 44 },
    { name: "USPD", prozent: "7,6", sitze: 22 },
    { name: "DVP", prozent: "4,4", sitze: 19 }
  ],
  hinweis: "Die KPD hat die Wahl boykottiert und keinen Sitz. Zum ersten Mal durften Frauen wählen."
};

/* ---------- Worterklärungen: höchstens drei Sätze ---------- */
export const GLOSSAR = {
  "Rat der Volksbeauftragten": "Die Übergangsregierung nach der Revolution vom November 1918. Sie bestand aus je drei Politikern von MSPD und USPD.",
  "MSPD": "Mehrheitssozialdemokraten, die größte Arbeiterpartei. Sie wollte ein gewähltes Parlament und Ordnung.",
  "USPD": "Unabhängige Sozialdemokraten. Sie hatten sich im Krieg von der SPD abgespalten und wollten den Staat stärker umbauen.",
  "Seeblockade": "Britische Kriegsschiffe lassen keine Waren nach Deutschland. Deshalb fehlen Lebensmittel.",
  "Achtstundentag": "Niemand muss länger als acht Stunden am Tag arbeiten. Vorher waren zehn Stunden oder mehr üblich.",
  "Gewerkschaften": "Zusammenschlüsse von Arbeitern, die für Lohn und Arbeitszeit verhandeln.",
  "Oberste Heeresleitung": "Die Führung des deutschen Heeres im Krieg, kurz OHL.",
  "Nationalversammlung": "Ein gewähltes Parlament, das eine neue Verfassung ausarbeitet.",
  "Rätesystem": "Arbeiter und Soldaten wählen Räte, und die Räte regieren statt eines Parlaments.",
  "Sozialisierung": "Fabriken und Bergwerke gehören nicht mehr einzelnen Besitzern, sondern dem Staat oder der Allgemeinheit.",
  "Hamburger Punkte": "Beschluss des Rätekongresses: Die Soldatenräte sollen über das Heer wachen, die Offiziere verlieren Macht und Rangabzeichen.",
  "Volksmarinedivision": "Eine Truppe aus revolutionären Matrosen in Berlin.",
  "Volkswehr": "Eine freiwillige Truppe, die die Republik schützen sollte.",
  "Freikorps": "Freiwillige Truppen, meist von alten Offizieren geführt. Viele ihrer Mitglieder lehnten die Republik ab.",
  "boykottieren": "Absichtlich nicht mitmachen, hier: nicht an der Wahl teilnehmen.",
  "Legitimation": "Das Recht zu regieren, weil andere es anerkennen, zum Beispiel durch eine Wahl."
};

/* ---------- Porträts ----------
   an: false → die gezeichneten Platzhalter aus portraets.js.
   an: true  → eigene Bilder aus dem Ordner (fehlt eins, erscheint dafür der Platzhalter), Dateinamen <kürzel>-<stimmung>.<endung>,
               z. B. bilder/msp-zufrieden.webp, bilder/msp-unruhig.webp, bilder/msp-verprellt.webp.
   Kürzel: msp, usp, spa, off, sol, gew, unt, mit. Stimmungen: zufrieden, unruhig, verprellt (24 Bilder).
   Anleitung und Prompt für das Bildmodell: bilder/PROMPT.md */
export const BILDER = { an: true, ordner: "bilder/", endung: "webp" };
