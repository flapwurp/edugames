/* Weimar erkunden – Inhalte. Nur Daten, ohne Programmierkenntnisse änderbar.

   Zwei Doppelstunden nach dem Lehrbuch (Cornelsen, S. 108–111):
     STAATSFORM  „Welche Staatsform für Deutschland?“ (Rätesystem und parlamentarische Demokratie)
     VERFASSUNG  „Die politische Ordnung der Weimarer Republik“ (Verfassung 1919 im Vergleich mit 1871)

   Texte: [[Begriff]] oder [[Begriff|angezeigtes Wort]] wird unterstrichelt und erklärt (Eintrag in GLOSSAR, höchstens drei Sätze).
   Festhalten: Jede Frage hat genau eine richtige Antwort (richtig: true) oder mehrere zulässige. Jede Antwort hat eine Erklärung.
   Quellen und Verfassungstexte: Wortlaut nicht verändern. Kürzungen stehen als […], Erläuterungen in eckigen Klammern.
   beleg: Arbeitsnotiz, erscheint nicht im Unterricht. „prüfen“ = noch nicht am Original geprüft. */

/* =====================================================================
   Doppelstunde 1: Welche Staatsform für Deutschland?
   ===================================================================== */

/* Die Bevölkerung für „Wer darf wählen?“. Die Figuren sind erfunden, die Bilder gemalt (keine echten Personen).
   raete/parlament: "ja", "nein" oder "offen" (im Modell nicht eindeutig geregelt). */
export const BEVOELKERUNG = [
  { id: "hausfrau", bild: "msp", name: "Hausfrau", text: "Ihr Mann ist im Krieg gefallen. Sie versorgt drei Kinder.",
    raete: "nein", raeteText: "Sie arbeitet nicht in einem Betrieb, einem Regiment oder einer Behörde. Darum gehört sie zu keiner Basisgruppe.",
    parlament: "ja", parlamentText: "Seit November 1918 dürfen Frauen wählen, wenn sie mindestens 20 Jahre alt sind." },
  { id: "bergmann", bild: "gew", name: "Bergmann", text: "Er arbeitet seit 25 Jahren unter Tage im Ruhrgebiet.",
    raete: "ja", raeteText: "Die Bergleute seiner Zeche bilden eine Basisgruppe und wählen ihren Rat.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen." },
  { id: "lehrling", bild: "spa", name: "Junger Arbeiter", text: "Er ist 19 Jahre alt und arbeitet in einer Berliner Maschinenfabrik.",
    raete: "ja", raeteText: "Er gehört zur Belegschaft seiner Fabrik, also zu einer Basisgruppe.",
    parlament: "nein", parlamentText: "Wählen darf man erst ab 20 Jahren. Er muss bis zur nächsten Wahl warten." },
  { id: "matrose", bild: "sol", name: "Matrose", text: "Er dient in Kiel auf einem Kriegsschiff.",
    raete: "ja", raeteText: "Die Mannschaft seines Schiffes wählt einen Soldatenrat.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen." },
  { id: "beamter", bild: "usp", name: "Postbeamter", text: "Er arbeitet im Postamt am Potsdamer Platz.",
    raete: "ja", raeteText: "Die Beschäftigten einer Behörde bilden eine Basisgruppe.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen." },
  { id: "kaufmann", bild: "mit", name: "Kaufmann", text: "Ihm gehört ein kleines Tuchgeschäft in Leipzig.",
    raete: "nein", raeteText: "Er arbeitet selbstständig in seinem eigenen Laden. Zu einer Basisgruppe gehört er nicht.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen." },
  { id: "fabrikant", bild: "unt", name: "Fabrikbesitzer", text: "Ihm gehört eine Maschinenfabrik mit 800 Beschäftigten.",
    raete: "nein", raeteText: "Die Basisgruppe sind die Arbeiterinnen und Arbeiter der Fabrik, nicht ihr Besitzer.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen. Seine Stimme zählt so viel wie die des Bergmanns." },
  { id: "offizier", bild: "off", name: "Offizier", text: "Er ist Hauptmann in einem Infanterieregiment.",
    raete: "offen", raeteText: "Das Modell sagt nur: „Soldaten eines Regiments“. In vielen Soldatenräten bestimmten die einfachen Soldaten. Feste Regeln für alle gab es nicht.",
    parlament: "ja", parlamentText: "Er ist über 20 Jahre alt und darf wählen." }
];

/* Aufbau eines Rätesystems (Buch M1, S. 108), von oben nach unten */
export const PYRAMIDE = [
  { id: "nationalrat", name: "Nationalrat", text: "Das oberste Organ. Er macht die Gesetze, führt sie aus und spricht Recht. Er wird vom Länderrat gewählt." },
  { id: "laenderrat", name: "Länderrat", text: "Er wird von den Provinzialräten gewählt und wählt den Nationalrat." },
  { id: "provinzialrat", name: "Provinzialrat", text: "Er wird von den Kreisräten gewählt." },
  { id: "kreisrat", name: "Kreisrat", text: "Er wird von den Gemeinderäten gewählt." },
  { id: "gemeinderat", name: "Gemeinderat (Dorf oder Stadt)", text: "Hier sitzen die Delegierten der Basisgruppen eines Ortes." },
  { id: "basis", name: "Basisgruppe", text: "Arbeiterinnen und Arbeiter einer Fabrik, Soldaten eines Regiments, Bäuerinnen und Bauern einer Genossenschaft, Beschäftigte einer Behörde. Sie wählen ihre Delegierten." }
];

/* Parlamentarische Demokratie (Buch M1, S. 108), von oben nach unten */
export const PARLAMENT_AUFBAU = [
  { id: "regierung", name: "Regierung", text: "Eine Partei allein oder mehrere Parteien zusammen (Koalition). Sie braucht eine Mehrheit im Parlament." },
  { id: "parlament", name: "Parlament", text: "Abgeordnete verschiedener Parteien mit freiem Mandat. Es wählt bzw. stützt die Regierung und macht die Gesetze." },
  { id: "buerger", name: "Bürgerinnen und Bürger", text: "Alle Erwachsenen ab einem bestimmten Alter. Kandidaten verschiedener Parteien stellen sich zur freien Wahl." }
];

/* Beispiel für „Auftrag oder Gewissen?“ (erfunden, nur zum Erkunden der Regeln) */
export const STREITFRAGE = {
  frage: "Sollen die Bergwerke in [[Gemeineigentum]] übergehen?",
  optionen: { sofort: "sofort", schrittweise: "Schritt für Schritt", spaeter: "später, nach der Wahl" },
  raete: {
    ort: "Kreisrat Bochum",
    ihr: "Delegierter der Zeche „Hannibal“",
    auftrag: "sofort",
    auftragText: "Die Bergleute eurer Zeche haben beschlossen: „Die Zechen gehören sofort der Allgemeinheit!“ Das ist euer Auftrag.",
    andere: [
      { wer: "Delegierte einer Maschinenfabrik", stimme: "sofort" },
      { wer: "Delegierter der Bauern", stimme: "spaeter" },
      { wer: "Delegierte des Rathauses", stimme: "schrittweise" },
      { wer: "Delegierter eines Regiments", stimme: "schrittweise" }
    ],
    folgeTreu: "Ihr habt so abgestimmt, wie es euch aufgetragen wurde. Eure Zeche ist zufrieden. Aber keine Antwort hat eine Mehrheit: Der Kreisrat kann nichts beschließen.",
    folgeKompromiss: "Mit eurer Stimme hat „Schritt für Schritt“ eine Mehrheit. Doch zu Hause sind die Bergleute empört: Ihr habt gegen ihren Auftrag gestimmt. Noch am selben Abend wählen sie euch ab und schicken jemand anderen."
  },
  parlament: {
    ort: "Parlament",
    ihr: "Abgeordnete aus dem Wahlkreis Bochum",
    auftrag: "sofort",
    auftragText: "Im Wahlkampf habt ihr versprochen: „Die Zechen sollen sofort der Allgemeinheit gehören!“ Viele Bergleute haben euch deshalb gewählt.",
    andere: [
      { wer: "Abgeordnete einer zweiten Arbeiterpartei", stimme: "sofort" },
      { wer: "Abgeordneter einer Bauernpartei", stimme: "spaeter" },
      { wer: "Abgeordnete einer bürgerlichen Partei", stimme: "schrittweise" },
      { wer: "Abgeordneter einer zweiten bürgerlichen Partei", stimme: "schrittweise" }
    ],
    folgeTreu: "Ihr habt euer Versprechen gehalten. Eure Wählerinnen und Wähler sind zufrieden. Aber keine Antwort hat eine Mehrheit: Das Parlament kann nichts beschließen.",
    folgeKompromiss: "Mit eurer Stimme hat „Schritt für Schritt“ eine Mehrheit. Viele Bergleute sind enttäuscht. Trotzdem bleibt ihr Abgeordnete bis zur nächsten Wahl. Dann entscheiden die Wählerinnen und Wähler, ob sie euch noch einmal wählen."
  },
  beleg: "Erfundenes Beispiel; die Regeln folgen Buch M1 (imperatives Mandat, jederzeit abberufbar; freies Mandat)."
};

