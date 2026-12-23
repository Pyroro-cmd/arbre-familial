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
import { shortName, firstName } from './names';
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

// Largeur d'une case, en unités de la plus petite, sur les premiers cercles rangés en arbre.
const LARGE = [40, 20, 10, 5, 2.5, 1.5];
const FRERE = 0.6; // un frère ou une sœur, par rapport à un ancêtre

// Range un sous-arbre : chaque couple est centré au-dessus de son enfant, et deux cases d'un même cercle ne se touchent
// jamais de trop près. Renvoie le contour (gauche et droite de chaque niveau), par rapport à n ; n.x = place par
// rapport à son enfant.
function ranger(n, large) {
  const cs = n.hauts.map((c) => ranger(c, large));
  const w = large(n.g), k = n.sibs.length * w * FRERE;
  let L = [], R = [];
  if (cs.length === 2) {
    const [a, b] = cs;
    let d = large(n.g + 1);
    for (let i = 0; i < Math.min(a.R.length, b.L.length); i++) d = Math.max(d, a.R[i] - b.L[i]);
    n.hauts[0].x = -d / 2;
    n.hauts[1].x = d / 2;
    for (let i = 0; i < Math.max(a.L.length, b.L.length); i++) {
      L.push(Math.min(i < a.L.length ? a.L[i] - d / 2 : Infinity, i < b.L.length ? b.L[i] + d / 2 : Infinity));
      R.push(Math.max(i < a.R.length ? a.R[i] - d / 2 : -Infinity, i < b.R.length ? b.R[i] + d / 2 : -Infinity));
    }
  } else if (cs.length === 1) { n.hauts[0].x = 0; L = cs[0].L; R = cs[0].R; }
  // la fratrie du père est à sa gauche, celle de la mère à sa droite
  return { L: [-w / 2 - (n.role === 'pere' ? k : 0), ...L], R: [w / 2 + (n.role === 'pere' ? 0 : k), ...R] };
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

  // 2. Rayons des cercles écrits.
  const JEU = petit ? 5 : 8; // entre deux générations : la place des traits
  const c0 = petit ? 42 : 46;
  const ANC = 0.46; // avec frères et sœurs : part de sa place que prend l'ancêtre ; le reste est à sa fratrie
  const avecFrat = (g) => lv[g].some((n) => n.sibs.length);
  const largeur = (g) => (part / 2 ** g) * (g && avecFrat(g) ? ANC : 1);
  const vrais = (g) => lv[g].filter((n) => n.id);
  const lien = (n) => `${n.role === 'pere' ? 'père' : 'mère'} ${deQui(firstName(P[n.enfant.id].n))}`;
  const need = (g, r0, d, dit) => ringFor(r0, largeur(g) / 2, vrais(g).map((n) => shortName(P, n.id)), dit ? vrais(g).map(lien) : null, d).r1 - r0;
  const n0 = Math.max(0, ...tops.map((t) => t.sibs.length)); // cercle des frères et sœurs du centre
  const part0 = n0 ? Math.min(part / n0, 1.2) : 0;
  const r00 = n0 ? c0 + 3 : 0;
  const c1 = n0 ? ringFor(r00, part0 / 2, tops.flatMap((t) => t.sibs.map((s) => firstName(P[s].n)))).r1 : c0;
  const min = petit ? (avail < 186 ? 1.5 : 2.2) : 5.1; // épaisseur minimale d'un cercle lointain
  // place relative des cercles lointains : les premiers sont plus épais (leurs noms viennent plus tôt), les derniers, presque vides, plus fins
  const poids = (g, lire) => (g > 17 ? 0.5 : (petit ? [3.6, 2.5, 1.8, 1.3, 1.1] : [2.1, 1.8, 1.6, 1.3, 1.1])[g - lire - 1] || 1);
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
  const lire = Math.min(Math.max(1, suite(1, c1)), lv.length - 1);
  const z = [];
  {
    let r = c1;
    for (let g = 1; g <= lire; g++) {
      // du plus complet au plus simple : photo et « père de Gérard », sans photo, le nom seul
      const c = [[rond, true], [0, true], [rond, false], [0, false]].find((x) => suite(g, r, x) >= lire - g + 1) || [0, false];
      const r0 = r + JEU;
      z[g] = [r0, r0 + need(g, r0, ...c)];
      r = z[g][1];
    }
  }
  const total = reste(lire), un = total ? (avail - (lire ? z[lire][1] : c1)) / total : 0;
  if (!total && lire) { const plus = Math.min(26, (avail - z[lire][1]) / lire); for (let g = 1; g <= lire; g++) z[g] = [z[g][0] + plus * (g - 1), z[g][1] + plus * g]; }
  for (let g = lire + 1, r = lire ? z[lire][1] : c1; bord && g <= fond; g++) {
    // l'espace sous le cercle laisse passer les traits
    const t = un * poids(g, lire), e = Math.max(t * 0.17, g === lire + 1 ? Math.min(3, t * 0.3) : 0);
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
    const vus = new Set(cases.filter((c) => c.kind === 0).map((c) => c.id));
    let rang = lv[droit].filter((n) => n.id);
    { const deja = new Set(); for (const row of lv) for (const n of row) if (n.id) { n.dup = deja.has(n.id) || !!(n.enfant && n.enfant.dup); deja.add(n.id); } }
    const bases = rang;
    for (let g = droit + 1; rang.length; g++) {
      const next = [];
      for (const n of rang) {
        if (n.ref) continue;
        parentsDe(P, n.id).forEach((x, i) => {
          if (!x) return;
          const c = { id: x, key: n.key + 'pm'[i], g, role: i ? 'mere' : 'pere', enfant: n, sibs: frat(x), hauts: [], ref: vus.has(x) && !n.dup, dup: n.dup };
          if (c.ref) c.sibs = [];
          n.hauts.push(c);
          next.push(c);
        });
      }
      for (const c of next) vus.add(c.id);
      rang = next;
    }
    const large = (g) => Math.max(1, LARGE[g - droit - 1] || 1);
    const cotes = tops.map((t) => {
      const bs = bases.filter((n) => root != null || n.key[0] === t.key).filter((n) => n.hauts.length).map((n) => { const c = ranger(n, large); return { n, L: c.L.slice(1), R: c.R.slice(1) }; });
      // les branches les plus serrées possible, de gauche à droite : p = place du milieu de chacune
      bs.forEach((b, j) => {
        b.p = -Math.min(...b.L);
        for (let i = 0; i < j; i++) for (let k = 0; k < Math.min(bs[i].R.length, b.L.length); k++) b.p = Math.max(b.p, bs[i].p + bs[i].R[k] - b.L[k] + 0.5);
      });
      return { t, bs, large: Math.max(0, ...bs.map((b) => b.p + Math.max(...b.R))) };
    });
    const u = Math.min((part * 0.985) / Math.max(...cotes.map((c) => c.large)), part / 2 ** droit / LARGE[0] / 1.6); // angle d'une unité
    for (const { t, bs } of cotes) {
      // chaque branche au plus près de la personne d'où elle part, sans chevauchement (moindres carrés sous contrainte d'ordre)
      const ps = [];
      bs.forEach((b, j) => {
        const off = b.p * u;
        ps.push({ s: b.n.mid - off, n: 1, l: [b] });
        while (ps.length > 1 && ps[ps.length - 2].s / ps[ps.length - 2].n > ps[ps.length - 1].s / ps[ps.length - 1].n) { const q = ps.pop(), p = ps[ps.length - 1]; p.s += q.s; p.n += q.n; p.l.push(...q.l); }
        void j;
      });
      if (!bs.length) continue;
      const maxi = Math.max(...bs.map((b) => (b.p + Math.max(...b.R)) * u));
      const lo = t.a + part * 0.005, hi = t.a + part * 0.995 - maxi;
      for (const p of ps) for (const b of p.l) {
        const base = Math.max(lo, Math.min(hi, p.s / p.n)) + b.p * u;
        const pose = (c, mid) => {
          c.mid = mid;
          const w = large(c.g) * u, [r0, r1] = z[c.g];
          poser({ id: c.id, key: c.key, g: c.g, kind: c.ref ? 2 : 0, role: c.role, enfant: c.enfant.id, a0: mid - w * 0.47, a1: mid + w * 0.47, r0, r1 });
          c.sibs.forEach((id, j) => { const s = w * FRERE, a = c.role === 'pere' ? mid - w / 2 - (j + 1) * s : mid + w / 2 + j * s; poser({ id, key: c.key + '/' + j, g: c.g, kind: 1, role: null, a0: a + s * 0.03, a1: a + s * 0.97, r0, r1 }); });
          c.hauts.forEach((h) => pose(h, mid + h.x * u));
        };
        b.n.hauts.forEach((h) => pose(h, base + h.x * u));
      }
    }
  }
  const der = [...z].filter(Boolean).pop();
  return { root, cases, c0, lire, fond, R: der ? der[1] : c1, z, petit };
}
