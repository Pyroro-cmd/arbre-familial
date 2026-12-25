// Géométrie de la roue (Roman, 23 décembre 2026, troisième version). C'est une image fixe, comme une carte : on zoome et on
// la déplace, rien n'y change jamais de place.
//
// - Les cercles du centre (jusqu'aux arrière-grands-parents) coupent le tour en parts égales : les deux parents sont
//   exactement au-dessus de leur enfant.
// - Plus loin, c'est un arbre rangé en rond : chaque couple de parents est centré au-dessus de son enfant, toujours. Les
//   cases d'un même cercle ont la même taille, et le vide sépare les familles. Aucun trait n'a donc à serpenter.
//
// Sorte d'une case (kind) : 0 ancêtre, 1 frère ou sœur, 2 ancêtre déjà dessiné ailleurs, 3 parent inconnu.
// Clé d'une case : le chemin depuis le centre, une lettre par génération, « p » pour le père et « m » pour la
// mère (« pm » = la mère de son père). Pour la roue du couple, la clé commence par « c » (Carole) ou « o » (Olivier).
import { nomEnCapitales, prenom, years } from './names';
import { ringFor } from './texteRoue';

export const TAU = Math.PI * 2;
const QUART = Math.PI / 2;

export function parentsDe(P, id) {
  const ps = ((P[id] && P[id].par) || []).map((x) => x.id).filter((x) => P[x]);
  const f = ps.find((x) => P[x].sx === 'M') || null;
  return [f, ps.find((x) => x !== f && P[x].sx !== 'M') || null];
}
export const deQui = (n) => (/^[aeiouyéèêàâîôûAEIOUYÉÈ]/.test(n) ? "d'" : 'de ') + n;
export const RACINES = { c: 'carole', o: 'olivier' };

// Personnes le long d'un chemin complet : « cpm » → [carole, son père, la mère de celui-ci].
export function suivre(P, cle) {
  if (!cle) return [];
  const ids = [RACINES[cle[0]]];
  for (const x of cle.slice(1)) {
    const id = parentsDe(P, ids[ids.length - 1])[x === 'p' ? 0 : 1];
    if (!id) break;
    ids.push(id);
  }
  return ids;
}

// Chemin complet le plus court de chaque ancêtre. Gardé une fois calculé.
const memo = new WeakMap();
export function cleDe(P, id) {
  if (!memo.has(P)) {
    const m = new Map([['carole', 'c'], ['olivier', 'o']]);
    let row = ['carole', 'olivier'];
    while (row.length) {
      const next = [];
      for (const x of row) parentsDe(P, x).forEach((y, i) => { if (y && !m.has(y)) { m.set(y, m.get(x) + 'pm'[i]); next.push(y); } });
      row = next;
    }
    memo.set(P, m);
  }
  return memo.get(P).get(id) || null;
}

// grand-parent (début du chemin) -> branche
export const GP = { cpp: 'vanhille', cpm: 'leman', cmp: 'vanhille', cmm: 'lepoutre', opp: 'certain', opm: 'rabourdin', omp: 'pennehouat', omm: 'auffret' };

const FRERE = 0.6; // un frère ou une sœur, par rapport à un ancêtre

