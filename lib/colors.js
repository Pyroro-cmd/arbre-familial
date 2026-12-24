// Couleurs du site, en pastel : une couleur par branche (grand-parent) et par famille principale.
// Le texte posé dessus reste foncé ; deep() donne la version foncée pour les traits et libellés.

export const BRANCHES = {
  vanhille: { nom: 'van Hille', qui: 'André et Noël van Hille, grands-pères de Carole', cote: 'c', c: '#E8B93C' },
  leman: { nom: 'Leman', qui: 'Jeanne Leman, grand-mère de Carole', cote: 'c', c: '#7FB8A8' },
  lepoutre: { nom: 'Lepoutre', qui: 'Germaine Lepoutre, grand-mère de Carole', cote: 'c', c: '#E39382' },
  certain: { nom: 'Certain', qui: "Gabriel Certain, grand-père d'Olivier", cote: 'o', c: '#8AADCF' },
  rabourdin: { nom: 'Rabourdin', qui: "Thérèse Rabourdin, grand-mère d'Olivier", cote: 'o', c: '#A9BF6A' },
  pennehouat: { nom: 'Pennehouat', qui: "Paul Pennehouat, grand-père d'Olivier", cote: 'o', c: '#B49CC6' },
  auffret: { nom: 'Auffret', qui: "Marie Auffret, grand-mère d'Olivier", cote: 'o', c: '#CDAE80' },
  c: { nom: 'Carole', qui: 'Parents et proches de Carole', cote: 'c', c: '#D9D2BE' },
  o: { nom: 'Olivier', qui: "Parents et proches d'Olivier", cote: 'o', c: '#C4CCCB' },
};
export const BRANCH_ORDER = ['vanhille', 'leman', 'lepoutre', 'certain', 'rabourdin', 'pennehouat', 'auffret'];

export const FAMILLES = {
  vh: { nom: 'van Hille', c: '#E8B93C', cote: 'c' },
  lep: { nom: 'Lepoutre', c: '#E39382', cote: 'c' },
  bou: { nom: 'Bouchard', c: '#B49CC6', cote: 'c' },
  dag: { nom: 'Gautier-Dagoty', c: '#7DB5C2', cote: 'c' },
  ce: { nom: 'Certain', c: '#8AADCF', cote: 'o' },
  rab: { nom: 'Rabourdin', c: '#8DB98A', cote: 'o' },
  pen: { nom: 'Pennehouat', c: '#DE9C5E', cote: 'o' },
};
export const FAMILY_ORDER = ['vh', 'lep', 'bou', 'dag', 'ce', 'rab', 'pen'];
export const ALLIED = '#C9CDC2';
export const OTHER = '#E4E7DE';

export const OR = '#B07C08'; // le « i » des récits (même valeur que --or dans app/globals.css)
export const THREAD = '#C8102E';

function hex(c) {
  const n = parseInt(c.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mix(c, w, t) {
  const a = hex(c), b = hex(w);
  const r = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return `rgb(${r[0]},${r[1]},${r[2]})`;
}
// Version foncée d'une couleur pastel, pour le texte, les traits et les contours.
export function deep(c) {
  return mix(c, '#1C1C1A', 0.5);
}
export function lum(c) {
  const m = c.match(/\d+/g).map(Number).map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
}

// Couleur d'une case de la roue.
// kind : 0 ancêtre, 1 frère ou sœur d'un ancêtre, 2 renvoi (déjà dessiné ailleurs)
// mode « lignees » : couleur de la lignée paternelle (3 générations ou plus), gris sinon.
// mode « branches » : couleur de la branche (grand-parent).
const INK = '#1C1C1A';
export function wedgeColor(mode, w, person, lin) {
  const base = mode === 'lignees' ? (lin ? lin.c : null) : (BRANCHES[w.br] || BRANCHES.c).c;
  if (w.kind === 2) return { fill: '#FFFFFF', stroke: deep(base || '#8B9087'), ink: '#40423C', base };
  if (!base) return { fill: w.kind === 1 ? '#EFF2EA' : '#D5D9CE', stroke: '#FFFFFF', ink: INK, base: '#C5CABD' };
  if (w.kind === 1) return { fill: mix(base, '#FFFFFF', 0.55), stroke: '#FFFFFF', ink: INK, base };
  if (mode === 'lignees') return { fill: base, stroke: '#FFFFFF', ink: INK, base };
  const t = Math.min(0.3, Math.max(0, (w.ring - 1) * 0.02));
  return { fill: mix(base, '#FFFFFF', t), stroke: '#FFFFFF', ink: INK, base };
}