/* Gewaltenteilung: wer erledigt welche Aufgabe? */
export const GEWALTEN = [
  { id: "gesetze", name: "Gesetze beschließen", fach: "Legislative",
    raete: "oberster Rat (im Schaubild: Nationalrat)", parlament: "Parlament" },
  { id: "ausfuehren", name: "Gesetze ausführen, regieren", fach: "Exekutive",
    raete: "Räteregierung, an die Weisungen des obersten Rates gebunden", parlament: "Regierung" },
  { id: "richten", name: "Recht sprechen", fach: "Judikative",
    raete: "oberster Rat (im Schaubild: Nationalrat)", parlament: "unabhängige Gerichte" }
];

export const STAATSFORM = {
  id: "staatsform",
  titel: "Welche Staatsform für Deutschland?",
  untertitel: "Rätesystem oder parlamentarische Demokratie",
  buch: "Buch S. 108 f.",
  problemfrage: "Zwei Männer rufen am selben Tag zwei verschiedene Republiken aus. Wie unterscheiden sie sich – und welche soll es werden?",
  schritte: [
    { id: "einstieg", kurz: "9. November", titel: "Berlin, 9. November 1918" },
    { id: "waehlen", kurz: "Wer wählt?", titel: "Wer darf wählen?",
      auftrag: "Tippt die Menschen an. Schaltet oben zwischen den beiden Systemen um. Wer darf wo mitbestimmen – und warum?" },
    { id: "aufbau", kurz: "Aufbau", titel: "Wie entsteht die Führung des Staates?",
      auftrag: "Startet in beiden Systemen die Wahl und verfolgt, wie die Führung des Staates entsteht. Tippt die Stufen an." },
    { id: "mandat", kurz: "Auftrag", titel: "Auftrag oder Gewissen?",
      auftrag: "Ihr seid gewählt. Stimmt in beiden Systemen über dieselbe Frage ab. Probiert beide Möglichkeiten aus." },
    { id: "gewalten", kurz: "Gewalten", titel: "Wer macht was?",
      auftrag: "Tippt die drei Aufgaben an. Wer erledigt sie im Rätesystem, wer in der parlamentarischen Demokratie?" },
    { id: "sicherung", kurz: "Tabelle", titel: "Vergleich: Rätesystem und parlamentarische Demokratie",
      auftrag: "Übertragt die Tabelle ins Heft (Buch S. 109, Aufgabe 4 b)." },
    { id: "urteil", kurz: "Urteil", titel: "Der Rätekongress entscheidet" }
  ],
  /* Je Erkundungsschritt eine Frage zum Festhalten. Die richtige Antwort füllt die Zeile der Vergleichstabelle. */
  festhalten: {
    waehlen: {
      frage: "Was habt ihr herausgefunden?",
      optionen: [
        { text: "Im Rätesystem wählt, wer zu einer Basisgruppe gehört: in Fabrik, Regiment, Genossenschaft oder Behörde. In der parlamentarischen Demokratie wählen alle Erwachsenen ab einem bestimmten Alter.", richtig: true,
          erklaerung: "Genau. Im Rätesystem hängt das Wahlrecht davon ab, wo man arbeitet. In der parlamentarischen Demokratie hängt es nur vom Alter ab." },
        { text: "In beiden Systemen dürfen alle Erwachsenen wählen. Nur das Alter ist verschieden.",
          erklaerung: "Schaut noch einmal auf die Hausfrau, den Kaufmann und den Fabrikbesitzer. Im Rätesystem gehören sie zu keiner Basisgruppe und wählen deshalb nicht mit." },
        { text: "Im Rätesystem dürfen nur Männer wählen, in der parlamentarischen Demokratie auch Frauen.",
          erklaerung: "Nicht ganz. Auch Frauen gehören zu Basisgruppen, zum Beispiel als Arbeiterinnen einer Fabrik. Entscheidend ist im Rätesystem nicht das Geschlecht, sondern ob man in einer Basisgruppe arbeitet." }
      ],
      zeile: "Wer darf wählen?",
      raete: "wer zu einer Basisgruppe gehört (Fabrik, Regiment, Genossenschaft, Behörde)",
      parlament: "alle Erwachsenen ab einem Mindestalter (1919: Männer und Frauen ab 20)"
    },
    aufbau: {
      frage: "Wie entsteht die Führung des Staates?",
      optionen: [
        { text: "Im Rätesystem wird Stufe für Stufe gewählt, von der Basisgruppe bis zum Nationalrat. In der parlamentarischen Demokratie wählen die Bürger das Parlament, und das Parlament stützt die Regierung.", richtig: true,
          erklaerung: "Richtig. Im Rätesystem wählt jede Stufe die nächste. Die Bürger wählen das oberste Organ also nicht selbst." },
        { text: "In beiden Systemen wählen die Bürger die Regierung direkt.",
          erklaerung: "In keinem der beiden Modelle wird die Regierung direkt gewählt. Im Rätesystem wählt jede Stufe die nächste. In der parlamentarischen Demokratie hängt die Regierung vom Parlament ab." },
        { text: "Im Rätesystem wählen alle Basisgruppen gemeinsam den Nationalrat. In der parlamentarischen Demokratie bestimmt die Regierung das Parlament.",
          erklaerung: "Umgekehrt: Die Basisgruppen wählen nur ihre eigenen Delegierten, danach geht es Stufe für Stufe weiter. Und in der parlamentarischen Demokratie hängt die Regierung vom Parlament ab, nicht das Parlament von der Regierung." }
      ],
      zeile: "Wie entsteht die Führung des Staates?",
      raete: "Stufe für Stufe: Basisgruppe → Gemeinderat → … → Nationalrat",
      parlament: "Die Bürger wählen das Parlament, das Parlament stützt die Regierung."
    },
    mandat: {
      frage: "Woran sind die Gewählten gebunden?",
      optionen: [
        { text: "Im Rätesystem müssen Delegierte so abstimmen, wie ihre Wähler es ihnen auftragen, sonst werden sie abberufen. Abgeordnete im Parlament sind nur ihrem Gewissen verpflichtet und bleiben bis zur nächsten Wahl.", richtig: true,
          erklaerung: "Richtig: [[imperatives Mandat]] gegen [[freies Mandat]]. Das eine sichert die Kontrolle durch die Wähler, das andere macht Kompromisse leichter. Beides hat einen Preis." },
        { text: "In beiden Systemen können Gewählte jederzeit abgewählt werden, wenn sie anders abstimmen.",
          erklaerung: "Im Parlament nicht: Abgeordnete mit freiem Mandat bleiben bis zur nächsten Wahl, auch wenn ihre Wähler verärgert sind." },
        { text: "Im Rätesystem dürfen Delegierte frei entscheiden, im Parlament müssen Abgeordnete tun, was ihre Wähler sagen.",
          erklaerung: "Genau umgekehrt. Probiert es aus: Wer im Kreisrat gegen den Auftrag stimmt, wird abberufen. Im Parlament bleibt man im Amt." }
      ],
      zeile: "Woran sind die Gewählten gebunden?",
      raete: "imperatives Mandat: an den Auftrag ihrer Wähler, jederzeit abberufbar",
      parlament: "freies Mandat: nur an ihr Gewissen, gewählt bis zur nächsten Wahl"
    },
    gewalten: {
      frage: "Wie sind die Aufgaben verteilt?",
      optionen: [
        { text: "Im Rätesystem liegen Gesetze, Regierung und Rechtsprechung beim obersten Rat. In der parlamentarischen Demokratie sind sie auf Parlament, Regierung und Gerichte verteilt.", richtig: true,
          erklaerung: "Richtig. In der parlamentarischen Demokratie kontrollieren sich die drei [[Gewaltenteilung|Gewalten]] gegenseitig. Im Rätesystem soll alles beim obersten Rat liegen, damit der Wille der Basis ohne Umwege umgesetzt wird." },
        { text: "In beiden Systemen gibt es eine Gewaltenteilung, nur heißen die Organe anders.",
          erklaerung: "Im Rätesystem gibt es keine Gewaltenteilung. Der oberste Rat macht Gesetze, lässt sie ausführen und spricht Recht." },
        { text: "Im Rätesystem gibt es keine Gerichte und keine Gesetze.",
          erklaerung: "Doch, es gibt Gesetze und Rechtsprechung. Sie liegen nur nicht bei getrennten Organen, sondern beim obersten Rat." }
      ],
      zeile: "Gibt es eine Gewaltenteilung?",
      raete: "nein: Der oberste Rat macht Gesetze, regiert und spricht Recht.",
      parlament: "ja: Parlament, Regierung und Gerichte sind getrennt."
    }
  },
  /* Einstieg: die beiden Ausrufungen am 9. November 1918 (Buch M2 und M3, S. 109) */
  einstieg: {
    text: "Der Krieg ist verloren. Matrosen und Soldaten rebellieren, Arbeiter streiken. Am Vormittag hat Reichskanzler Max von Baden die Abdankung des Kaisers verkündet. Am Nachmittag sprechen in Berlin zwei Männer zur Menge, nur zwei Kilometer voneinander entfernt.",
    reden: [
      { id: "scheidemann", ort: "Reichstag", zeit: "gegen 14 Uhr", wer: "Philipp Scheidemann (MSPD)",
        absaetze: [
          "Das deutsche Volk hat auf der ganzen Linie gesiegt. Das alte Morsche ist zusammengebrochen; der Militarismus ist erledigt. Die Hohenzollern [kaiserliche Familie] haben abgedankt! Es lebe die deutsche Republik! Der Abgeordnete Ebert ist zum Reichskanzler ausgerufen worden. Ebert ist damit beauftragt worden, eine neue Regierung zusammenzustellen. Dieser Regierung werden alle sozialistischen Parteien angehören … Sorgen Sie dafür, dass keine Störung der Sicherheit eintrete!",
          "Wir müssen stolz sein können in alle Zukunft auf diesen Tag! Nichts darf existieren, was man uns später wird vorwerfen können! Ruhe, Ordnung und Sicherheit, das ist das, was wir jetzt brauchen. Sorgen Sie dafür, dass die neue deutsche Republik, die wir errichten werden, nicht durch irgendetwas gefährdet werde. Es lebe die deutsche Republik!"
        ],
        quelle: "Zit. nach Deutsche Geschichte in Quellen und Darstellung, Bd. 8: Rüdiger vom Bruch und Björn Hofmeister (Hg.), Kaiserreich und Erster Weltkrieg 1871–1918, 3. Auflage, Ditzingen (Philipp Reclam jun.) 2013, S. 474.",
        beleg: "Abgeschrieben aus Buch S. 109 M2 – Wortlaut am Buch prüfen" },
      { id: "liebknecht", ort: "Berliner Schloss", zeit: "um 16 Uhr", wer: "Karl Liebknecht (Spartakusbund)",
        absaetze: [
          "Der Tag der Revolution ist gekommen. Wir haben den Frieden erzwungen … Das Alte ist nicht mehr. Die Herrschaft der Hohenzollern, die in diesem Schloss jahrhundertelang gewohnt haben, ist vorüber … Parteigenossen, ich proklamiere [= rufe aus] die freie sozialistische Republik Deutschland, die alle Stämme umfassen soll, in der es keine Knechte mehr geben wird, in der jeder ehrliche Arbeiter den ehrlichen Lohn seiner Arbeit finden wird.",
          "Die Herrschaft des Kapitalismus, der Europa in ein Leichenfeld verwandelt hat, ist gebrochen … Wir müssen alle Kräfte anspannen, um die Regierung der Arbeiter und Soldaten aufzubauen und eine neue staatliche Ordnung des Proletariats zu schaffen, eine Ordnung des Friedens, des Glücks und der Freiheit unserer deutschen Brüder und unserer Brüder in der ganzen Welt."
        ],
        quelle: "Zit. nach ebenda, S. 475–477.",
        beleg: "Abgeschrieben aus Buch S. 109 M3 – Wortlaut am Buch prüfen" }
    ],
    frage: "Welche Republik wollen die beiden? Achtet auf die Wörter „Ruhe, Ordnung und Sicherheit“ und „Regierung der Arbeiter und Soldaten“.",
    ueberleitung: "Scheidemann will eine Republik, über die später ein gewähltes Parlament entscheidet. Liebknecht will eine Republik der Arbeiter- und Soldatenräte. Wie diese beiden Staatsformen funktionieren, erkundet ihr jetzt."
  },
  /* Urteil: der Reichsrätekongress vom 16. bis 21. Dezember 1918 */
  urteil: {
    lage: "Berlin, 16. bis 21. Dezember 1918. Rund 500 Delegierte der Arbeiter- und Soldatenräte aus dem ganzen Reich treffen sich zum [[Rätekongress]]. Sie müssen entscheiden: Soll Deutschland ein Rätesystem bekommen – oder soll eine [[Nationalversammlung]] gewählt werden, die eine Verfassung ausarbeitet?",
    positionen: [
      { wer: "MSPD", bild: "msp", text: "Bald eine Nationalversammlung wählen. Sie soll über den neuen Staat entscheiden. Alle Erwachsenen sollen mitbestimmen, auch die Frauen." },
      { wer: "USPD", bild: "usp", text: "Uneinig. Viele wollen die Räte stärken und die Wahl hinausschieben, bis der Staat umgebaut ist. Andere sind für eine baldige Wahl." },
      { wer: "Spartakusbund", bild: "spa", text: "„Alle Macht den Räten“: eine Räterepublik nach russischem Vorbild. Eine Nationalversammlung lehnen sie ab." }
    ],
    eigeneFrage: "Ihr seid Delegierte. Wie stimmt ihr ab?",
    wahl: [
      { id: "nv", text: "Wahl einer Nationalversammlung am 19. Januar 1919" },
      { id: "raete", text: "Das Rätesystem wird die Grundlage der Verfassung." }
    ],
    begruendungFrage: "Welches Argument aus eurer Tabelle ist für euch das wichtigste?",
    aufloesung: [
      "Die große Mehrheit der Delegierten gehörte zur MSPD. Der Kongress beschloss, am 19. Januar 1919 eine Nationalversammlung wählen zu lassen.",
      "Ein Antrag des USPD-Politikers Ernst Däumig, das Rätesystem zur Grundlage der Verfassung zu machen, wurde mit 344 zu 98 Stimmen abgelehnt.",
      "Bis zur Wahl blieb der Rat der Volksbeauftragten die Regierung."
    ],
    beleg: "Reichsrätekongress (LeMO); Ergebnis 344:98 und Wahltermin prüfen",
    nachdenken: "Die Räte haben selbst gegen ein Rätesystem gestimmt. Wie erklärt ihr das? Denkt an die Positionen von MSPD, USPD und Spartakusbund."
  }
};

