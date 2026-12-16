# Porträts für die Weimar-Simulation: Prompts für das Bildmodell

Stand: 16.12.2026, angepasst an AIS-Chat mit GPT-Image-1.5. Die gezeichneten Figuren in `portraets.js` sind
Platzhalter. Sie werden durch gemalte Bilder ersetzt.

## 1. Einstellungen in AIS-Chat

- **Modell:** GPT-Image-1.5
- **Bildstil:** „Kein Stil“. Den Stil beschreibt der Prompt selbst; ein voreingestellter Stil würde ihn überlagern.
- **Format:** Querformat, wenn es angeboten wird (3:2). Gibt es nur „Quadratisch“, geht das auch.
  Dann muss der Kopf aber genau in der Bildmitte liegen, weil das Spiel oben und unten viel abschneidet.

## 2. Ablauf

Es sind 24 Bilder: 8 Gruppen mal 3 Gesichtsausdrücke. Unten steht für jedes Bild ein fertiger Prompt.
Jeder Prompt ist vollständig: Man kopiert den ganzen Kasten und klickt auf „Bild generieren“.

1. Pro Gruppe zuerst das Bild **zufrieden** erzeugen und speichern.
2. Für **unruhig** und **verprellt** dieses Bild über die Büroklammer anhängen und dann den Prompt
   einfügen. So bleibt es dieselbe Person. Klappt das Anhängen nicht, den ersten Satz („Es ist dieselbe
   Person wie im angehängten Bild …“) weglassen. Dann sieht die Person aber etwas anders aus.
3. Tipp: Zuerst eine Gruppe ganz durchspielen (zum Beispiel `gew`). Erst wenn der Stil gefällt, die anderen machen.
4. Speichern unter dem Namen über dem Kasten, zum Beispiel `gew-zufrieden.png`.

## 3. Einbau ins Spiel

- Die 24 Dateien in diesen Ordner (`weimar-simulation/bilder/`) legen.
- In `content.js` bei `BILDER` die Endung eintragen (`"png"`, `"jpg"` oder `"webp"`) und `an: true` setzen.
- Die Bilder sind groß (oft 2–3 MB). Für schnelles Laden auf den iPads verkleinere ich sie gern auf etwa
  960 × 640 Pixel. Die Originale einfach in den Ordner legen und Bescheid geben.
- Zum Vergleich: `vorlage-alle.jpg` zeigt alle 24 Platzhalter, `vorlagen/` jede Gruppe einzeln.
  Sie zeigen nur Aufbau und Inhalt, nicht den gewünschten Stil. Man muss sie nicht mitgeben.
- Offen: Soll die Bürgerliche Mitte eine Frau sein (zum Beispiel eine Lehrerin, die sich 1919 in einer liberalen
  Partei engagiert)? Dann schreibe ich die drei Prompts für `mit` um.

## Die 24 Prompts

### msp – MSPD-Basis

**`msp-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: eine Arbeiterin von etwa 35 Jahren, Mitglied der Sozialdemokratischen Partei (MSPD) in Berlin. Sie trägt einen dunklen blaugrauen Wollmantel über einer hochgeschlossenen hellen Bluse und einen schlichten Filzhut mit schmaler Krempe; die Haare sind hochgesteckt. Am Mantel steckt eine kleine rote Nelke. Ihr Gesicht ist ruhig, vernünftig und entschlossen, ein wenig müde von den Kriegsjahren.

Hintergrund: eine Berliner Straße mit hohen Mietshäusern in der Abenddämmerung im Winter, Gaslaternen, einige unscharfe Passanten.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`msp-unruhig`** (Bild `msp-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: eine Arbeiterin von etwa 35 Jahren, Mitglied der Sozialdemokratischen Partei (MSPD) in Berlin. Sie trägt einen dunklen blaugrauen Wollmantel über einer hochgeschlossenen hellen Bluse und einen schlichten Filzhut mit schmaler Krempe; die Haare sind hochgesteckt. Am Mantel steckt eine kleine rote Nelke. Ihr Gesicht ist ruhig, vernünftig und entschlossen, ein wenig müde von den Kriegsjahren.

