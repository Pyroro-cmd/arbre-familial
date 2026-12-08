// Couleurs du site : une couleur par branche (grand-parent) et par famille principale.

export const BRANCHES = {
  vanhille: { nom: 'van Hille', qui: 'André et Noël van Hille, grands-pères de Carole', cote: 'c', c: '#C98A06' },
  leman: { nom: 'Leman', qui: 'Jeanne Leman, grand-mère de Carole', cote: 'c', c: '#21806E' },
  lepoutre: { nom: 'Lepoutre', qui: 'Germaine Lepoutre, grand-mère de Carole', cote: 'c', c: '#B5345F' },
  certain: { nom: 'Certain', qui: "Gabriel Certain, grand-père d'Olivier", cote: 'o', c: '#2B5EA7' },
  rabourdin: { nom: 'Rabourdin', qui: "Thérèse Rabourdin, grand-mère d'Olivier", cote: 'o', c: '#5E9A1E' },
  pennehouat: { nom: 'Pennehouat', qui: "Paul Pennehouat, grand-père d'Olivier", cote: 'o', c: '#7C4DB3' },
  auffret: { nom: 'Auffret', qui: "Marie Auffret, grand-mère d'Olivier", cote: 'o', c: '#8A6A3E' },
  c: { nom: 'Carole', qui: 'Parents et proches de Carole', cote: 'c', c: '#9A8A6C' },
  o: { nom: 'Olivier', qui: "Parents et proches d'Olivier", cote: 'o', c: '#6F829C' },
};
export const BRANCH_ORDER = ['vanhille', 'leman', 'lepoutre', 'certain', 'rabourdin', 'pennehouat', 'auffret'];

export const FAMILLES = {
  vh: { nom: 'van Hille', c: '#C98A06', cote: 'c' },
  lep: { nom: 'Lepoutre', c: '#B5345F', cote: 'c' },
  bou: { nom: 'Bouchard', c: '#7A2E8E', cote: 'c' },
  dag: { nom: 'Gautier-Dagoty', c: '#14877A', cote: 'c' },
  ce: { nom: 'Certain', c: '#2B5EA7', cote: 'o' },
  rab: { nom: 'Rabourdin', c: '#5E9A1E', cote: 'o' },
  pen: { nom: 'Pennehouat', c: '#C2410C', cote: 'o' },
};
export const FAMILY_ORDER = ['vh', 'lep', 'bou', 'dag', 'ce', 'rab', 'pen'];
export const ALLIED = '#8D99AB';
export const OTHER = '#B4BCC8';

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
  if (w.kind === 2) return { fill: '#FFFFFF', stroke: base, ink: '#1B2436', base };
  if (w.kind === 1) {
    const fill = mix(base, '#FFFFFF', 0.8);
    return { fill, stroke: '#FFFFFF', ink: '#1B2436', base };
  }
  // ancêtre : plus clair à mesure qu'on s'éloigne du centre, mais toujours soutenu
  const t = Math.min(0.42, Math.max(0, (w.ring - 1) * 0.028));
  const fill = mix(base, '#FFFFFF', t);
  return { fill, stroke: '#FFFFFF', ink: lum(fill) < 0.33 ? '#FFFFFF' : '#141B2B', base };
}