/* =====================================================================
   Doppelstunde 2: Die politische Ordnung der Weimarer Republik
   ===================================================================== */

/* Artikel der Weimarer Reichsverfassung. Wortlaut nach: Die Verfassung des Deutschen Reichs vom 11. August 1919 (RGBl. 1919, S. 1383).
   Rechtschreibung des Originals (z. B. „muß“). Kürzungen als […]. */
export const ARTIKEL_1919 = {
  "1": { titel: "Art. 1", text: "Das Deutsche Reich ist eine Republik. Die Staatsgewalt geht vom Volke aus." },
  "21": { titel: "Art. 21", text: "Die Abgeordneten sind Vertreter des ganzen Volkes. Sie sind nur ihrem Gewissen unterworfen und an Aufträge nicht gebunden." },
  "22": { titel: "Art. 22 Abs. 1", text: "Die Abgeordneten werden in allgemeiner, gleicher, unmittelbarer und geheimer Wahl von den über zwanzig Jahre alten Männern und Frauen nach den Grundsätzen der Verhältniswahl gewählt. […]" },
  "23": { titel: "Art. 23 Abs. 1", text: "Der Reichstag wird auf vier Jahre gewählt. […]" },
  "25": { titel: "Art. 25", text: "Der Reichspräsident kann den Reichstag auflösen, jedoch nur einmal aus dem gleichen Anlaß. Die Neuwahl findet spätestens am sechzigsten Tage nach der Auflösung statt." },
  "41": { titel: "Art. 41 Abs. 1", text: "Der Reichspräsident wird vom ganzen deutschen Volke gewählt." },
  "43": { titel: "Art. 43 Abs. 1", text: "Das Amt des Reichspräsidenten dauert sieben Jahre. Wiederwahl ist zulässig." },
  "47": { titel: "Art. 47", text: "Der Reichspräsident hat den Oberbefehl über die gesamte Wehrmacht des Reichs." },
  "48": { titel: "Art. 48 Abs. 2, 3 und 5", text: "Der Reichspräsident kann, wenn im Deutschen Reiche die öffentliche Sicherheit und Ordnung erheblich gestört oder gefährdet wird, die zur Wiederherstellung der öffentlichen Sicherheit und Ordnung nötigen Maßnahmen treffen, erforderlichenfalls mit Hilfe der bewaffneten Macht einschreiten. Zu diesem Zwecke darf er vorübergehend die in den Artikeln 114, 115, 117, 118, 123, 124 und 153 festgesetzten Grundrechte ganz oder zum Teil außer Kraft setzen. [Abs. 3:] Von allen gemäß Abs. 1 oder Abs. 2 dieses Artikels getroffenen Maßnahmen hat der Reichspräsident unverzüglich dem Reichstag Kenntnis zu geben. Die Maßnahmen sind auf Verlangen des Reichstags außer Kraft zu setzen. […] [Abs. 5:] Das Nähere bestimmt ein Reichsgesetz." },
  "50": { titel: "Art. 50", text: "Alle Anordnungen und Verfügungen des Reichspräsidenten, auch solche auf dem Gebiete der Wehrmacht, bedürfen zu ihrer Gültigkeit der Gegenzeichnung durch den Reichskanzler oder den zuständigen Reichsminister. […]" },
  "53": { titel: "Art. 53", text: "Der Reichskanzler und auf seinen Vorschlag die Reichsminister werden vom Reichspräsidenten ernannt und entlassen." },
  "54": { titel: "Art. 54", text: "Der Reichskanzler und die Reichsminister bedürfen zu ihrer Amtsführung des Vertrauens des Reichstags. Jeder von ihnen muß zurücktreten, wenn ihm der Reichstag durch ausdrücklichen Beschluß sein Vertrauen entzieht." },
  "56": { titel: "Art. 56", text: "Der Reichskanzler bestimmt die Richtlinien der Politik und trägt dafür gegenüber dem Reichstag die Verantwortung. […]" },
  "60": { titel: "Art. 60", text: "Zur Vertretung der deutschen Länder bei der Gesetzgebung und Verwaltung des Reichs wird ein Reichsrat gebildet." },
  "63": { titel: "Art. 63 Abs. 1", text: "Die Länder werden im Reichsrat durch Mitglieder ihrer Regierungen vertreten. […]" },
  "68": { titel: "Art. 68", text: "Die Gesetzesvorlagen werden von der Reichsregierung oder aus der Mitte des Reichstags eingebracht. Die Reichsgesetze werden vom Reichstag beschlossen." },
  "73": { titel: "Art. 73 Abs. 3", text: "Ein Volksentscheid ist ferner herbeizuführen, wenn ein Zehntel der Stimmberechtigten das Begehren nach Vorlegung eines Gesetzentwurfs stellt. […]" },
  "74": { titel: "Art. 74 (zusammengefasst)", text: "Gegen Gesetze des Reichstags kann der Reichsrat Einspruch einlegen. Bleibt der Reichstag danach mit Zweidrittelmehrheit bei seinem Beschluss, muss der Reichspräsident das Gesetz verkünden oder einen Volksentscheid anordnen. Ohne Zweidrittelmehrheit kann der Präsident einen Volksentscheid anordnen, sonst kommt das Gesetz nicht zustande.", zusammenfassung: true },
  "102": { titel: "Art. 102", text: "Die Richter sind unabhängig und nur dem Gesetz unterworfen." },
  "109": { titel: "Art. 109 Abs. 1 und 2", text: "Alle Deutschen sind vor dem Gesetze gleich. Männer und Frauen haben grundsätzlich dieselben staatsbürgerlichen Rechte und Pflichten." },
  "118": { titel: "Art. 118 Abs. 1", text: "Jeder Deutsche hat das Recht, innerhalb der Schranken der allgemeinen Gesetze seine Meinung durch Wort, Schrift, Druck, Bild oder in sonstiger Weise frei zu äußern. […]" },
  "123": { titel: "Art. 123 Abs. 1", text: "Alle Deutschen haben das Recht, sich ohne Anmeldung oder besondere Erlaubnis friedlich und unbewaffnet zu versammeln." }
};
export const QUELLE_1919 = "Die Verfassung des Deutschen Reichs vom 11. August 1919 (Reichsgesetzblatt 1919, S. 1383).";

