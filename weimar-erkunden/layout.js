/* Weimar erkunden – Lage der Felder und Pfeile im Verfassungsschaubild (technisch, nicht für Inhalte).
   x und Breite in Prozent der Breite, y und Höhe in Prozent der Höhe. Gleiche Lage für 1871 und 1919. */
export const LAYOUT = {
  militaer: { x: 1, y: 4, w: 17, h: 15 }, staatsoberhaupt: { x: 26, y: 3, w: 26, h: 17 }, regierung: { x: 60, y: 3, w: 21, h: 17 }, gericht: { x: 84, y: 4, w: 15, h: 15 },
  grundrechte: { x: 1, y: 38, w: 17, h: 15 }, parlament: { x: 26, y: 38, w: 34, h: 18 }, laendervertretung: { x: 68, y: 38, w: 31, h: 15 },
  volksentscheid: { x: 1, y: 62, w: 17, h: 15 }, laender: { x: 68, y: 62, w: 31, h: 14 }, volk: { x: 1, y: 84, w: 98, h: 13 }
};
export const SY = 0.75; // Seitenverhältnis des Schaubilds (Höhe/Breite); alle y-Werte sind Prozent der Höhe
/* Pfeile mit festen Punkten (x, y in Prozent), damit sie nicht durch Felder laufen; t = Platz der Beschriftung */
export const PFEILE = {
  "volk>parlament": { p: [[43, 84], [43, 56.5]], t: [43, 70] },
  "volk>staatsoberhaupt": { p: [[22, 84], [22, 12], [26, 12]], t: [22, 70] },
  "volk>laender": { p: [[83, 84], [83, 76.5]], t: [91, 80] },
  "volk>volksentscheid": { p: [[9.5, 84], [9.5, 77.5]], t: [9.5, 80.5] },
  "laender>laendervertretung": { p: [[83, 62], [83, 53.5]], t: [83, 57.5] },
  "staatsoberhaupt>regierung": { p: [[52, 11], [60, 11]], t: [56, 26] },
  "staatsoberhaupt>militaer": { p: [[26, 7], [18, 7]], t: [11, 26] },
  "staatsoberhaupt>parlament": { p: [[35, 20], [35, 38]], t: [33, 31] },
  "parlament>regierung": { p: [[57, 38], [68, 20]], t: [74, 29] },
  "laendervertretung>parlament": { p: [[68, 47], [60, 47]], t: [64, 59] }
};
