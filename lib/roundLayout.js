// Géométrie de la roue courte (3 à 5 générations), en pixels à l'écran.
// Règle (Roman, 23 décembre 2026) : sur un même cercle, tous les ancêtres ont la même taille de case,
// et tous les frères et sœurs ont la même taille entre eux. Le texte a une taille fixe : c'est la roue
// qui s'adapte aux noms, jamais l'inverse.
// - Sans frères ni sœurs : chaque génération coupe le cercle en parts égales. Les deux parents sont
//   exactement au-dessus de leur enfant, le père d'abord, puis la mère (dans le sens des aiguilles).
//   Un parent inconnu garde sa place, avec « père inconnu » ou « mère inconnue ».
// - Avec frères et sœurs : chaque fratrie est un bloc, et les deux ancêtres d'un couple se touchent.
//   La place qui reste sépare les familles.
// Entre deux cercles, un espace (GAP) laisse passer les traits de parenté (dessinés dans Wheel.js).
// Format des cases : comme lib/wheelLayout.js, plus une 11e colonne { dir, role, mode, rond }.
//   dir : sens du texte du cercle ('arc' en travers, 'ray' le long du rayon) ; role : 'pere' ou 'mere' ;
//   mode : place du rond de profil (voir caser) ; rond : son diamètre.
import { years } from './model';
import { cleanLines, shortName, firstName } from './names';

const D = 180 / Math.PI;
export const NAME = 13, SUB = 11, LH_NAME = 15.5, LH_SUB = 13;
export const GAP = 8; // espace entre deux générations
export const EDGE = 4; // marge du texte du côté du centre (le bord porte la couleur père ou mère)
const PAD = 2;
const COUPLE = 6; // espace entre deux couples
const CENTER = 46; // rayon du centre
const ANC = 33.5, SIB = 17.3; // épaisseur minimale d'un ancêtre (deux lignes) et d'un frère ou d'une sœur
const RING_MAX = 104;