/* Artikel der Reichsverfassung von 1871. Rechtschreibung des Originals (z. B. „Bundesrath“). */
export const ARTIKEL_1871 = {
  "5": { titel: "Art. 5 Abs. 1", text: "Die Reichsgesetzgebung wird ausgeübt durch den Bundesrath und den Reichstag. Die Übereinstimmung der Mehrheitsbeschlüsse beider Versammlungen ist zu einem Reichsgesetze erforderlich und ausreichend." },
  "11": { titel: "Art. 11 Abs. 1", text: "Das Präsidium des Bundes steht dem Könige von Preußen zu, welcher den Namen Deutscher Kaiser führt. […]" },
  "15": { titel: "Art. 15 Abs. 1", text: "Der Vorsitz im Bundesrathe und die Leitung der Geschäfte steht dem Reichskanzler zu, welcher vom Kaiser zu ernennen ist." },
  "17": { titel: "Art. 17", text: "Dem Kaiser steht die Ausfertigung und Verkündigung der Reichsgesetze und die Überwachung der Ausführung derselben zu. Die Anordnungen und Verfügungen des Kaisers werden im Namen des Reichs erlassen und bedürfen zu ihrer Gültigkeit der Gegenzeichnung des Reichskanzlers, welcher dadurch die Verantwortlichkeit übernimmt." },
  "20": { titel: "Art. 20 Abs. 1", text: "Der Reichstag geht aus allgemeinen und direkten Wahlen mit geheimer Abstimmung hervor." },
  "24": { titel: "Art. 24", text: "Die Legislaturperiode des Reichstages dauert drei Jahre. Zur Auflösung des Reichstages während derselben ist ein Beschluß des Bundesrathes unter Zustimmung des Kaisers erforderlich." },
  "63": { titel: "Art. 63 Abs. 1", text: "Die gesammte Landmacht des Reichs wird ein einheitliches Heer bilden, welches in Krieg und Frieden unter dem Befehle des Kaisers steht. […]" },
  "68": { titel: "Art. 68", text: "Der Kaiser kann, wenn die öffentliche Sicherheit in dem Bundesgebiete bedroht ist, einen jeden Theil desselben in Kriegszustand erklären. […]" }
};
export const QUELLE_1871 = "Verfassung des Deutschen Reichs vom 16. April 1871.";