// Place les générations lointaines d'un côté de la roue. rangs : les cercles, du centre vers le bord, chacun dans l'ordre du
// tour ; le premier est fixe. w[g] : largeur (angle) d'une case. Deux cases d'un cercle ne se chevauchent jamais ; pour le
// reste, chaque couple est tiré le plus près possible au-dessus de son enfant (moindres carrés, un cercle après l'autre).
function placer(rangs, w, lo, hi, tours = 70) {
  const demi = (n) => (n.enfant.hauts.length > 1 ? (n.role === 'mere' ? 0.5 : -0.5) * w[n.g] : 0);
  for (const l of rangs.slice(1)) for (const n of l) n.mid = n.enfant.mid + demi(n);
  const ranger = (l) => {
    let cum = 0;
    const ps = [];
    l.forEach((n, i) => {
      const e = w[n.g], k = n.sibs.length * e * FRERE, g = e / 2 + (n.role === 'pere' ? k : 0);
      if (i) cum += l[i - 1].droite + g + (l[i - 1].enfant === n.enfant ? 0 : e * 0.3); else cum = 0;
      n.gauche = g; n.droite = e / 2 + (n.role === 'pere' ? 0 : k); n.cum = cum;
      let q = n.enfant.poids || 1, t = q * (n.enfant.mid + demi(n));
      for (const h of n.hauts) { const f = n.poids || 1; t += f * (h.mid - demi(h)); q += f; }
      ps.push({ t: t - q * cum, q, l: [n] });
      while (ps.length > 1 && ps[ps.length - 2].t / ps[ps.length - 2].q > ps[ps.length - 1].t / ps[ps.length - 1].q) { const b = ps.pop(), a = ps[ps.length - 1]; a.t += b.t; a.q += b.q; a.l.push(...b.l); }
    });
    const A = lo + l[0].gauche, B = hi - l[l.length - 1].droite - cum;
    for (const p of ps) { const y = Math.max(A, Math.min(B, p.t / p.q)); for (const n of p.l) n.mid = y + n.cum; }
  };
  for (let t = 0; t < tours; t++) {
    for (let i = 1; i < rangs.length; i++) ranger(rangs[i]);
    for (let i = rangs.length - 2; i > 0; i--) ranger(rangs[i]);
    // une famille dont les traits atteindraient ceux de la voisine est tirée plus fort vers son enfant
    if (t > 8 && t % 4 === 0) for (const l of rangs) {
      const f = l.filter((n) => n.hauts.length);
      for (let i = 0; i < f.length - 1; i++) {
        const [a, b] = [f[i], f[i + 1]];
        if (Math.max(a.mid, a.hauts[a.hauts.length - 1].mid) > Math.min(b.mid, b.hauts[0].mid) - w[a.g + 1] * 0.15) { a.poids = Math.min(200, (a.poids || 1) * 1.5); b.poids = Math.min(200, (b.poids || 1) * 1.5); }
      }
    }
  }
  // si deux familles voisines se croisent quand même, leurs traits passent à des hauteurs différentes (etage : 0, 1 ou 2)
  for (const l of rangs) {
    const pris = [];
    for (const n of l) {
      if (!n.hauts.length) continue;
      const a = Math.min(n.mid, n.hauts[0].mid), b = Math.max(n.mid, n.hauts[n.hauts.length - 1].mid), libre = [0, 1, 2].find((k) => !(pris[k] >= a)) ?? 0;
      n.etage = libre;
      pris[libre] = Math.max(pris[libre] ?? -Infinity, b);
    }
  }
}

