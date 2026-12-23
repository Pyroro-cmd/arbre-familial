// Géométrie de la roue (Roman, 23 décembre 2026, deuxième version : « on s'y perd une fois qu'on zoome »).
//
// Une roue part d'une personne (ou de Carole et Olivier) et tient toujours entière à l'écran.
// - Les premiers cercles sont écrits. Chaque génération y coupe le cercle en parts égales, donc les deux parents
//   sont exactement au-dessus de leur enfant : le père d'abord, puis la mère, dans le sens des aiguilles. Entre
//   les deux, une étiquette dit « parents de Gérard ». Pas de trait à suivre des yeux.
// - Toutes les générations suivantes sont la bordure : de fins cercles de couleur, sans texte.
// Zoomer, c'est changer de roue : la personne visée passe au centre et ses ancêtres prennent toute la place.
//
// Sorte d'une case (kind) : 0 ancêtre, 1 frère ou sœur, 2 ancêtre déjà rencontré (bordure), 3 parent inconnu, 4 toute une fratrie.
// Clé d'une case : le chemin depuis le centre, une lettre par génération, « p » pour le père et « m » pour la
// mère (« pm » = la mère de son père). Pour la roue du couple, la clé commence par « c » (Carole) ou « o » (Olivier).
import { shortName, firstName } from './names';
import { ringFor, caser, textW, LH_NAME, LH_SUB, PAD } from './texteRoue';

export const TAU = Math.PI * 2;
const QUART = Math.PI / 2;
const LIRE_MAX = 6; // générations écrites, au plus

export function parentsDe(P, id) {
  const ps = ((P[id] && P[id].par) || []).map((x) => x.id).filter((x) => P[x]);
  const f = ps.find((x) => P[x].sx === 'M') || null;
  return [f, ps.find((x) => x !== f && P[x].sx !== 'M') || null];
}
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

// Range des blocs sur un cercle : au plus près de la place voulue, sans se chevaucher ni changer d'ordre.
// bs : [{ want, len }] ; renvoie les débuts, entre lo et hi.
function ranger(bs, lo, hi) {
  const pools = [];
  let acc = 0;
  for (const b of bs) {
    pools.push({ sum: b.want - acc, n: 1 });
    acc += b.len;
    while (pools.length > 1 && pools[pools.length - 2].sum / pools[pools.length - 2].n > pools[pools.length - 1].sum / pools[pools.length - 1].n) {
      const q = pools.pop(), p = pools[pools.length - 1];
      p.sum += q.sum; p.n += q.n;
    }
  }
  const out = [];
  let off = 0, k = 0;
  for (const p of pools) {
    const v = Math.max(lo, Math.min(hi - acc, p.sum / p.n));
    for (let i = 0; i < p.n; i++) { out.push(v + off); off += bs[k++].len; }
  }
  return out;
}