/* Die Organe im Verfassungsschaubild. Gleiche Stelle im Schaubild für 1871 und 1919, damit der Vergleich sichtbar wird.
   aenderung: "neu" (Wandel), "gleich" (Kontinuität), "beides" */
export const ORGANE = [
  { id: "staatsoberhaupt", gewalt: "exekutive",
    j1919: { name: "Reichspräsident", info: "vom Volk gewählt, 7 Jahre", artikel: ["41", "43", "47", "48", "25", "53"],
      text: "Das Staatsoberhaupt. Er ernennt und entlässt den Reichskanzler, hat den Oberbefehl über die Reichswehr, kann den Reichstag auflösen und im Notfall eingreifen." },
    j1871: { name: "Kaiser", info: "König von Preußen, erblich", artikel: ["11", "15", "63", "68"],
      text: "Das Staatsoberhaupt. Kaiser ist immer der König von Preußen. Er ernennt den Reichskanzler und hat den Oberbefehl über das Heer." },
    aenderung: "beides" },
  { id: "regierung", gewalt: "exekutive",
    j1919: { name: "Reichsregierung", info: "Reichskanzler und Reichsminister", artikel: ["53", "54", "56", "50"],
      text: "Der Reichskanzler bestimmt die Richtlinien der Politik. Er wird vom Präsidenten ernannt, braucht aber das Vertrauen des Reichstags." },
    j1871: { name: "Reichskanzler", info: "vom Kaiser ernannt", artikel: ["15", "17"],
      text: "Der Reichskanzler leitet die Geschäfte. Er wird vom Kaiser ernannt und hängt vom Kaiser ab, nicht vom Reichstag. Das änderte erst die Oktoberreform 1918." },
    aenderung: "neu" },
  { id: "gericht", gewalt: "judikative",
    j1919: { name: "Gerichte", info: "Reichsgericht, Staatsgerichtshof", artikel: ["102"],
      text: "Die Richter sind unabhängig. Der Staatsgerichtshof entscheidet Streit zwischen Reich und Ländern." },
    j1871: { name: "Gerichte", info: "Reichsgericht (ab 1879)", artikel: [],
      text: "Das Reichsgericht in Leipzig war das oberste Gericht. Die Reichsverfassung selbst regelte die Gerichte kaum." },
    aenderung: "gleich" },
  { id: "militaer", gewalt: "exekutive",
    j1919: { name: "Reichswehr", info: "Oberbefehl: Reichspräsident", artikel: ["47"],
      text: "Den Oberbefehl hat der Reichspräsident. Seine Befehle brauchen aber die Unterschrift des Kanzlers oder eines Ministers." },
    j1871: { name: "Heer", info: "Oberbefehl: Kaiser", artikel: ["63"],
      text: "Das Heer steht in Krieg und Frieden unter dem Befehl des Kaisers." },
    aenderung: "beides" },
  { id: "parlament", gewalt: "legislative",
    j1919: { name: "Reichstag", info: "Verhältniswahl, 4 Jahre", artikel: ["21", "22", "23", "68", "54"],
      text: "Das Parlament. Es beschließt die Gesetze und kann dem Kanzler das Vertrauen entziehen. Die Sitze werden nach dem Anteil der Stimmen verteilt." },
    j1871: { name: "Reichstag", info: "Mehrheitswahl, 3 Jahre (ab 1888: 5)", artikel: ["20", "5", "24"],
      text: "Das Parlament. Gesetze brauchen die Zustimmung von Reichstag und Bundesrat. Gewählt wird in Wahlkreisen: Wer dort die Mehrheit holt, bekommt den Sitz." },
    aenderung: "beides" },
  { id: "laendervertretung", gewalt: "legislative",
    j1919: { name: "Reichsrat", info: "Vertreter der Länderregierungen", artikel: ["60", "63", "74"],
      text: "Hier sind die Länder vertreten. Er kann gegen Gesetze nur Einspruch einlegen, den der Reichstag überstimmen kann." },
    j1871: { name: "Bundesrat", info: "Vertreter der Fürsten und freien Städte", artikel: ["5"],
      text: "Die Vertretung der 25 Bundesstaaten. Ohne seine Zustimmung gibt es kein Gesetz. Preußen hat 17 von 58 Stimmen." },
    aenderung: "beides" },
  { id: "grundrechte", gewalt: "",
    j1919: { name: "Grundrechte", info: "Art. 109–165", artikel: ["109", "118", "123"],
      text: "Rechte jedes Einzelnen gegenüber dem Staat, zum Beispiel Gleichheit, Meinungs- und Versammlungsfreiheit." },
    j1871: { name: "keine Grundrechte", info: "nicht in der Reichsverfassung", artikel: [],
      text: "Die Reichsverfassung von 1871 enthielt keinen Katalog von Grundrechten." },
    aenderung: "neu" },
  { id: "volksentscheid", gewalt: "",
    j1919: { name: "Volksentscheid", info: "auf Volksbegehren", artikel: ["73"],
      text: "Ein Zehntel der Wahlberechtigten kann verlangen, dass das Volk selbst über ein Gesetz abstimmt." },
    j1871: { name: "keine Volks\u00adabstimmung", info: "nicht vorgesehen", artikel: [],
      text: "Das Volk konnte nicht selbst über Gesetze abstimmen." },
    aenderung: "neu" },
  { id: "laender", gewalt: "",
    j1919: { name: "Länderregierungen", info: "gewählt von den Landtagen", artikel: ["63"],
      text: "Die Länder haben gewählte Parlamente (Landtage) und Regierungen. Ihre Regierungen schicken Vertreter in den Reichsrat." },
    j1871: { name: "Regierungen der Bundesstaaten", info: "Fürsten und freie Städte", artikel: [],
      text: "In den Bundesstaaten regierten Könige, Herzöge und Fürsten, in Hamburg, Bremen und Lübeck der Senat. In Preußen galt das Dreiklassenwahlrecht." },
    aenderung: "beides" },
  { id: "volk", gewalt: "",
    j1919: { name: "Wahlberechtigte", info: "Männer und Frauen ab 20 Jahren", artikel: ["1", "22", "41"],
      text: "„Die Staatsgewalt geht vom Volke aus.“ Erstmals dürfen Frauen wählen." },
    j1871: { name: "Wahlberechtigte", info: "nur Männer ab 25 Jahren", artikel: ["20"],
      text: "Den Reichstag wählen alle Männer ab 25 Jahren, Frauen dürfen nicht wählen. Kaiser und Bundesrat werden nicht gewählt." },
    aenderung: "neu" }
];