// Largeur des lettres de la police du site (Hanken Grotesk, graisse 600), en centièmes de la taille.
const LETTERS = { 24: "'ijI .", 28: 'l', 32: '-', 36: 'ft', 40: 'r', 48: 'sz»', 52: 'cgvxyL«', 60: 'BRTYZ', 64: 'KUX', 68: 'ADHNV', 72: 'CG', 76: 'wO', 80: 'Q', 84: 'mM', 96: 'W' };
const LETTER = new Map(Object.entries(LETTERS).flatMap(([w, cs]) => [...cs].map((c) => [c, +w])));
const textW = (t) => ([...t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((a, c) => a + (LETTER.get(c) || 56), 0) * NAME) / 100 + 0.5;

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
export const MODES = { arc: ['cote', 'dessous'], ray: ['bout'] };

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

export function buildRound(P, base, { root = null, gens = 'auto', siblings = true, avail = 340, rond = 0 } = {}) {
  const extra = new Map();
  for (const row of base.w) {
    const key = row[0] + (row[5] === 2 ? '|ref' : '');
    if (!extra.has(key)) extra.set(key, { br: row[6], lines: row[8] });
  }
  const parentsOf = (id) => {
    const ps = ((P[id] && P[id].par) || []).map((x) => x.id).filter((x) => P[x]);
    const f = ps.find((x) => P[x].sx === 'M') || null;
    const m = ps.find((x) => x !== f && P[x].sx !== 'M') || null;
    return [f, m];
  };
  const sibsOf = (id) => ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x]);
  const centers = (root ? [root] : ['carole', 'olivier']).filter((x) => P[x]);

  const linesOf = (id, kind) => {
    if (kind === 2) return [['↺ ' + firstName(P[id].n), 1]];
    const ex = extra.get(id);
    if (ex) return cleanLines(P, id, ex.lines);
    return [[shortName(P, id), 1], ...(years(P[id]) ? [[years(P[id]), 0]] : [])];
  };

  // une roue qui montre L générations au-dessus du centre
  const make = (L, d = rond) => {
    const anc = new Set();
    let nBlk = 0;
    const levels = Array.from({ length: L + 1 }, () => []);
    const node = (id, g, role, up, center) => {
      const n = { id, g, role, up, blk: nBlk++, center, kids: [null, null], sibs: [] };
      levels[g].push(n);
      if (g) anc.add(id);
      if (id && g < L) {
        const ps = parentsOf(id);
        n.kids = ps.map((x, i) => {
          if (x) return node(x, g + 1, i ? 'mere' : 'pere', n.blk, center);
          // parent inconnu : sa place reste, avec une étiquette (seulement sans frères ni sœurs)
          if (siblings) return null;
          const k = { id: null, g: g + 1, role: i ? 'mere' : 'pere', up: n.blk, blk: nBlk++, center, kids: [null, null], sibs: [] };
          levels[g + 1].push(k);
          return k;
        });
      }
      return n;
    };
    const tops = centers.map((c) => node(c, 0, null, -1, c));
    if (siblings) levels.forEach((ns) => ns.forEach((n) => { if (n.id) n.sibs = sibsOf(n.id).map((s) => ({ id: s, kind: anc.has(s) ? 2 : 1 })); }));
    const deep = levels.reduce((m, ns, g) => (ns.some((n) => n.id) ? g : m), 0);
    const span = 360 / centers.length / D;
    const ring0 = siblings && tops.some((t) => t.sibs.length);

    // rayons : de l'intérieur vers l'extérieur, chaque cercle juste assez long pour ses noms
    const radii = (c, more) => {
      const R = [];
      let r = c;
      let zero = null;
      if (ring0) {
        const k = Math.max(...tops.map((t) => t.sibs.length));
        const h = (span - 0.25) / k / 2;
        const f = ringFor(r + 3 - EDGE, h, tops.flatMap((t) => t.sibs.map((s) => firstName(P[s.id].n))));
        zero = { r0: r + 3, r1: f.r1 + more * 0.6, dir: f.dir };
        r = zero.r1;
      }
      for (let g = 1; g <= deep; g++) {
        const r0 = r + GAP;
        const names = levels[g].filter((n) => n.id).map((n) => shortName(P, n.id));
        const h = siblings ? ANC / 2 / r0 : (span / 2 ** g - COUPLE / 2 / r0) / 2;
        const f = ringFor(r0, h, names, siblings ? 0 : LH_SUB, d);
        if (siblings) {
          const w = Math.max(0, ...levels[g].flatMap((n) => n.sibs.map((s) => Math.min(...nameCuts(firstName(P[s.id].n)).slice(0, 1).map((ls) => textW(ls[0]))))).filter((x) => x < 76));
          f.r1 = Math.max(f.r1, r0 + EDGE + w + PAD);
        }
        R[g] = { r0, r1: Math.min(f.r1 + more, r0 + RING_MAX + d), dir: f.dir, mode: f.mode, names };
        r = R[g].r1;
      }
      return { zero, R, out: r };
    };
    // angle qu'il faut à chaque fratrie et à toute sa branche (avec frères et sœurs)
    const need = (n, G) => {
      const own = n.g ? (ANC + n.sibs.length * SIB + COUPLE) / G.R[n.g].r0 : 0;
      const up = n.kids.reduce((a, k) => a + (k ? need(k, G) : 0), 0);
      return (n.need = Math.max(own, up));
    };
    const fits = (G) => !siblings || tops.every((t) => need(t, G) <= span);
    let c = CENTER, more = 0;
    let G = radii(c, 0);
    while (!fits(G) && c < 700) { c += 4; G = radii(c, 0); }
    const min = G.out;
    // place en trop : cercles un peu plus larges, puis centre un peu plus grand
    while (more < 40) { const H = radii(c, more + 2); if (H.out > avail || H.out <= G.out) break; more += 2; G = H; }
    while (c < 72) { const H = radii(c + 2, more); if (H.out > avail || !fits(H)) break; c += 2; G = H; }
    if (siblings) tops.forEach((t) => need(t, G));
    // ronds de profil : le même diamètre sur tout le cercle, le plus grand qui tient
    const rondDe = (g, A) => {
      const z = G.R[g];
      if (!d) return 0;
      const h = A / 2;
      let x = d;
      while (x < 48 && ringFor(z.r0, h, z.names, LH_SUB * (siblings ? 1 : 2), x + 2, z.mode).r1 <= z.r1) x += 2;
      return x;
    };

    // angles
    const w = [];
    const row = (id, z, a0, s, kind, g, n, isAnc, dir, x = 0) => {
      const br = (n.id && extra.get(n.id) && extra.get(n.id).br) || 'c';
      const lines = id ? linesOf(id, kind) : [[n.role === 'mere' ? 'mère inconnue' : 'père inconnu', 0]];
      w.push([id, z.r0, z.r1, ((a0 * D) % 360 + 360) % 360, s * D, kind, br, g - 2, lines, [n.blk, isAnc ? 1 : 0, n.up], { dir, role: isAnc ? n.role : null, mode: isAnc ? z.mode : null, rond: isAnc && kind !== 3 ? x : 0 }]);
    };
    if (!siblings) {
      const ronds = G.R.map((z, g) => z && rondDe(g, span / 2 ** g - COUPLE / 2 / z.r0));
      const put = (n, lo, sp) => {
        if (n.g) {
          // les cases d'un couple se touchent presque ; un espace plus grand sépare les couples
          const z = G.R[n.g], out = COUPLE / 2 / z.r0;
          row(n.id, z, n.role === 'pere' ? lo + out : lo, sp - out, n.id ? 0 : 3, n.g, n, true, z.dir, ronds[n.g]);
        }
        n.kids.forEach((k, i) => k && k.g <= deep && put(k, lo + (i * sp) / 2, sp / 2));
      };
      tops.forEach((t, i) => put(t, Math.PI / 2 + i * span, span));
    } else {
      const blocks = Array.from({ length: L + 1 }, () => []);
      const put = (n, lo, sp) => {
        if (n.g) blocks[n.g].push([n, lo, sp]);
        const ks = n.kids.filter(Boolean);
        const tot = ks.reduce((a, k) => a + k.need, 0) || 1;
        let a = lo;
        for (const k of ks) { const q = (sp * k.need) / tot; put(k, a, q); a += q; }
      };
      tops.forEach((t, i) => put(t, Math.PI / 2 + i * span, span));
      for (let g = 1; g <= deep; g++) {
        const z = G.R[g];
        // la même taille pour tous sur le cercle : celle qui tient dans la fratrie la plus serrée
        const px = ([n, , sp]) => sp * z.r0 - COUPLE;
        const k = Math.min(...blocks[g].map((b) => px(b) / (ANC + b[0].sibs.length * SIB)));
        const S = Math.min(SIB * k, 30);
        const A = Math.min(112, ...blocks[g].map((b) => px(b) - b[0].sibs.length * S));
        const x = rondDe(g, A / z.r0);
        for (const [n, lo, sp] of blocks[g]) {
          const list = [{ id: n.id, kind: 0, me: true }, ...n.sibs];
          // les deux ancêtres du couple se touchent : le père est à la fin de son bloc, la mère au début
          const father = n.role === 'pere';
          const dirA = father ? -1 : 1;
          let a = father ? lo + sp : lo;
          for (const it of list) {
            const s = (it.me ? A : S) / z.r0;
            const a0 = father ? a - s : a;
            row(it.id, z, a0, s, it.kind, g, n, !!it.me, it.me ? z.dir : 'ray', x);
            a += dirA * s;
          }
        }
      }
    }
    if (ring0) {
      // frères et sœurs du centre : parts égales, avec un passage pour le trait vers les parents
      const z = G.zero, pass = 16 / z.r0;
      const k = Math.max(...tops.map((t) => t.sibs.length));
      const s = Math.min((span - pass - 0.04) / k, 1.3);
      tops.forEach((t, i) => {
        const lo = Math.PI / 2 + i * span;
        // milieu du couple des parents : le passage est là
        const [f, m] = t.kids;
        const mid = f && m ? lo + (span * f.need) / (f.need + m.need) : lo + span / 2;
        const n = t.sibs.length;
        const left = Math.min(n, Math.max(0, Math.round((n * (mid - lo)) / span)));
        t.sibs.forEach((it, j) => row(it.id, z, j < left ? mid - pass / 2 - (left - j) * s : mid + pass / 2 + (j - left) * s, s, it.kind, 0, t, false, z.dir));
      });
    }
    const rings = [c, ...(G.zero ? [G.zero.r1] : []), ...G.R.slice(1).map((z) => z.r1)];
    return { rings, w, min, R: G.out, gens: deep + 1, tops: tops.map((t) => ({ id: t.id, blk: t.blk })) };
  };

  let geo;
  if (gens === 'auto') {
    // autant de générations que l'écran en montre en entier, avec tous les noms (3 au moins, 5 au plus)
    for (let L = 4; L >= 2; L--) { geo = make(L); if (geo.min <= avail + 4) break; }
  } else geo = make(gens - 1);
  return { ...geo, root, round: true };
}