// root : personne au centre (null = le couple) ; avail : rayon libre en pixels ; rond : diamètre des photos (0 = sans) ;
// fratries : avec les frères et sœurs ; lireMax : cercles du centre écrits en grand dès l'ouverture, au plus ;
// bord : dessiner aussi les générations lointaines (non pour imprimer les seuls noms lisibles).
export function construireRoue(P, { root = null, avail = 340, rond = 0, fratries = false, bord = true, lireMax = 3 } = {}) {
  const centres = root ? [{ id: root, key: '' }] : [{ id: 'carole', key: 'c' }, { id: 'olivier', key: 'o' }].filter((x) => P[x.id]);
  const part = TAU / centres.length; // angle de chaque centre
  const petit = avail < 230; // téléphone tenu droit
  const frat = (id) => (fratries && id ? ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x]) : []);

  // 1. Les cercles du centre : tout l'arbre, chacun à sa place exacte, avec les parents inconnus.
  const tops = centres.map((c, i) => ({ ...c, g: 0, a: QUART + i * part, part, role: null, sibs: frat(c.id), hauts: [] }));
  const lv = [tops];
  for (let g = 1; g <= Math.max(3, lireMax); g++) {
    const row = [];
    for (const n of lv[g - 1]) {
      if (!n.id) continue;
      const [f, m] = parentsDe(P, n.id);
      if (!f && !m) continue;
      const w = n.part / 2;
      row.push({ id: f, key: n.key + 'p', g, a: n.a, part: w, role: 'pere', enfant: n, sibs: frat(f), hauts: [] });
      row.push({ id: m, key: n.key + 'm', g, a: n.a + w, part: w, role: 'mere', enfant: n, sibs: frat(m), hauts: [] });
    }
    if (!row.some((n) => n.id)) break;
    lv.push(row);
  }
  let fond = 0; // nombre de générations
  for (let row = new Set(centres.map((c) => c.id)); row.size && fond < 60; fond++) {
    const next = new Set();
    for (const x of row) for (const y of parentsDe(P, x)) if (y) next.add(y);
    if (!next.size) break;
    row = next;
  }

  // Les générations lointaines, rangées en arbre au-dessus du cercle d (voir 4). Rend le dernier cercle où il y a quelqu'un.
  const pousser = (d) => {
    const vus = new Set(lv.slice(0, d + 1).flatMap((l) => l.map((n) => n.id)).filter(Boolean)), deja = new Set();
    for (const row of lv) for (const n of row) if (n.id) { n.dup = deja.has(n.id) || !!(n.enfant && n.enfant.dup); deja.add(n.id); }
    let g = d;
    for (let rang = lv[d].filter((n) => n.id); rang.length; g++) {
      const next = [];
      for (const n of rang) {
        if (n.ref) continue;
        parentsDe(P, n.id).forEach((x, i) => {
          if (!x) return;
          const c = { id: x, key: n.key + 'pm'[i], g: g + 1, role: i ? 'mere' : 'pere', enfant: n, sibs: frat(x), hauts: [], ref: vus.has(x) && !n.dup, dup: n.dup };
          if (c.ref) c.sibs = [];
          n.hauts.push(c);
          next.push(c);
        });
      }
      for (const c of next) vus.add(c.id);
      if (!next.length) break;
      rang = next;
    }
    return g;
  };
  const tot = lireMax <= 3 && bord && lv.length > 3; // à l'écran, le dernier cercle en parts égales est toujours le troisième
  if (tot) fond = pousser(3);

  // 2. Rayons des cercles écrits.
  const ecran = lireMax <= 3; // à l'écran on zoome : les cercles du centre laissent plus de la moitié de la place aux suivants
  const JEU = ecran ? (petit ? 4 : 6) : petit ? 5 : 8; // entre deux générations : la place des traits
  let c0 = petit ? (ecran ? 29 : 42) : ecran ? 35 : 46;
  const serre = petit ? 0.7 : 0.75; // à l'écran, les noms du centre sont écrits un peu plus petits à l'ouverture
  const ANC = 0.46; // avec frères et sœurs : part de sa place que prend l'ancêtre ; le reste est à sa fratrie
  const avecFrat = (g) => lv[g].some((n) => n.sibs.length);
  const largeur = (g) => (part / 2 ** g) * (g && avecFrat(g) ? ANC : 1);
  const vrais = (g) => lv[g].filter((n) => n.id);
  const lien = (n) => years(P[n.id]); // la ligne écrite sous le nom : les dates
  // à l'écran, les deux ou trois noms les plus longs d'un cercle ne décident pas pour les autres : ils s'écrivent en plus court
  const noms = (g) => { const l = vrais(g).map((n) => nomEnCapitales(P, n.id).join(' ')); return ecran ? l.sort((a, b) => a.length - b.length).slice(0, Math.max(1, Math.ceil(l.length * 0.86))) : l; };
  const need = (g, r0, d, dit) => ringFor(r0, largeur(g) / 2, noms(g), dit ? vrais(g).map(lien) : null, d).r1 - r0;
  const n0 = Math.max(0, ...tops.map((t) => t.sibs.length)); // cercle des frères et sœurs du centre
  const part0 = n0 ? Math.min(part / n0, 1.2) : 0;
  let r00 = n0 ? c0 + 3 : 0;
  const pourFrat = n0 ? ringFor(r00 / (ecran ? serre : 1), part0 / 2, tops.flatMap((t) => t.sibs.map((s) => prenom(P, s)))).r1 * (ecran ? serre : 1) : c0;
  let c1 = pourFrat;
  const min = petit ? 2.2 : 5.1; // épaisseur minimale d'un cercle lointain
  // Place relative des cercles lointains. À l'écran (Roman, 24 décembre 2026 : « la différence de taille est trop grande ») : presque la même
  // épaisseur jusqu'à la sixième génération, puis elle diminue doucement ; le centre est plus petit pour leur laisser la place.
  const poids = (g, lire) => (!ecran ? (g > 16 ? 0.5 : [2.1, 1.8, 1.6, 1.3, 1.1][g - lire - 1] || 1) : g > 16 ? 0.8 : ([17, 16, 14.5, 12.5, 10, 8, 6.5, 5.2, 4.2, 3.4, 2.7, 2.2][g - 3] || 2));
  const reste = (lire) => { let a = 0; if (bord) for (let g = lire + 1; g <= fond; g++) a += poids(g, lire); return a; };
  const suite = (g0, r, premier) => {
    let n = 0;
    for (let g = g0; g < Math.min(lv.length, lireMax + 1); g++) {
      const r0 = r + JEU, r1 = r0 + need(g, r0, ...(g === g0 && premier ? premier : [0, false]));
      if (r1 + reste(g) * min > avail) break;
      n++;
      r = r1;
    }
    return n;
  };
  let lire = Math.min(Math.max(1, suite(1, c1)), lv.length - 1);
  // à l'écran : les noms du centre à leur taille normale (un peu moins sur téléphone), sur un peu plus de la moitié du rayon
  const PLACE = avail * (petit ? 0.7 : 0.57);
  const pres = (g, r0) => (ringFor(r0 / serre, largeur(g) / 2, noms(g), null, 0).r1 - r0 / serre) * serre; // épaisseur d'un cercle du centre
  if (ecran && bord) for (lire = Math.min(petit && part < 4 ? 2 : 3, lv.length - 1); lire > 1; lire--) {
    let r = c1;
    for (let g = 1; g <= lire; g++) r += JEU + pres(g, r + JEU);
    if (r <= Math.max(PLACE + (c1 - c0), n0 && petit && part < 4 ? avail * 1.03 : 0)) break; // téléphone, avec les fratries : les grands-parents restent écrits
  }
  const z = [];
  {
    let r = c1;
    if (ecran && bord) {
      for (let g = 1; g <= lire; g++) { const r0 = r + JEU; z[g] = [r0, r0 + pres(g, r0)]; r = z[g][1]; }
    } else for (let g = 1; g <= lire; g++) {
      // du plus complet au plus simple : photo et « père de Gérard », sans photo, le nom seul
      const c = [[rond, true], [0, true], [rond, false], [0, false]].find((x) => suite(g, r, x) >= lire - g + 1) || [0, false];
      const r0 = r + JEU;
      z[g] = [r0, r0 + need(g, r0, ...c)];
      r = z[g][1];
    }
  }
  // Les générations lointaines gardent toujours leur place : si le centre en prend trop (avec les frères et sœurs, sur un petit écran),
  // il est réduit d'un bloc. Sans cela, sur un téléphone, il dépassait la roue et tout le reste disparaissait (24 décembre 2026).
  const max = avail * (petit ? 0.7 : 0.64), centre = lire ? z[lire][1] : c1;
  if (ecran && bord && fond > lire && centre > max) {
    const k = max / centre;
    c0 *= k; r00 *= k; c1 *= k;
    for (let g = 1; g <= lire; g++) z[g] = [z[g][0] * k, z[g][1] * k];
  }
  const total = reste(lire), un = total ? (avail - (lire ? z[lire][1] : c1)) / total : 0;
  if (!total && lire) { const plus = Math.min(26, (avail - z[lire][1]) / lire); for (let g = 1; g <= lire; g++) z[g] = [z[g][0] + plus * (g - 1), z[g][1] + plus * g]; }
  for (let g = lire + 1, r = lire ? z[lire][1] : c1; bord && g <= fond; g++) {
    // l'espace sous le cercle laisse passer les traits
    const t = un * poids(g, lire), e = Math.max(t * 0.2, g === lire + 1 ? Math.min(3, t * 0.3) : 0);
    z[g] = [r + e, r + t];
    r += t;
  }

  // 3. Cases des cercles du centre.
  const cases = [];
  const poser = (c) => { c.mid = (c.a0 + c.a1) / 2; cases.push(c); return c; };
  tops.forEach((t) => { t.mid = t.a + t.part / 2; poser({ id: t.id, key: t.key, g: 0, kind: 0, role: null, a0: t.a, a1: t.a + t.part, r0: 0, r1: c0 }); });
  if (n0) tops.forEach((t) => {
    const n = t.sibs.length, a = t.a + (t.part - n * part0) / 2;
    t.sibs.forEach((id, k) => poser({ id, key: t.key + '/' + k, g: 0, kind: 1, role: null, a0: a + k * part0, a1: a + (k + 1) * part0, r0: r00, r1: c1 }));
  });
  const droit = Math.min(Math.max(3, lire), lv.length - 1, bord ? fond : lire); // dernier cercle en parts égales
  for (let g = 1; g <= droit; g++) {
    const [r0, r1] = z[g], w = largeur(g);
    const jeu = Math.min(2.2 / r0, w * 0.04); // un petit espace sépare les couples ; les deux parents se touchent
    for (const n of lv[g]) {
      const pere = n.role === 'pere', a = pere ? n.a + n.part - w : n.a, k = n.sibs.length, bout = k || w < n.part ? 0 : jeu;
      n.mid = a + w / 2;
      n.w = w;
      poser({ id: n.id, key: n.key, g, kind: n.id ? 0 : 3, role: n.role, enfant: n.enfant.id, a0: a + (pere ? bout : 0), a1: a + w - (pere ? 0 : bout), r0, r1 });
      n.mid = a + w / 2;
      if (!k) continue;
      const s = Math.min(w * FRERE, (n.part - w - jeu) / k);
      n.sibs.forEach((id, j) => { const b = pere ? a - (j + 1) * s : a + w + j * s; poser({ id, key: n.key + '/' + j, g, kind: 1, role: null, a0: b, a1: b + s, r0, r1 }); });
    }
  }

  // 4. Les générations plus lointaines, rangées en arbre. Un ancêtre déjà dessiné n'est pas suivi une deuxième fois,
  // sauf s'il descend d'un ancêtre commun tout proche (sa branche entière est alors redessinée).
  if (bord && fond > droit) {
    if (!tot) pousser(droit);
    const bases = lv[droit].filter((n) => n.id);
    // Largeur des cases, cercle par cercle : la même pour tous, aussi grande que la place le permet, et jamais plus de deux
    // fois celle du cercle suivant. Le vide qui reste permet de garder les parents au-dessus de leur enfant.
    const cotes = tops.map((t) => {
      const rangs = [bases.filter((n) => root != null || n.key[0] === t.key)];
      for (let l = rangs[0]; (l = l.flatMap((n) => n.hauts)).length;) rangs.push(l);
      return { t, rangs };
    });
    const w = [];
    for (let g = droit + 1; g <= fond; g++) {
      const charge = Math.max(...cotes.map(({ rangs }) => (rangs[g - droit] || []).reduce((a, n) => a + 1.12 + n.sibs.length * FRERE, 0)), 1);
      // sans frères et sœurs, chacun a au moins sa part du tour : les premiers cercles sont presque pleins, et rien n'y est décalé
      const sienne = fratries || !ecran ? 0 : ([0.86, 0.84, 0.8, 0.72, 0.6][g - 4] || 0) * (part / 2 ** g);
      w[g] = Math.min(Math.max((part * Math.max(0.52, 0.84 - 0.045 * (g - droit))) / charge, sienne), ((ecran ? 3.4 : 3) * (z[g][1] - z[g][0])) / z[g][0], part / 2 ** (droit + 1));
    }
    for (let g = fond - 1; g > droit; g--) w[g] = Math.min(w[g], 2.1 * w[g + 1]);
    for (let g = droit + 2; g <= fond; g++) w[g] = Math.min(w[g], w[g - 1]);
    for (const { t, rangs } of cotes) {
      if (rangs.length < 2) continue;
      placer(rangs, w, t.a + part * 0.004, t.a + part * 0.996);
      const etages = new Map(rangs.flat().filter((n) => n.etage).map((n) => [n.key, n.etage]));
      for (const c of cases) if (etages.has(c.key)) c.etage = etages.get(c.key);
      for (const l of rangs.slice(1)) for (const c of l) {
        const e = w[c.g], [r0, r1] = z[c.g];
        poser({ id: c.id, key: c.key, g: c.g, kind: c.ref ? 2 : 0, role: c.role, enfant: c.enfant.id, etage: c.etage || 0, a0: c.mid - e * 0.47, a1: c.mid + e * 0.47, r0, r1 });
        c.sibs.forEach((id, j) => { const q = e * FRERE, a = c.role === 'pere' ? c.mid - e / 2 - (j + 1) * q : c.mid + e / 2 + j * q; poser({ id, key: c.key + '/' + j, g: c.g, kind: 1, role: null, a0: a + q * 0.03, a1: a + q * 0.97, r0, r1 }); });
      }
    }
  }
  const der = [...z].filter(Boolean).pop();
  return { root, cases, c0, lire, fond, R: der ? der[1] : c1, z, petit };
}