/* Pfeile im Schaubild: von, nach, Beschriftung (mit Artikel) */
export const VERBINDUNGEN = {
  j1919: [
    { von: "volk", nach: "parlament", text: "wählen" },
    { von: "volk", nach: "staatsoberhaupt", text: "wählen" },
    { von: "volk", nach: "laender", text: "wählen Landtage" },
    { von: "volk", nach: "volksentscheid", text: "können verlangen" },
    { von: "laender", nach: "laendervertretung", text: "entsenden" },
    { von: "staatsoberhaupt", nach: "regierung", text: "ernennt und entlässt (Art. 53)" },
    { von: "parlament", nach: "regierung", text: "Vertrauen nötig (Art. 54)" },
    { von: "staatsoberhaupt", nach: "parlament", text: "kann auflösen (Art. 25)" },
    { von: "staatsoberhaupt", nach: "militaer", text: "Oberbefehl (Art. 47)" },
    { von: "laendervertretung", nach: "parlament", text: "Einspruch (Art. 74)" }
  ],
  j1871: [
    { von: "volk", nach: "parlament", text: "wählen" },
    { von: "laender", nach: "laendervertretung", text: "entsenden" },
    { von: "staatsoberhaupt", nach: "regierung", text: "ernennt (Art. 15)" },
    { von: "staatsoberhaupt", nach: "militaer", text: "Oberbefehl (Art. 63)" },
    { von: "laendervertretung", nach: "parlament", text: "kann mit Zustimmung des Kaisers auflösen (Art. 24)" }
  ]
};

/* Wege durch die Verfassung: Schritt für Schritt leuchtet das Schaubild auf */
export const WEGE = {
  j1919: [
    { id: "gesetz", titel: "Wie entsteht ein Gesetz?", schritte: [
      { organ: "regierung", text: "Die Reichsregierung oder Abgeordnete des Reichstags bringen einen Gesetzentwurf ein.", artikel: "68" },
      { organ: "parlament", text: "Der Reichstag beschließt das Gesetz.", artikel: "68" },
      { organ: "laendervertretung", text: "Der Reichsrat kann Einspruch einlegen. Dann stimmt der Reichstag noch einmal ab.", artikel: "74" },
      { organ: "parlament", text: "Bleibt der Reichstag mit Zweidrittelmehrheit dabei, kommt das Gesetz – oder das Volk entscheidet.", artikel: "74" },
      { organ: "staatsoberhaupt", text: "Der Reichspräsident fertigt das Gesetz aus. Kanzler oder Minister unterschreiben mit.", artikel: "50" }
    ] },
    { id: "kanzler", titel: "Wie wird man Reichskanzler – und wie verliert man das Amt?", schritte: [
      { organ: "staatsoberhaupt", text: "Der Reichspräsident ernennt den Reichskanzler.", artikel: "53" },
      { organ: "parlament", text: "Der Kanzler braucht das Vertrauen des Reichstags. Er ist dem Reichstag verantwortlich.", artikel: "54" },
      { organ: "parlament", text: "Entzieht ihm der Reichstag ausdrücklich das Vertrauen, muss er zurücktreten.", artikel: "54" },
      { organ: "staatsoberhaupt", text: "Der Reichspräsident kann den Kanzler aber auch selbst entlassen.", artikel: "53" },
      { organ: "staatsoberhaupt", text: "Und er kann den Reichstag auflösen. Dann wird innerhalb von 60 Tagen neu gewählt.", artikel: "25" }
    ] },
    { id: "notfall", titel: "Was darf der Reichspräsident im Notfall?", schritte: [
      { organ: "staatsoberhaupt", text: "Sind Sicherheit und Ordnung erheblich gestört oder gefährdet, trifft der Präsident die nötigen Maßnahmen, notfalls mit der Reichswehr.", artikel: "48" },
      { organ: "grundrechte", text: "Dafür darf er vorübergehend einige Grundrechte außer Kraft setzen, zum Beispiel die Meinungs- und die Versammlungsfreiheit.", artikel: "48" },
      { organ: "regierung", text: "Seine Anordnungen gelten nur, wenn der Kanzler oder ein Minister mitunterschreibt.", artikel: "50" },
      { organ: "parlament", text: "Der Reichstag muss sofort informiert werden. Er kann verlangen, dass die Maßnahmen aufgehoben werden.", artikel: "48" },
      { organ: "staatsoberhaupt", text: "Aber: Der Präsident kann den Reichstag auflösen. Ein Gesetz, das Art. 48 genauer regeln sollte, wurde nie beschlossen.", artikel: "25" }
    ] }
  ],
  j1871: [
    { id: "gesetz", titel: "Wie entsteht ein Gesetz?", schritte: [
      { organ: "laendervertretung", text: "Der Bundesrat muss dem Gesetz zustimmen.", artikel: "5" },
      { organ: "parlament", text: "Der Reichstag muss dem Gesetz ebenfalls zustimmen.", artikel: "5" },
      { organ: "staatsoberhaupt", text: "Der Kaiser fertigt das Gesetz aus und verkündet es. Der Reichskanzler unterschreibt mit.", artikel: "17" }
    ] },
    { id: "kanzler", titel: "Wie wird man Reichskanzler – und wie verliert man das Amt?", schritte: [
      { organ: "staatsoberhaupt", text: "Der Kaiser ernennt den Reichskanzler.", artikel: "15" },
      { organ: "regierung", text: "Der Kanzler bleibt, solange der Kaiser ihm vertraut. Der Reichstag kann ihn nicht stürzen (bis zur Oktoberreform 1918).", artikel: "15" }
    ] },
    { id: "notfall", titel: "Was darf der Kaiser im Notfall?", schritte: [
      { organ: "staatsoberhaupt", text: "Ist die öffentliche Sicherheit bedroht, kann der Kaiser jeden Teil des Reiches in den Kriegszustand erklären.", artikel: "68" },
      { organ: "militaer", text: "Dann hat das Militär die vollziehende Gewalt. Den Oberbefehl hat der Kaiser.", artikel: "63" }
    ] }
  ],
  beleg: "1871 Notfall: Art. 68 RV verweist auf das preußische Belagerungszustandsgesetz von 1851 (vollziehende Gewalt geht auf die Militärbefehlshaber über) – prüfen"
};