Hintergrund: eine Berliner Straße mit hohen Mietshäusern in der Abenddämmerung im Winter, Gaslaternen, einige unscharfe Passanten.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`msp-verprellt`** (Bild `msp-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: eine Arbeiterin von etwa 35 Jahren, Mitglied der Sozialdemokratischen Partei (MSPD) in Berlin. Sie trägt einen dunklen blaugrauen Wollmantel über einer hochgeschlossenen hellen Bluse und einen schlichten Filzhut mit schmaler Krempe; die Haare sind hochgesteckt. Am Mantel steckt eine kleine rote Nelke. Ihr Gesicht ist ruhig, vernünftig und entschlossen, ein wenig müde von den Kriegsjahren.

Hintergrund: eine Berliner Straße mit hohen Mietshäusern in der Abenddämmerung im Winter, Gaslaternen, einige unscharfe Passanten.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### usp – USPD

**`usp-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren, Funktionär der Unabhängigen Sozialdemokraten (USPD), früher Lehrer oder Redakteur. Runde Brille mit dünnem Drahtgestell, gepflegter dunkler Schnurrbart, kurzes, seitlich gescheiteltes Haar, ein abgetragener dunkelgrauer Anzug mit Weste, weißer steifer Kragen, dunkelrote Krawatte. Er wirkt nachdenklich, gebildet und etwas ungeduldig.

Hintergrund: ein verrauchter, voller Versammlungssaal mit Holzbänken und den Umrissen vieler Zuhörer im warmen Lampenlicht.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`usp-unruhig`** (Bild `usp-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren, Funktionär der Unabhängigen Sozialdemokraten (USPD), früher Lehrer oder Redakteur. Runde Brille mit dünnem Drahtgestell, gepflegter dunkler Schnurrbart, kurzes, seitlich gescheiteltes Haar, ein abgetragener dunkelgrauer Anzug mit Weste, weißer steifer Kragen, dunkelrote Krawatte. Er wirkt nachdenklich, gebildet und etwas ungeduldig.

Hintergrund: ein verrauchter, voller Versammlungssaal mit Holzbänken und den Umrissen vieler Zuhörer im warmen Lampenlicht.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`usp-verprellt`** (Bild `usp-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren, Funktionär der Unabhängigen Sozialdemokraten (USPD), früher Lehrer oder Redakteur. Runde Brille mit dünnem Drahtgestell, gepflegter dunkler Schnurrbart, kurzes, seitlich gescheiteltes Haar, ein abgetragener dunkelgrauer Anzug mit Weste, weißer steifer Kragen, dunkelrote Krawatte. Er wirkt nachdenklich, gebildet und etwas ungeduldig.

Hintergrund: ein verrauchter, voller Versammlungssaal mit Holzbänken und den Umrissen vieler Zuhörer im warmen Lampenlicht.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### spa – Spartakus und Linksradikale

**`spa-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Mann von etwa 25 Jahren, Aktivist des Spartakusbundes, früher Fabrikarbeiter und Soldat. Er trägt eine flache Schirmmütze aus Stoff, eine schlichte feldgraue Uniformjacke ohne Abzeichen und einen roten Schal um den Hals; kurzes Haar, glatt rasiert. Er wirkt energisch, idealistisch und trotzig. Er hält nichts in den Händen.

Hintergrund: eine Demonstration in einer Berliner Straße, unscharfe rote Fahnen ohne Zeichen und eine Menschenmenge, kaltes graues Winterlicht mit rötlichem Schimmer.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`spa-unruhig`** (Bild `spa-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Mann von etwa 25 Jahren, Aktivist des Spartakusbundes, früher Fabrikarbeiter und Soldat. Er trägt eine flache Schirmmütze aus Stoff, eine schlichte feldgraue Uniformjacke ohne Abzeichen und einen roten Schal um den Hals; kurzes Haar, glatt rasiert. Er wirkt energisch, idealistisch und trotzig. Er hält nichts in den Händen.

Hintergrund: eine Demonstration in einer Berliner Straße, unscharfe rote Fahnen ohne Zeichen und eine Menschenmenge, kaltes graues Winterlicht mit rötlichem Schimmer.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`spa-verprellt`** (Bild `spa-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Mann von etwa 25 Jahren, Aktivist des Spartakusbundes, früher Fabrikarbeiter und Soldat. Er trägt eine flache Schirmmütze aus Stoff, eine schlichte feldgraue Uniformjacke ohne Abzeichen und einen roten Schal um den Hals; kurzes Haar, glatt rasiert. Er wirkt energisch, idealistisch und trotzig. Er hält nichts in den Händen.

Hintergrund: eine Demonstration in einer Berliner Straße, unscharfe rote Fahnen ohne Zeichen und eine Menschenmenge, kaltes graues Winterlicht mit rötlichem Schimmer.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### off – Offiziere

**`off-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein preußischer Offizier von etwa 55 Jahren, ein Oberst des alten kaiserlichen Heeres. Feldgraue Uniformjacke mit Stehkragen und feiner roter Paspelierung, feldgraue Schirmmütze mit rotem Band und zwei kleinen runden Kokarden, kurzer grauer Schnurrbart, aufrechte, strenge Haltung. Im Knopfloch ein schmales schwarz-weißes Ordensband. Kein Helm.

Hintergrund: der Hof einer Berliner Kaserne aus Backstein in grauem Winterlicht, ein Fahnenmast ohne Fahne.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`off-unruhig`** (Bild `off-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein preußischer Offizier von etwa 55 Jahren, ein Oberst des alten kaiserlichen Heeres. Feldgraue Uniformjacke mit Stehkragen und feiner roter Paspelierung, feldgraue Schirmmütze mit rotem Band und zwei kleinen runden Kokarden, kurzer grauer Schnurrbart, aufrechte, strenge Haltung. Im Knopfloch ein schmales schwarz-weißes Ordensband. Kein Helm.

Hintergrund: der Hof einer Berliner Kaserne aus Backstein in grauem Winterlicht, ein Fahnenmast ohne Fahne.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`off-verprellt`** (Bild `off-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein preußischer Offizier von etwa 55 Jahren, ein Oberst des alten kaiserlichen Heeres. Feldgraue Uniformjacke mit Stehkragen und feiner roter Paspelierung, feldgraue Schirmmütze mit rotem Band und zwei kleinen runden Kokarden, kurzer grauer Schnurrbart, aufrechte, strenge Haltung. Im Knopfloch ein schmales schwarz-weißes Ordensband. Kein Helm.

Hintergrund: der Hof einer Berliner Kaserne aus Backstein in grauem Winterlicht, ein Fahnenmast ohne Fahne.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### sol – Soldaten und Matrosen

**`sol-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Matrose von etwa 22 Jahren, Mitglied eines Matrosenrats im November 1918. Dunkelblaue Matrosenuniform mit breitem Kragen mit weißen Streifen und schwarzem Halstuch, runde Matrosenmütze mit glattem schwarzem Band, eine rote Armbinde am Oberarm. Offenes, selbstbewusstes Gesicht. Hinter ihm, unscharf, ein Soldat im feldgrauen Mantel.

Hintergrund: ein grauer Hafen im Dunst mit Kriegsschiffen und Kränen.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`sol-unruhig`** (Bild `sol-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Matrose von etwa 22 Jahren, Mitglied eines Matrosenrats im November 1918. Dunkelblaue Matrosenuniform mit breitem Kragen mit weißen Streifen und schwarzem Halstuch, runde Matrosenmütze mit glattem schwarzem Band, eine rote Armbinde am Oberarm. Offenes, selbstbewusstes Gesicht. Hinter ihm, unscharf, ein Soldat im feldgrauen Mantel.

Hintergrund: ein grauer Hafen im Dunst mit Kriegsschiffen und Kränen.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`sol-verprellt`** (Bild `sol-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein junger Matrose von etwa 22 Jahren, Mitglied eines Matrosenrats im November 1918. Dunkelblaue Matrosenuniform mit breitem Kragen mit weißen Streifen und schwarzem Halstuch, runde Matrosenmütze mit glattem schwarzem Band, eine rote Armbinde am Oberarm. Offenes, selbstbewusstes Gesicht. Hinter ihm, unscharf, ein Soldat im feldgrauen Mantel.

Hintergrund: ein grauer Hafen im Dunst mit Kriegsschiffen und Kränen.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### gew – Gewerkschaften

**`gew-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Gewerkschaftsfunktionär von etwa 50 Jahren, gelernter Metallarbeiter. Voller, leicht ergrauter Bart, flache Schirmmütze, dunkle Weste über einem kragenlosen Hemd mit hochgekrempelten Ärmeln, eine Uhrkette. Er wirkt kräftig, erfahren und pragmatisch.

Hintergrund: eine große Fabrik mit Schornsteinen und Rauch in der Abenddämmerung, am Tor die Umrisse von Arbeitern.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`gew-unruhig`** (Bild `gew-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Gewerkschaftsfunktionär von etwa 50 Jahren, gelernter Metallarbeiter. Voller, leicht ergrauter Bart, flache Schirmmütze, dunkle Weste über einem kragenlosen Hemd mit hochgekrempelten Ärmeln, eine Uhrkette. Er wirkt kräftig, erfahren und pragmatisch.

Hintergrund: eine große Fabrik mit Schornsteinen und Rauch in der Abenddämmerung, am Tor die Umrisse von Arbeitern.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`gew-verprellt`** (Bild `gew-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Gewerkschaftsfunktionär von etwa 50 Jahren, gelernter Metallarbeiter. Voller, leicht ergrauter Bart, flache Schirmmütze, dunkle Weste über einem kragenlosen Hemd mit hochgekrempelten Ärmeln, eine Uhrkette. Er wirkt kräftig, erfahren und pragmatisch.

Hintergrund: eine große Fabrik mit Schornsteinen und Rauch in der Abenddämmerung, am Tor die Umrisse von Arbeitern.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### unt – Unternehmer

**`unt-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Industrieller von etwa 60 Jahren, Besitzer einer großen Maschinenfabrik. Graues Haar, sorgfältig gestutzter grauer Schnurrbart, dunkler dreiteiliger Anzug mit hohem steifem Eckenkragen und dunkler Seidenkrawatte, goldene Uhrkette. Er wirkt ernst, selbstsicher und besorgt. Ohne Hut, ohne Zigarre, ohne übertriebene Gesichtszüge: ein würdevoller Geschäftsmann.

Hintergrund: ein holzgetäfeltes Büro mit einem großen Fenster, durch das man in der Ferne Fabrikhallen und Schornsteine sieht.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`unt-unruhig`** (Bild `unt-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Industrieller von etwa 60 Jahren, Besitzer einer großen Maschinenfabrik. Graues Haar, sorgfältig gestutzter grauer Schnurrbart, dunkler dreiteiliger Anzug mit hohem steifem Eckenkragen und dunkler Seidenkrawatte, goldene Uhrkette. Er wirkt ernst, selbstsicher und besorgt. Ohne Hut, ohne Zigarre, ohne übertriebene Gesichtszüge: ein würdevoller Geschäftsmann.

Hintergrund: ein holzgetäfeltes Büro mit einem großen Fenster, durch das man in der Ferne Fabrikhallen und Schornsteine sieht.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`unt-verprellt`** (Bild `unt-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Industrieller von etwa 60 Jahren, Besitzer einer großen Maschinenfabrik. Graues Haar, sorgfältig gestutzter grauer Schnurrbart, dunkler dreiteiliger Anzug mit hohem steifem Eckenkragen und dunkler Seidenkrawatte, goldene Uhrkette. Er wirkt ernst, selbstsicher und besorgt. Ohne Hut, ohne Zigarre, ohne übertriebene Gesichtszüge: ein würdevoller Geschäftsmann.

Hintergrund: ein holzgetäfeltes Büro mit einem großen Fenster, durch das man in der Ferne Fabrikhallen und Schornsteine sieht.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

### mit – Bürgerliche Mitte

**`mit-zufrieden`**

```
Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren aus dem Bürgertum, Rechtsanwalt oder Beamter, Anhänger einer liberalen Partei. Melone (runder steifer Hut), runde Brille, gestutzter Schnurrbart, brauner Mantel über einem Anzug mit weißem Kragen und Krawatte. Er wirkt anständig, vorsichtig und um Ordnung besorgt.

Hintergrund: ein klassizistisches öffentliches Gebäude mit Säulen im Abendlicht eines Wintertages.

Gesichtsausdruck: zufrieden und beruhigt – ein leichtes, zuversichtliches Lächeln, entspannte Augenbrauen, offener freundlicher Blick, lockere Schultern. Dezent, kein breites Grinsen.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`mit-unruhig`** (Bild `mit-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren aus dem Bürgertum, Rechtsanwalt oder Beamter, Anhänger einer liberalen Partei. Melone (runder steifer Hut), runde Brille, gestutzter Schnurrbart, brauner Mantel über einem Anzug mit weißem Kragen und Krawatte. Er wirkt anständig, vorsichtig und um Ordnung besorgt.

Hintergrund: ein klassizistisches öffentliches Gebäude mit Säulen im Abendlicht eines Wintertages.

Gesichtsausdruck: unruhig und skeptisch – die Augenbrauen leicht zusammengezogen, die Lippen zu einer geraden Linie gepresst, ein vorsichtiger, zweifelnder Blick, die Schultern leicht hochgezogen. Dezent, nicht übertrieben.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

**`mit-verprellt`** (Bild `mit-zufrieden` anhängen)

```
Es ist dieselbe Person wie im angehängten Bild: gleiches Gesicht, gleiches Alter, gleiche Kleidung, gleiche Haltung, gleicher Hintergrund, gleiches Licht und gleicher Malstil. Nur der Gesichtsausdruck ist anders. Ein gemaltes Porträt im Querformat, wie ein Ölgemälde aus der Zeit um 1910: weiche, sichtbare Pinselstriche, gedämpfte erdige Farben (Umbra, Schieferblau, Feldgrau, Ocker, wenige dunkelrote Akzente), warmes, tiefes Abendlicht im Winter von links, ein feines Streiflicht an der Kontur. Das Bild sieht eindeutig gemalt aus, nicht wie ein Foto. Genau eine Person, von der Brust an aufwärts, in der Bildmitte, leicht schräg zum Betrachter gedreht, der Blick geht zum Betrachter. Der Kopf steht im mittleren Drittel der Bildbreite; über dem Kopf bleibt etwas Hintergrund frei, das Kinn liegt etwas unterhalb der Bildmitte. Links und rechts der Person ist nur Hintergrund. Der Hintergrund füllt das ganze Bild, ist weicher und weniger detailliert gemalt als die Person.

Die Person: ein Mann von etwa 45 Jahren aus dem Bürgertum, Rechtsanwalt oder Beamter, Anhänger einer liberalen Partei. Melone (runder steifer Hut), runde Brille, gestutzter Schnurrbart, brauner Mantel über einem Anzug mit weißem Kragen und Krawatte. Er wirkt anständig, vorsichtig und um Ordnung besorgt.

Hintergrund: ein klassizistisches öffentliches Gebäude mit Säulen im Abendlicht eines Wintertages.

Gesichtsausdruck: verärgert und enttäuscht – die Augenbrauen nach unten und zusammengezogen, eine senkrechte Falte zwischen den Augen, die Mundwinkel nach unten, der Kiefer angespannt, ein harter, vorwurfsvoller Blick. Deutlich unzufrieden, aber ruhig: kein Schreien, keine Gewalt.

Die Person ist ein würdevoller, typischer Vertreter ihrer Gruppe, keine bekannte historische Persönlichkeit und keine Karikatur: natürliche Proportionen, Kleidung und Frisur wie in Berlin im Winter 1918/19. Im Bild gibt es keine Schrift, keine Buchstaben, keine Zahlen, keine Wappen oder Embleme außer den beschriebenen, keine Waffen, keinen Rahmen und keine Signatur.
```

## 4. Prüfliste vor dem Einbau

- **Darstellung, keine Quelle:** Wirkt das Bild klar gemalt? Ein fotoähnliches Bild könnten Schülerinnen und
  Schüler für ein historisches Foto halten. Dann neu erzeugen.
- **Keine echte Person:** Das Gesicht darf niemandem ähneln, etwa Ebert, Liebknecht, Luxemburg, Groener oder Noske.
- **Keine Karikatur:** Keine Figur wird lächerlich oder bedrohlich dargestellt, besonders nicht Spartakus
  und Unternehmer. Keine stereotypen Gesichtszüge.
- **Keine Waffen, keine Symbole:** keine Hakenkreuze, keine lesbare Schrift auf Fahnen oder Mützenbändern.
- **Zeitgemäß:** Kleidung um 1918, keine modernen Dinge. Keine Pickelhaube: An der Front hatte sie seit 1916 der Stahlhelm ersetzt, für das Porträt eines Offiziers passt die Schirmmütze.
- **Wiedererkennbar:** Sieht die Figur in allen drei Stimmungen gleich aus (Kleidung, Hintergrund, Licht)?
- **Ausschnitt:** Ist der Kopf mittig und bleibt er ganz zu sehen, wenn man links und rechts je ein Viertel abdeckt?