// root : personne au centre (null = le couple) ; avail : rayon libre en pixels ; rond : diamètre des photos (0 = sans) ;
// fratries : frères et sœurs dans les cercles écrits ; bord : dessiner la bordure (non pour imprimer les seuls noms).
export function construireRoue(P, { root = null, avail = 340, rond = 0, fratries = false, bord = true } = {}) {
  const centres = root ? [{ id: root, key: '' }] : [{ id: 'carole', key: 'c' }, { id: 'olivier', key: 'o' }].filter((x) => P[x.id]);
  const part = TAU / centres.length; // angle de chaque centre
  const petit = avail < 230; // téléphone tenu droit
  const frat = (id) => (fratries && id ? ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x]) : []);

  // 1. Les générations écrites : tout l'arbre au-dessus du centre, chacun à sa place exacte.
  const tops = centres.map((c, i) => ({ ...c, g: 0, i: 0, a: QUART + i * part, part, role: null, sibs: frat(c.id) }));
  const lv = [tops];
  for (let g = 1; g <= LIRE_MAX; g++) {
    const row = [];
    for (const n of lv[g - 1]) {
      if (!n.id) continue;
      const [f, m] = parentsDe(P, n.id);
      if (!f && !m) continue;
      const w = n.part / 2;
      row.push({ id: f, key: n.key + 'p', g, a: n.a, part: w, role: 'pere', enfant: n, sibs: frat(f) });
      row.push({ id: m, key: n.key + 'm', g, a: n.a + w, part: w, role: 'mere', enfant: n, sibs: frat(m) });
    }
    if (!row.some((n) => n.id)) break;
    lv.push(row);
  }
  // profondeur totale
  let fond = 0;
  for (let row = new Set(centres.map((c) => c.id)); row.size && fond < 60; fond++) {
    const next = new Set();
    for (const x of row) for (const y of parentsDe(P, x)) if (y) next.add(y);
    if (!next.size) break;
    row = next;
  }

  // 2. Rayons.
  const BANDE = petit ? 12 : 14; // étiquette « parents de … »
  const JEU = petit ? 1 : 2.5; // entre l'enfant et l'étiquette de ses parents
  const c0 = petit ? 44 : 50;
  const ANC = 0.46; // avec frères et sœurs : part de sa place que prend l'ancêtre ; le reste est à sa fratrie
  const avecFrat = (g) => lv[g].some((n) => n.sibs.length);
  const largeur = (g) => (part / 2 ** g) * (g && avecFrat(g) ? ANC : 1);
  const noms = (g) => lv[g].filter((n) => n.id).map((n) => shortName(P, n.id));
  const need = (g, r0, d, role) => ringFor(r0, largeur(g) / 2, noms(g), role, d).r1 - r0;
  // cercle des frères et sœurs du centre
  const n0 = Math.max(0, ...tops.map((t) => t.sibs.length));
  const part0 = n0 ? Math.min(part / n0, 1.2) : 0;
  const r00 = n0 ? c0 + 3 : 0;
  const c1 = n0 ? ringFor(r00, part0 / 2, tops.flatMap((t) => t.sibs.map((s) => firstName(P[s].n)))).r1 : c0;
  const min = petit ? 0.9 : 2.4; // épaisseur minimale d'un cercle de la bordure
  const reste = (g) => (bord ? Math.max(0, fond - g) : 0);
  const simple = [0, petit ? 0 : LH_SUB]; // contenu le plus simple : le nom, et « père » ou « mère »
  const suite = (g0, r, premier) => {
    let n = 0;
    for (let g = g0; g < lv.length; g++) {
      const r0 = r + JEU + BANDE;
      const r1 = r0 + need(g, r0, ...(g === g0 && premier ? premier : simple));
      if (r1 + (reste(g) ? 4 + reste(g) * min : 0) > avail) break;
      n++;
      r = r1;
    }
    return n;
  };
  const max = Math.max(1, suite(1, c1));
  const lire = Math.min(max, lv.length - 1);
  const z = [];
  {
    let r = c1;
    for (let g = 1; g <= lire; g++) {
      const choix = [[rond, LH_SUB], [0, LH_SUB], [0, 0]];
      const c = choix.find((x) => suite(g, r, x) >= lire - g + 1) || [0, 0];
      const r0 = r + JEU + BANDE;
      z[g] = [r0, r0 + need(g, r0, ...c)];
      r = z[g][1];
    }
  }
  // la place qui reste : d'abord une bordure bien visible, puis des cercles écrits plus larges
  const nb = reste(lire);
  let fin = nb ? Math.min(petit ? 2.6 : 5, (avail - z[lire][1] - 4) / nb) : 0;
  let plus = lire ? Math.max(0, avail - z[lire][1] - (nb ? 4 + nb * fin : 0)) / lire : 0;
  if (nb && plus > 26) { fin = Math.min(9, fin + ((plus - 26) * lire) / nb); }
  plus = Math.min(26, plus);
  for (let g = 1; g <= lire; g++) z[g] = [z[g][0] + plus * (g - 1), z[g][1] + plus * g];

  // 3. Cases et étiquettes des cercles écrits.
  const cases = [], bandes = [];
  tops.forEach((t) => cases.push({ id: t.id, key: t.key, g: 0, kind: 0, role: null, a0: t.a, a1: t.a + t.part, r0: 0, r1: c0, lu: true }));
  if (n0) tops.forEach((t) => {
    const n = t.sibs.length, a = t.a + (t.part - n * part0) / 2;
    t.sibs.forEach((id, k) => cases.push({ id, key: t.key + '/' + k, g: 0, kind: 1, role: null, a0: a + k * part0, a1: a + (k + 1) * part0, r0: r00, r1: c1, lu: true }));
  });
  for (let g = 1; g <= lire; g++) {
    const [r0, r1] = z[g], w = largeur(g);
    const jeu = Math.min(2.2 / r0, w * 0.04); // un petit espace sépare les couples ; les deux parents se touchent
    for (const n of lv[g]) {
      const pere = n.role === 'pere';
      const a = pere ? n.a + n.part - w : n.a;
      const bout = n.sibs.length || w < n.part ? 0 : jeu;
      n.a0 = a + (pere ? bout : 0);
      n.a1 = a + w - (pere ? 0 : bout);
      n.mid = a + w / 2;
      cases.push({ id: n.id, key: n.key, g, kind: n.id ? 0 : 3, role: n.role, enfant: n.enfant.id, a0: n.a0, a1: n.a1, r0, r1, lu: true });
      const k = n.sibs.length;
      if (k) {
        // une case par frère ou sœur si leurs prénoms tiennent, sinon une seule case pour tous (« 10 frères et sœurs »)
        const place = n.part - w - jeu, s = Math.min(w * 0.6, place / k);
        const lisible = n.sibs.every((id) => caser('bout', r0 + PAD, s / 2, textW(firstName(P[id].n).split('-')[0]), LH_NAME, 0).r1 <= r1 - PAD);
        if (lisible) n.sibs.forEach((id, j) => { const b = pere ? a - (j + 1) * s : a + w + j * s; cases.push({ id, key: n.key + '/' + j, g, kind: 1, role: null, a0: b, a1: b + s, r0, r1, lu: true }); });
        else { const l = Math.min(place, w * 1.1), b = pere ? a - l : a + w; cases.push({ id: n.id, key: n.key + '/', g, kind: 4, role: null, sibs: n.sibs, a0: b, a1: b + l, r0, r1, lu: true }); }
      }
      if (pere) bandes.push({ key: n.enfant.key, id: n.enfant.id, g, a0: n.enfant.a + jeu, a1: n.enfant.a + n.enfant.part - jeu, r0: r0 - BANDE, r1: r0, seul: false });
    }
    // un enfant dont on ne connaît aucun parent : la branche s'arrête, on le dit
    for (const n of lv[g - 1]) if (n.id && !parentsDe(P, n.id).some(Boolean)) bandes.push({ key: n.key, id: n.id, g, a0: n.a + jeu, a1: n.a + n.part - jeu, r0: r0 - BANDE, r1: r0, fin: true });
  }

  // 4. La bordure : tous les ancêtres plus lointains. Même taille de case sur un cercle, chacun au plus près de son
  // enfant, sans changer l'ordre. Un ancêtre déjà rencontré n'est pas suivi une deuxième fois.
  const cles = [];
  let R = lire ? z[lire][1] : c1;
  if (bord && nb > 0) {
    const vus = new Set(cases.filter((c) => c.kind === 0).map((c) => c.id));
    let cotes = tops.map((t) => lv[lire].filter((n) => n.id && (root || n.key[0] === t.key)).map((n) => ({ ...n, dup: false })));
    let W = part / 2 ** lire;
    let r = R + 4;
    for (let g = lire + 1; g <= fond; g++) {
      const suiv = cotes.map((l) => l.flatMap((n) => (n.ref ? [] : parentsDe(P, n.id).map((x, i) => (x ? { id: x, key: n.key + 'pm'[i], role: i ? 'mere' : 'pere', enfant: n } : null)).filter(Boolean))));
      const charge = Math.max(...suiv.map((l) => l.length));
      if (!charge) break;
      const juste = part / 2 ** g;
      W = charge > (0.7 * part) / juste ? juste : Math.min(W, (part * 0.985) / charge);
      suiv.forEach((l, i) => {
        const lo = QUART + i * part;
        const at = ranger(l.map((n) => {
          const seul = l.filter((x) => x.enfant === n.enfant).length === 1;
          return { want: seul ? n.enfant.mid - W / 2 : n.role === 'pere' ? n.enfant.mid - W : n.enfant.mid, len: W };
        }), lo, lo + part);
        l.forEach((n, k) => {
          n.mid = at[k] + W / 2;
          n.ref = vus.has(n.id);
          vus.add(n.id);
          cases.push({ id: n.id, key: n.key, g, kind: n.ref ? 2 : 0, role: n.role, enfant: n.enfant.id, a0: at[k], a1: at[k] + W, r0: r + Math.min(0.8, fin * 0.14), r1: r + fin, lu: false });
        });
      });
      cotes = suiv;
      r += fin;
    }
    R = r;
  }
  const lus = new Set(cases.filter((c) => c.lu && c.id && c.kind !== 4).map((c) => c.id));
  return { root, cases, bandes, c0, lire, fond, R, z, lus, petit };
}