export const VERFASSUNG = {
  id: "verfassung",
  titel: "Die politische Ordnung der Weimarer Republik",
  untertitel: "Die Verfassung von 1919 im Vergleich mit dem Kaiserreich",
  buch: "Buch S. 110 f.",
  problemfrage: "Wie unterschied sich die Weimarer Verfassung von der des Kaiserreichs?",
  schritte: [
    { id: "einstieg", kurz: "Weimar", titel: "Weimar, Februar 1919" },
    { id: "schaubild", kurz: "Schaubild", titel: "Das Verfassungsschaubild erkunden",
      auftrag: "Tippt Felder im Schaubild an und lest die Artikel. Habt ihr das richtige Feld gefunden, wählt es als Antwort." },
    { id: "wege", kurz: "Wege", titel: "Wege durch die Verfassung",
      auftrag: "Verfolgt die drei Wege Schritt für Schritt. Beantwortet danach die Frage." },
    { id: "vergleich", kurz: "1871 – 1919", titel: "Kaiserreich und Republik",
      auftrag: "Schaltet zwischen 1871 und 1919 um. Entscheidet für jede Zeile: Was hat sich verändert, was ist geblieben?" },
    { id: "sicherung", kurz: "Tabelle", titel: "Vergleich: Reichsverfassung 1871 und Weimarer Verfassung",
      auftrag: "Übertragt die Tabelle ins Heft (Buch S. 111, Aufgabe 2 a)." },
    { id: "urteil", kurz: "Urteil", titel: "„Die demokratischste Demokratie der Welt“?" }
  ],
  einstieg: {
    text: [
      "Am 19. Januar 1919 wählen die Deutschen eine [[Nationalversammlung]]. Zum ersten Mal dürfen Frauen wählen, das Wahlalter ist auf 20 Jahre gesenkt. Die Wahlbeteiligung liegt bei 83 Prozent.",
      "Weil es in Berlin unruhig ist, tritt die Nationalversammlung am 6. Februar im Nationaltheater in Weimar zusammen. Sie soll Deutschland eine Verfassung geben."
    ],
    frage: "Keine Partei hat die Mehrheit. Welche Parteien müssen zusammenarbeiten, damit es mindestens 212 Stimmen gibt?",
    hinweis: "Tippt Parteien an, bis ihr eine Mehrheit habt."
  },
  /* Fragen am Schaubild: richtig ist das Feld „organ“ */
  schaubildFragen: [
    { frage: "Wer wählt den Reichspräsidenten?", organ: "volk", artikel: "41",
      erklaerung: "Das ganze Volk wählt den Reichspräsidenten direkt, alle sieben Jahre (Art. 41, 43)." },
    { frage: "Wer beschließt die Gesetze?", organ: "parlament", artikel: "68",
      erklaerung: "Der Reichstag beschließt die Gesetze (Art. 68). Der Reichsrat kann nur Einspruch einlegen." },
    { frage: "Wer ernennt den Reichskanzler?", organ: "staatsoberhaupt", artikel: "53",
      erklaerung: "Der Reichspräsident ernennt und entlässt den Kanzler (Art. 53). Im Amt bleiben kann der Kanzler aber nur mit dem Vertrauen des Reichstags (Art. 54)." },
    { frage: "Wo steht, dass Männer und Frauen dieselben Rechte haben?", organ: "grundrechte", artikel: "109",
      erklaerung: "In den Grundrechten: „Männer und Frauen haben grundsätzlich dieselben staatsbürgerlichen Rechte und Pflichten“ (Art. 109)." },
    { frage: "Wer hat den Oberbefehl über die Reichswehr?", organ: "staatsoberhaupt", artikel: "47",
      erklaerung: "Der Reichspräsident (Art. 47). Seine Befehle brauchen aber die Unterschrift des Kanzlers oder eines Ministers (Art. 50)." }
  ],
  /* Frage nach den Wegen */
  festhalten: {
    wege: {
      frage: "Was zeigen die drei Wege über die Macht des Reichspräsidenten?",
      optionen: [
        { text: "Er ist stark: Er ernennt den Kanzler, kann den Reichstag auflösen und im Notfall eingreifen. Aber er braucht für seine Anordnungen die Unterschrift des Kanzlers oder eines Ministers.", richtig: true,
          erklaerung: "Richtig. Der Präsident hat viel Macht, aber nicht allein: Kanzler oder Minister müssen mitunterschreiben (Art. 50), und der Reichstag kann Notmaßnahmen aufheben lassen (Art. 48)." },
        { text: "Er hat fast nichts zu sagen. Alle Macht liegt beim Reichstag.",
          erklaerung: "Schaut noch einmal auf die Wege „Kanzler“ und „Notfall“: Der Präsident ernennt den Kanzler, kann den Reichstag auflösen und im Notfall Grundrechte außer Kraft setzen." },
        { text: "Er kann ganz allein regieren, ohne Kanzler und ohne Reichstag.",
          erklaerung: "Allein geht es nicht: Seine Anordnungen brauchen die Unterschrift des Kanzlers oder eines Ministers (Art. 50). Und der Reichstag kann Notmaßnahmen aufheben lassen (Art. 48)." }
      ]
    }
  },
  /* Kontinuität und Wandel: je Zeile zulässige Antworten */
  vergleich: [
    { id: "oberhaupt", organ: "staatsoberhaupt", zeile: "Staatsoberhaupt",
      a1871: "Kaiser (König von Preußen), erblich", a1919: "Reichspräsident, vom Volk gewählt für 7 Jahre",
      zulaessig: ["beides"],
      erklaerung: "Beides: Statt eines erblichen Kaisers gibt es einen gewählten Präsidenten (Wandel). Aber auch er ernennt den Kanzler, hat den Oberbefehl und Notrechte (Kontinuität). Historiker nennen ihn deshalb manchmal einen „Ersatzkaiser“." },
    { id: "wahlrecht", organ: "volk", zeile: "Wer wählt den Reichstag?",
      a1871: "Männer ab 25, Mehrheitswahl in Wahlkreisen", a1919: "Männer und Frauen ab 20, Verhältniswahl",
      zulaessig: ["wandel"],
      erklaerung: "Wandel: Frauen wählen, das Wahlalter sinkt, und die Sitze werden nach dem Stimmenanteil verteilt." },
    { id: "kanzler", organ: "regierung", zeile: "Wem ist der Reichskanzler verantwortlich?",
      a1871: "dem Kaiser", a1919: "dem Reichstag (Vertrauen nötig); ernannt vom Präsidenten",
      zulaessig: ["wandel", "beides"],
      erklaerung: "Vor allem Wandel: Der Reichstag kann den Kanzler stürzen (Art. 54). Kontinuität bleibt darin, dass das Staatsoberhaupt ihn ernennt. Die Abhängigkeit vom Reichstag kam übrigens schon mit der Oktoberreform 1918." },
    { id: "laender", organ: "laendervertretung", zeile: "Vertretung der Länder",
      a1871: "Bundesrat der Fürsten und freien Städte, muss Gesetzen zustimmen", a1919: "Reichsrat der Länderregierungen, nur Einspruch",
      zulaessig: ["beides"],
      erklaerung: "Beides: Deutschland bleibt ein Bundesstaat mit einer Ländervertretung (Kontinuität). Aber dort sitzen jetzt Vertreter gewählter Regierungen, und sie haben weniger Macht (Wandel)." },
    { id: "grundrechte", organ: "grundrechte", zeile: "Grundrechte",
      a1871: "keine in der Reichsverfassung", a1919: "Grundrechte in Art. 109–165",
      zulaessig: ["wandel"],
      erklaerung: "Wandel: Zum ersten Mal stehen Grundrechte in der Reichsverfassung." },
    { id: "notfall", organ: "staatsoberhaupt", zeile: "Notfall",
      a1871: "Kaiser kann den Kriegszustand erklären (Art. 68)", a1919: "Präsident kann Maßnahmen treffen und Grundrechte außer Kraft setzen; Reichstag kann Aufhebung verlangen (Art. 48)",
      zulaessig: ["beides", "kontinuitaet"],
      erklaerung: "Vor allem Kontinuität: Schon der Kaiser hatte ein Notrecht. Neu ist, dass der Reichstag die Aufhebung verlangen kann." }
  ],
  vergleichArten: { wandel: "Wandel", kontinuitaet: "Kontinuität", beides: "beides" },
  urteil: {
    zitat: "Nirgends in der Welt ist die Demokratie konsequenter durchgeführt als in der neuen deutschen Verfassung. Die deutsche Republik ist fortan die demokratischste Demokratie der Welt.",
    wer: "Eduard David (SPD), Reichsinnenminister, in der Nationalversammlung am 31. Juli 1919",
    quelle: "Zitat nach Buch S. 111, Aufgabe 3",
    beleg: "Sprecher und Datum prüfen (Verhandlungen der Nationalversammlung, 31.7.1919)",
    fall: {
      titel: "Ein Gedankenspiel: Was passiert, wenn sich keine Mehrheit findet?",
      text: "1919 fand sich eine Mehrheit: SPD, Zentrum und DDP bildeten die Weimarer Koalition. Aber was erlaubt die Verfassung, wenn die Parteien keine gemeinsame Regierung bilden?",
      schritte: [
        { organ: "staatsoberhaupt", text: "Der Präsident ernennt trotzdem einen Kanzler, auch ohne Mehrheit im Reichstag.", artikel: "53" },
        { organ: "parlament", text: "Der Reichstag kann dem Kanzler das Vertrauen entziehen. Dafür braucht es aber eine Mehrheit, die sich auf diesen Beschluss einigt.", artikel: "54" },
        { organ: "staatsoberhaupt", text: "Statt Gesetzen kann der Präsident Notmaßnahmen erlassen, wenn er die Ordnung gefährdet sieht. Der Kanzler unterschreibt mit.", artikel: "48" },
        { organ: "parlament", text: "Der Reichstag kann die Aufhebung verlangen.", artikel: "48" },
        { organ: "staatsoberhaupt", text: "Dann kann der Präsident den Reichstag auflösen. Neuwahl in 60 Tagen.", artikel: "25" }
      ],
      frage: "Die Verfassung öffnet einen Weg, auf dem regiert werden kann, ohne dass der Reichstag Gesetze beschließt. Viele Abgeordnete dachten 1919 dabei an Aufstände wie im Winter 1918/19."
    },
    skala: ["stimme gar nicht zu", "stimme eher nicht zu", "teils, teils", "stimme eher zu", "stimme voll zu"],
    begruendung: "Begründet eure Position mit mindestens zwei Artikeln aus dem Schaubild."
  }
};

