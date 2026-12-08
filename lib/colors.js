// Couleurs du site, en pastel : une couleur par branche (grand-parent) et par famille principale.
// Le texte posé dessus reste foncé ; deep() donne la version foncée pour les traits et libellés.

export const BRANCHES = {
  vanhille: { nom: 'van Hille', qui: 'André et Noël van Hille, grands-pères de Carole', cote: 'c', c: '#F3CB62' },
  leman: { nom: 'Leman', qui: 'Jeanne Leman, grand-mère de Carole', cote: 'c', c: '#8FD3C1' },
  lepoutre: { nom: 'Lepoutre', qui: 'Germaine Lepoutre, grand-mère de Carole', cote: 'c', c: '#F2A6BE' },
  certain: { nom: 'Certain', qui: "Gabriel Certain, grand-père d'Olivier", cote: 'o', c: '#9FC0EC' },
  rabourdin: { nom: 'Rabourdin', qui: "Thérèse Rabourdin, grand-mère d'Olivier", cote: 'o', c: '#B8DA8C' },
  pennehouat: { nom: 'Pennehouat', qui: "Paul Pennehouat, grand-père d'Olivier", cote: 'o', c: '#C6B1EA' },
  auffret: { nom: 'Auffret', qui: "Marie Auffret, grand-mère d'Olivier", cote: 'o', c: '#DCC29E' },
  c: { nom: 'Carole', qui: 'Parents et proches de Carole', cote: 'c', c: '#E2D6BE' },
  o: { nom: 'Olivier', qui: "Parents et proches d'Olivier", cote: 'o', c: '#C3CEDC' },
};
export const BRANCH_ORDER = ['vanhille', 'leman', 'lepoutre', 'certain', 'rabourdin', 'pennehouat', 'auffret'];

export const FAMILLES = {
  vh: { nom: 'van Hille', c: '#F3CB62', cote: 'c' },
  lep: { nom: 'Lepoutre', c: '#F2A6BE', cote: 'c' },
  bou: { nom: 'Bouchard', c: '#D9AEE3', cote: 'c' },
  dag: { nom: 'Gautier-Dagoty', c: '#93D8D2', cote: 'c' },
  ce: { nom: 'Certain', c: '#9FC0EC', cote: 'o' },
  rab: { nom: 'Rabourdin', c: '#B8DA8C', cote: 'o' },
  pen: { nom: 'Pennehouat', c: '#F7AE8C', cote: 'o' },
};
export const FAMILY_ORDER = ['vh', 'lep', 'bou', 'dag', 'ce', 'rab', 'pen'];
export const ALLIED = '#CBD3DE';
export const OTHER = '#E1E6EC';

export const THREAD = '#E0112B';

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
  return mix(c, '#1B2436', 0.5);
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
export function wedgeColor(mode, w, person) {
  let base;
  if (mode === 'familles') {
    const f = FAMILLES[person?.line];
    base = f ? f.c : person?.line?.startsWith('af') ? ALLIED : OTHER;
  } else {
    base = (BRANCHES[w.br] || BRANCHES.c).c;
  }
  if (w.kind === 2) return { fill: '#FFFFFF', stroke: deep(base), ink: '#1B2436', base };
  if (w.kind === 1) {
    const fill = mix(base, '#FFFFFF', 0.62);
    return { fill, stroke: '#FFFFFF', ink: '#1B2436', base };
  }
  // ancêtre : pastel, un peu plus clair à mesure qu'on s'éloigne du centre
  const t = Math.min(0.3, Math.max(0, (w.ring - 1) * 0.02));
  const fill = mix(base, '#FFFFFF', t);
  return { fill, stroke: '#FFFFFF', ink: lum(fill) < 0.33 ? '#FFFFFF' : '#141B2B', base };
}
