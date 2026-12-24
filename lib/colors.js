// La palette de Roman (24 décembre 2026) : bleu nuit #2E4552, vert d'eau #4F9B8F, jaune #E3C577, orange #E8A66C, terre cuite #D87659.
// Une couleur par grand-parent : le côté de Carole est chaud (jaune, orange, terre cuite), celui d'Olivier est froid (ardoise, verts d'eau, sauge).
// Le texte posé dessus reste foncé ; deep() donne la version foncée pour les traits et libellés.

export const BRANCHES = {
  vanhille: { nom: 'van Hille', qui: 'André et Noël van Hille, grands-pères de Carole', cote: 'c', c: '#E3C577' },
  leman: { nom: 'Leman', qui: 'Jeanne Leman, grand-mère de Carole', cote: 'c', c: '#E8A66C' },
  lepoutre: { nom: 'Lepoutre', qui: 'Germaine Lepoutre, grand-mère de Carole', cote: 'c', c: '#D87659' },
  certain: { nom: 'Certain', qui: "Gabriel Certain, grand-père d'Olivier", cote: 'o', c: '#7FAAC0' },
  rabourdin: { nom: 'Rabourdin', qui: "Thérèse Rabourdin, grand-mère d'Olivier", cote: 'o', c: '#4F9B8F' },
  pennehouat: { nom: 'Pennehouat', qui: "Paul Pennehouat, grand-père d'Olivier", cote: 'o', c: '#98D3C5' },
  auffret: { nom: 'Auffret', qui: "Marie Auffret, grand-mère d'Olivier", cote: 'o', c: '#BCD088' },
  c: { nom: 'Carole', qui: 'Parents et proches de Carole', cote: 'c', c: '#F4DE9F' },
  o: { nom: 'Olivier', qui: "Parents et proches d'Olivier", cote: 'o', c: '#BDE1DB' },
};
export const BRANCH_ORDER = ['vanhille', 'leman', 'lepoutre', 'certain', 'rabourdin', 'pennehouat', 'auffret'];

export const FAMILLES = {
  vh: { nom: 'van Hille', c: '#E3C577', cote: 'c' },
  lep: { nom: 'Lepoutre', c: '#D87659', cote: 'c' },
  bou: { nom: 'Bouchard', c: '#E8A66C', cote: 'c' },
  dag: { nom: 'Gautier-Dagoty', c: '#F7CB9E', cote: 'c' },
  ce: { nom: 'Certain', c: '#7FAAC0', cote: 'o' },
  rab: { nom: 'Rabourdin', c: '#4F9B8F', cote: 'o' },
  pen: { nom: 'Pennehouat', c: '#98D3C5', cote: 'o' },
};
export const FAMILY_ORDER = ['vh', 'lep', 'bou', 'dag', 'ce', 'rab', 'pen'];
export const ALLIED = '#C9D3D7';
export const OTHER = '#E4EAEC';

export const NUIT = '#2E4552';
export const OR = '#E3C577'; // le « i » des récits (même valeur que --or dans app/globals.css)
export const THREAD = '#C0512F';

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
  return mix(c, '#1B2A32', 0.5);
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
const INK = '#1B2A32';
export function wedgeColor(mode, w, person, lin) {
  const base = mode === 'lignees' ? (lin ? lin.c : null) : (BRANCHES[w.br] || BRANCHES.c).c;
  if (w.kind === 2) return { fill: '#FFFFFF', stroke: deep(base || '#8A979D'), ink: '#3D4C54', base };
  if (!base) return { fill: w.kind === 1 ? '#F1F4F5' : '#D9E0E3', stroke: '#FFFFFF', ink: INK, base: '#C4CFD4' };
  if (w.kind === 1) return { fill: mix(base, '#FFFFFF', 0.55), stroke: '#FFFFFF', ink: INK, base };
  if (mode === 'lignees') return { fill: base, stroke: '#FFFFFF', ink: INK, base };
  // de plus en plus clair vers l'extérieur ; les mères un ton plus clair que les pères : les couples se lisent d'un coup d'œil
  const t = Math.min(0.26, Math.max(0, (w.ring - 2) * 0.03)) + (w.mere ? 0.14 : 0);
  return { fill: mix(base, '#FFFFFF', t), stroke: '#FFFFFF', ink: INK, base };
}