/* Wahl zur Nationalversammlung vom 19. Januar 1919 (reales Ergebnis) */
export const WAHLERGEBNIS = {
  sitze: 423, beteiligung: "83 Prozent",
  parteien: [
    { id: "spd", name: "SPD", lang: "Sozialdemokratische Partei (MSPD)", prozent: "37,9", sitze: 165, farbe: "#b3302a" },
    { id: "z", name: "Zentrum", lang: "Zentrum (katholisch)", prozent: "19,7", sitze: 91, farbe: "#2f2a26" },
    { id: "ddp", name: "DDP", lang: "Deutsche Demokratische Partei (liberal)", prozent: "18,5", sitze: 75, farbe: "#c99a35" },
    { id: "dnvp", name: "DNVP", lang: "Deutschnationale Volkspartei", prozent: "10,3", sitze: 44, farbe: "#41566b" },
    { id: "uspd", name: "USPD", lang: "Unabhängige Sozialdemokraten", prozent: "7,6", sitze: 22, farbe: "#7d1a14" },
    { id: "dvp", name: "DVP", lang: "Deutsche Volkspartei", prozent: "4,4", sitze: 19, farbe: "#6b7f5a" }
  ],
  hinweis: "Die KPD hat die Wahl boykottiert und keinen Sitz. Die übrigen Sitze gingen an kleinere Parteien.",
  koalition: ["spd", "z", "ddp"],
  koalitionText: "Tatsächlich bildeten SPD, Zentrum und DDP die „Weimarer Koalition“. Sie hatte eine große Mehrheit und beschloss am 31. Juli 1919 die Verfassung mit 262 zu 75 Stimmen.",
  beleg: "Konzept Weimar-Simulation 5.2; Abstimmung 31.7.1919 (Bundestag Kalenderblatt). Summe der sechs Parteien 416, Rest kleine Parteien – prüfen"
};

/* ---------- Worterklärungen: höchstens drei Sätze ---------- */
export const GLOSSAR = {
  "Rätesystem": "Arbeiter, Soldaten und Bauern wählen in ihren Betrieben Räte. Die Räte wählen Stufe für Stufe die nächsthöheren Räte und regieren statt eines Parlaments.",
  "Basisgruppe": "Die unterste Stufe im Rätesystem: die Belegschaft einer Fabrik, die Soldaten eines Regiments, die Bauern einer Genossenschaft oder die Beschäftigten einer Behörde.",
  "Delegierte": "Gewählte Vertreter, die für ihre Gruppe in einem höheren Rat abstimmen.",
  "imperatives Mandat": "Die Gewählten müssen so abstimmen, wie ihre Wähler es ihnen auftragen. Tun sie es nicht, können sie jederzeit abberufen werden.",
  "freies Mandat": "Abgeordnete sind nur ihrem Gewissen verpflichtet und an keine Aufträge gebunden. Abwählen kann man sie erst bei der nächsten Wahl.",
  "abberufen": "Jemanden aus seinem Amt holen, bevor die Amtszeit vorbei ist.",
  "Gewaltenteilung": "Die Staatsgewalt wird auf drei Bereiche verteilt: Gesetze machen (Legislative), Gesetze ausführen (Exekutive) und Recht sprechen (Judikative). So kontrollieren sie sich gegenseitig.",
  "Legislative": "Die gesetzgebende Gewalt, meist das Parlament.",
  "Exekutive": "Die ausführende Gewalt: Regierung und Verwaltung.",
  "Judikative": "Die rechtsprechende Gewalt: die Gerichte.",
  "Gemeineigentum": "Etwas gehört nicht einem Besitzer, sondern der Allgemeinheit oder dem Staat. Man sprach damals von Sozialisierung.",
  "Rätekongress": "Die Versammlung der Arbeiter- und Soldatenräte aus dem ganzen Deutschen Reich im Dezember 1918 in Berlin.",
  "Nationalversammlung": "Ein vom Volk gewähltes Parlament, das eine neue Verfassung ausarbeitet.",
  "Verfassung": "Das Grundgesetz eines Staates. Es regelt, wer die Macht hat, wie sie verteilt ist und welche Rechte die Menschen haben.",
  "Verhältniswahl": "Jede Partei bekommt so viele Sitze, wie es ihrem Anteil an den Stimmen entspricht.",
  "Mehrheitswahl": "Das Land ist in Wahlkreise geteilt. Wer im Wahlkreis die meisten Stimmen holt, bekommt den Sitz, die anderen Stimmen gehen verloren.",
  "Koalition": "Mehrere Parteien regieren gemeinsam, weil keine allein die Mehrheit hat.",
  "Grundrechte": "Rechte, die jeder Mensch gegenüber dem Staat hat, zum Beispiel Meinungsfreiheit oder Gleichheit vor dem Gesetz.",
  "Notverordnung": "Eine Anordnung des Reichspräsidenten nach Artikel 48, die ohne Beschluss des Reichstags gilt.",
  "Gegenzeichnung": "Die zweite Unterschrift unter einer Anordnung. Wer gegenzeichnet, übernimmt die Verantwortung.",
  "Volksentscheid": "Das Volk stimmt selbst über ein Gesetz ab, nicht das Parlament.",
  "Kontinuität": "Etwas bleibt über einen Umbruch hinweg bestehen.",
  "Wandel": "Etwas verändert sich.",
  "Oktoberreform": "Verfassungsänderung vom Oktober 1918, kurz vor Kriegsende: Der Reichskanzler brauchte nun das Vertrauen des Reichstags.",
  "Proletariat": "Die Arbeiterschaft, die nichts besitzt außer ihrer Arbeitskraft.",
  "Spartakusbund": "Eine kleine Gruppe linksradikaler Sozialisten um Karl Liebknecht und Rosa Luxemburg. Sie wollten eine Räterepublik nach russischem Vorbild.",
  "MSPD": "Mehrheitssozialdemokraten, die größte Arbeiterpartei. Sie wollte ein gewähltes Parlament.",
  "USPD": "Unabhängige Sozialdemokraten. Sie hatten sich im Krieg von der SPD abgespalten und wollten den Staat stärker umbauen."
};

/* Porträts (gemalt, keine echten Personen) */
export const BILDER = { ordner: "bilder/", endung: "-zufrieden.webp" };
