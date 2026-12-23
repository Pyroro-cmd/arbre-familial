// Le texte dans les cases de la roue. Il a une taille fixe, en pixels à l'écran (Roman, 23 décembre 2026) :
// c'est la roue qui s'adapte aux noms, jamais l'inverse. NAME pour les noms, SUB pour le reste.
export const NAME = 13, SUB = 11, LH_NAME = 15.5, LH_SUB = 13;
export const EDGE = 4; // marge du texte du côté du centre (le bord porte la couleur père ou mère)
export const PAD = 2; // marge entre le texte et le bord de la case
const RING_MAX = 104;

// Largeur des lettres de la police du site (Hanken Grotesk, graisse 600), en centièmes de la taille.
const LETTERS = { 24: "'ijI .", 28: 'l', 32: '-', 36: 'ft', 40: 'r', 48: 'sz»', 52: 'cgvxyL«', 60: 'BRTYZ', 64: 'KUX', 68: 'ADHNV', 72: 'CG', 76: 'wO', 80: 'Q', 84: 'mM', 96: 'W' };
const LETTER = new Map(Object.entries(LETTERS).flatMap(([w, cs]) => [...cs].map((c) => [c, +w])));
export const textW = (t) => ([...t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((a, c) => a + (LETTER.get(c) || 56), 0) * NAME) / 100 + 0.5;

// Façons d'écrire un nom : sur une ligne, coupé à un espace, coupé à un trait d'union, sur trois lignes.
export function nameCuts(name, width = textW) {
  const words = name.split(/ |(?<=-)/);
  const join = (ws) => ws.join(' ').replace(/- /g, '-');
  const wide = (ls) => Math.max(...ls.map((t) => width(t)));
  const best = (cuts) => cuts.filter((ls) => ls[0] !== '↺').sort((x, y) => wide(x) - wide(y))[0];
  const sp = name.split(' ');
  const two = [], three = [];
  for (let i = 1; i < words.length; i++) {
    two.push([join(words.slice(0, i)), join(words.slice(i))]);
    for (let j = i + 1; j < words.length; j++) three.push([join(words.slice(0, i)), join(words.slice(i, j)), join(words.slice(j))]);
  }
  return [[name], best(sp.slice(1).map((_, i) => [sp.slice(0, i + 1).join(' '), sp.slice(i + 1).join(' ')])), best(two), best(three)].filter(Boolean);
}

// Place d'un texte (bw × bh) et d'un rond de profil (diamètre d, 0 = aucun) dans une case qui va de r0
// à r1 (marges comprises) et s'ouvre de 2 × h. Quatre façons : 'cote' (en travers, rond à gauche du
// texte), 'dessous' (en travers, rond du côté du centre), 'bout' (le long du rayon, rond au bout
// extérieur). Renvoie le rayon extérieur minimal, et les rayons du texte et du rond.
const SEP = 4; // entre le rond et le texte
export function caser(mode, r0, h, bw, bh, d) {
  const tan = Math.tan(Math.min(h, 1.45));
  if (mode === 'bout') {
    const w = bw + (d ? d + SEP : 0);
    const near = Math.max(r0, (bh / 2 + 0.5) / tan, d ? (d / 2 + 1) / Math.sin(Math.min(h, 1.5)) - (bw + SEP + d / 2) : 0);
    return { r1: near + w, rt: near + bw / 2, rd: near + bw + SEP + d / 2 };
  }
  if (mode === 'dessous' && d) {
    const rd = Math.max(r0 + d / 2, (d / 2 + 1) / Math.sin(Math.min(h, 1.5)));
    const low = Math.max(rd + d / 2 + SEP - 2, (bw / 2 + PAD) / tan);
    return { r1: Math.hypot(low + bh, bw / 2), rt: low + bh / 2, rd };
  }
  const W = bw + (d ? d + SEP : 0), H = Math.max(bh, d);
  const low = Math.max(r0, (W / 2 + PAD) / tan);
  return { r1: Math.hypot(low + H, W / 2), rt: low + H / 2, rd: low + H / 2 };
}

// Rayon extérieur qu'il faut à un cercle qui commence à r0 pour écrire ces noms dans des cases
// d'ouverture 2 × h, tous de la même façon. role : place en plus pour « père » ou « mère ».
export function ringFor(r0, h, names, role = 0, d = 0, only = null) {
  let best = null;
  for (const mode of only ? [only] : d ? ['cote', 'dessous', 'bout'] : ['cote', 'bout']) {
    let r1 = 0;
    for (const n of names) {
      let r = Infinity;
      for (const ls of nameCuts(n)) r = Math.min(r, caser(mode, r0 + EDGE, h, Math.max(...ls.map(textW)), ls.length * LH_NAME + role, d).r1 + PAD);
      r1 = Math.max(r1, r);
    }
    // à peu près égal : on préfère le texte en travers, plus facile à lire
    if (!best || r1 + (mode === 'bout' ? 6 : 0) < best.r1) best = { mode, r1 };
  }
  return { mode: best.mode, dir: best.mode === 'bout' ? 'ray' : 'arc', r1: Math.min(best.r1, r0 + RING_MAX + d) };
}
