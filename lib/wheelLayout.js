// Géométrie de la roue, recalculée à partir des liens de parenté.
// Règle de la roue (comme sur l'ancien site) : une personne et ses frères et sœurs forment un
// bloc sur le même anneau, et les deux parents s'étendent au-dessus de tout le bloc, donc
// au-dessus de tous leurs enfants. Dans le bloc du père : ses frères et sœurs puis lui ; dans
// celui de la mère : elle puis ses frères et sœurs (les deux ancêtres se touchent au milieu).
// Chaque case reçoit une part proportionnelle à la hauteur de son texte, l'ancêtre 2,2 fois
// plus qu'un frère ou une sœur, pour que tout le monde se lise au même zoom.
// Carole et Olivier occupent le disque central, chacun sa moitié ; leurs frères et sœurs
// sont sur le premier anneau.
// Format des cases : [id, r0, r1, a0, ouverture, kind, branche, anneau, lignes, [fratrie, ancêtre, fratrie de l'enfant]]
//   (la dernière colonne n'existe que pour la roue, pas pour l'arbre ancien)
//   kind : 0 ancêtre, 1 frère ou sœur, 2 renvoi (ancêtre déjà dessiné ailleurs)

import { years } from './model';
import { cleanLines, shortName, firstName } from './names';

const GAP = 0.12; // petit écart entre deux familles voisines (en largeur de case)

export function buildWheel(P, base, opts = {}) {
  return opts.layout === 'jonction' ? buildJunction(P, base, opts) : buildFratries(P, base, opts);
}

// Ancienne règle (gardée pour l'arbre ancien, components/Crown.js) : chacun exactement sous ses
// deux parents, frères et sœurs à côté.
function buildJunction(P, base, { siblings = true, maxGen = Infinity } = {}) {
  const R = base.rings;
  const first = siblings ? 0 : 1;
  const step = R[R.length - 1] - R[R.length - 2];
  const at = (k) => (k < R.length ? R[k] : R[R.length - 1] + (k - R.length + 1) * step);
  const radius = (g) => [at(g - first), at(g - first + 1)];

  const extra = new Map();
  for (const row of base.w) if (!extra.has(row[0])) extra.set(row[0], { br: row[6], lines: row[8] });
  const parentsOf = (id) => {
    const ps = ((P[id] && P[id].par) || []).map((x) => x.id).filter((x) => P[x]);
    ps.sort((a, b) => (P[a].sx === 'M' ? 0 : 1) - (P[b].sx === 'M' ? 0 : 1));
    return ps.slice(0, 2);
  };
  const sibsOf = (id) => ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x]);

  const seen = new Set();
  // Renvoie un sous-arbre en coordonnées relatives : n.a, n.b (intervalle de la personne),
  // n.sib (intervalles des frères et sœurs), n.kids avec leur décalage, et le contour par profondeur.
  const minW = (gen) => Math.max(1, 16 / 2 ** Math.max(0, gen - 1));
  const build = (id, gen, side, dup = false) => {
    // implexe proche (jusqu'aux arrière-grands-parents) : on redessine la branche en entier,
    // sinon un grand-parent deviendrait un simple trait ; plus loin, un renvoi suffit
    const again = seen.has(id);
    const ref = again && gen > 4 && !dup;
    const inDup = dup || (again && gen <= 4);
    seen.add(id);
    const n = { id, gen, ref, kids: [], off: [], sibs: [] };
    const ps = !ref && gen < maxGen ? parentsOf(id) : [];
    let contour = [];
    if (ps.length) {
      const subs = ps.map((p, i) => build(p, gen + 1, ps.length === 2 ? (i ? 'R' : 'L') : P[p].sx === 'F' ? 'R' : 'L', inDup));
      let cont = subs[0].contour.slice();
      const offs = [0];
      for (let i = 1; i < subs.length; i++) {
        const c2 = subs[i].contour;
        let sh = -Infinity;
        for (let d = 0; d < Math.min(cont.length, c2.length); d++) sh = Math.max(sh, cont[d][1] - c2[d][0] + (d === 0 ? 0 : GAP));
        if (!Number.isFinite(sh)) sh = 0;
        offs.push(sh);
        const merged = [];
        for (let d = 0; d < Math.max(cont.length, c2.length); d++) {
          const a = cont[d], b = c2[d] && [c2[d][0] + sh, c2[d][1] + sh];
          merged.push(a && b ? [Math.min(a[0], b[0]), Math.max(a[1], b[1])] : a || b);
        }
        cont = merged;
      }
      n.kids = subs.map((s) => s.node);
      n.off = offs;
      // la personne couvre exactement ses deux parents
      n.a = subs[0].node.a + offs[0];
      n.b = subs[subs.length - 1].node.b + offs[offs.length - 1];
      contour = cont;
    } else {
      // sans parents dessinés (ou renvoi d'implexe) : une largeur minimale qui dépend de la
      // génération, pour qu'un proche parent ne devienne pas un trait
      n.a = 0;
      n.b = minW(gen);
    }
    // frères et sœurs à côté, vers l'extérieur
    const sb = siblings && !ref && gen > 0 ? sibsOf(id) : [];
    const k = sb.length;
    const sw = minW(gen); // largeur d'un frère ou d'une sœur
    n.sibs = sb.map((sid, i) => (side === 'L' ? { id: sid, a: n.a - (k - i) * sw, b: n.a - (k - i - 1) * sw } : { id: sid, a: n.b + i * sw, b: n.b + (i + 1) * sw }));
    const lo = side === 'L' ? n.a - k * sw : n.a, hi = side === 'L' ? n.b : n.b + k * sw;
    return { node: n, contour: [[lo, hi], ...contour] };
  };

  const out = [];
  const brOf = new Map();
  const push = (id, gen, a0, span, kind, brHint) => {
    if (!(span > 0)) return;
    const [r0, r1] = radius(gen);
    const ex = extra.get(id);
    const br = (ex && ex.br) || brHint || 'c';
    brOf.set(id, br);
    const lines = ex && ex.lines ? cleanLines(P, id, ex.lines) : [[shortName(P, id), 1], ...(years(P[id]) ? [[years(P[id]), 0]] : [])];
    out.push([id, r0, r1, a0, span, kind, br, gen - 2, lines]);
  };

  const halves = [['carole', 90, 270], ['olivier', 270, 450]];
  for (const [root, A0, A1] of halves) {
    if (!P[root]) continue;
    const t = build(root, 0, 'R');
    // étendue totale (anneaux 1 et plus), pour l'échelle angulaire
    let lo = Infinity, hi = -Infinity;
    t.contour.slice(1).forEach(([a, b]) => { lo = Math.min(lo, a); hi = Math.max(hi, b); });
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    const scale = (A1 - A0) / (hi - lo);
    const ang = (x) => A0 + (x - lo) * scale;
    const draw = (n, origin, brHint) => {
      if (n.gen > 0) {
        push(n.id, n.gen, ang(origin + n.a), (n.b - n.a) * scale, n.ref ? 2 : 0, brHint);
        const br = brOf.get(n.id);
        n.sibs.forEach((s) => push(s.id, n.gen, ang(origin + s.a), (s.b - s.a) * scale, 1, br));
      }
      const br = n.gen > 0 ? brOf.get(n.id) : null;
      n.kids.forEach((k, i) => draw(k, origin + n.off[i], br));
    };
    draw(t.node, 0, null);
    // frères et sœurs de la racine sur le premier anneau
    if (siblings) {
      const sb = sibsOf(root);
      sb.forEach((sid, i) => push(sid, 0, A0 + (i * (A1 - A0)) / sb.length, (A1 - A0) / sb.length, 1, 'c'));
    }
  }

  const deepest = out.reduce((m, r) => Math.max(m, r[2]), 0);
  const rings = [];
  for (let k = 0; ; k++) {
    rings.push(at(k));
    if (at(k) >= deepest) break;
  }
  return { rings, w: out.map((r) => (r[3] >= 360 ? [r[0], r[1], r[2], r[3] - 360, ...r.slice(4)] : r)) };
}

const S_MIN = 1.6; // échelle de texte visée pour calculer la place nécessaire
const ANC_W = 2.2; // poids de la case de l'ancêtre par rapport à un frère ou une sœur

// Roue courte (nombre de générations limité) : largeurs du centre, de l'anneau des frères et sœurs,
// puis de chaque génération. Les anneaux du bord sont un peu plus larges, car leurs noms sont plus longs.
export const UNIT = 225;
const W_CENTER = 0.72, W_SIBS = 0.98, W_GENS = [1.04, 1.06, 1.12, 1.14];
// Place voulue dans la roue courte, en pixels à l'écran pour un anneau d'environ 68 pixels (REF) :
// un ancêtre doit toujours pouvoir porter son nom, un frère ou une sœur son prénom sur une ligne.
const REF = 68 / UNIT;
// Largeur des lettres de la police du site (Hanken Grotesk, graisse 600), en centièmes de la taille.
const LETTERS = { 24: "'ijI .", 28: 'l', 32: '-', 36: 'ft', 40: 'r', 48: 'sz»', 52: 'cgvxyL«', 60: 'BRTYZ', 64: 'KUX', 68: 'ADHNV', 72: 'CG', 76: 'wO', 80: 'Q', 84: 'mM', 96: 'W' };
const LETTER = new Map(Object.entries(LETTERS).flatMap(([w, cs]) => [...cs].map((c) => [c, +w])));
const NAME_PX = 13; // taille des noms sur la roue (components/Wheel.js)
const textW = (t) => ([...t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')].reduce((a, c) => a + (LETTER.get(c) || 56), 0) * NAME_PX) / 100;
// largeur de la plus longue ligne quand le nom est coupé au mieux en deux
const half = (name) => {
  const w = name.split(/ |(?<=-)/);
  let best = textW(name);
  for (let i = 1; i < w.length; i++) best = Math.min(best, Math.max(textW(w.slice(0, i).join(' ')), textW(w.slice(i).join(' '))));
  return best;
};
// le long du rayon si le nom entre dans l'anneau, sinon en travers (il faut alors sa largeur)
const wantAnc = (name, ring) => (half(name) <= ring ? 42 : half(name) + 14);
const wantSib = (name, ring) => (textW(name) > ring && half(name) <= ring ? 35 : 19);

function buildFratries(P, base, { siblings = true, maxGen = Infinity, root = null } = {}) {
  const withSibs = (id) => ((P[id] && P[id].sib) || []).some((x) => P[x.id]);
  // roue d'une seule personne : pas d'anneau vide si elle n'a ni frère ni sœur connus
  const first = siblings && (!root || withSibs(root)) ? 0 : 1;
  let R = base.rings;
  if (Number.isFinite(maxGen)) {
    let r = W_CENTER * UNIT;
    R = [r];
    if (!first) R.push((r += W_SIBS * UNIT));
    for (let g = 1; g <= maxGen; g++) R.push((r += (W_GENS[g - 1] || 1.15) * UNIT));
  }
  const step = R[R.length - 1] - R[R.length - 2];
  const at = (k) => (k < R.length ? R[k] : R[R.length - 1] + (k - R.length + 1) * step);
  const radius = (g) => [at(g - first), at(g - first + 1)];

  // lignes d'étiquette et branche de l'ancien site (case normale et renvoi « déjà présent »)
  const extra = new Map();
  for (const row of base.w) {
    const key = row[0] + (row[5] === 2 ? '|ref' : '');
    if (!extra.has(key)) extra.set(key, { br: row[6], lines: row[8] });
  }
  const parentsOf = (id) => {
    const ps = ((P[id] && P[id].par) || []).map((x) => x.id).filter((x) => P[x]);
    ps.sort((a, b) => (P[a].sx === 'M' ? 0 : 1) - (P[b].sx === 'M' ? 0 : 1));
    return ps.slice(0, 2);
  };
  const sibsOf = (id) => ((P[id] && P[id].sib) || []).map((x) => x.id).filter((x) => P[x]);

  // ancêtres (pour reconnaître un frère ou une sœur qui est aussi un ancêtre ailleurs)
  const ancestors = new Set();
  const mark = (id, g) => {
    for (const p of parentsOf(id)) {
      if (ancestors.has(p) || g + 1 > maxGen) continue;
      ancestors.add(p);
      mark(p, g + 1);
    }
  };
  if (root) mark(root, 0);
  else { mark('carole', 0); mark('olivier', 0); }

  const linesOf = (id, kind) => {
    const ex = extra.get(id + (kind === 2 ? '|ref' : '')) || (kind !== 2 && extra.get(id));
    // nom court (sans prénoms du milieu), dates et fonction ; jamais l'époux ou l'épouse
    if (ex) return cleanLines(P, id, ex.lines);
    if (kind === 2) return [['↺ ' + shortName(P, id), 1], ["déjà présent(e) dans l'arbre", 0]];
    return [[shortName(P, id), 1], ...(years(P[id]) ? [[years(P[id]), 0]] : [])];
  };
  const demand = (lines) => 23 + lines.reduce((a, l, i) => a + (i ? (l[1] ? 15 : 12) : 0), 0);

  const seen = new Set();
  // bloc : cases de l'anneau (frères, sœurs et la personne) + blocs des parents au-dessus
  const block = (id, gen, side, dup = false) => {
    const items = [];
    const kids = [];
    if (gen === 0) {
      if (siblings) sibsOf(id).forEach((s) => items.push({ id: s, kind: ancestors.has(s) ? 2 : 1 }));
    } else {
      // implexe proche (jusqu'aux arrière-grands-parents) : on redessine la branche en entier ;
      // plus loin, un renvoi suffit
      const again = seen.has(id);
      const ref = again && gen > 4 && !dup;
      seen.add(id);
      const me = { id, kind: ref ? 2 : 0, anc: true };
      const sb = siblings && !ref ? sibsOf(id).map((s) => ({ id: s, kind: ancestors.has(s) ? 2 : 1 })) : [];
      items.push(...(side === 'f' ? [...sb, me] : [me, ...sb]));
      if (ref) return { gen, items, kids };
      dup = dup || again;
    }
    const ps = gen < maxGen ? parentsOf(id) : [];
    ps.forEach((p, i) => kids.push(block(p, gen + 1, (ps.length === 2 && i === 0) || (ps.length === 1 && P[p].sx === 'M') ? 'f' : 'm', dup)));
    return { gen, items, kids };
  };

  const weight = (it) => demand(linesOf(it.id, it.kind)) * (it.anc ? ANC_W : 1);
  const lim = Number.isFinite(maxGen);
  const want = (it, gen) => {
    const [r0, r1] = radius(gen);
    const ring = (r1 - r0) * REF - 6;
    return it.anc ? wantAnc(shortName(P, it.id), ring) : wantSib(firstName(P[it.id].n), ring);
  };
  const need = (b) => {
    const [r0, r1] = radius(b.gen);
    const rm = (r0 + r1) / 2;
    const own = lim ? (b.items.reduce((a, it) => a + want(it, b.gen), 0) / (r0 * REF + 6)) * (180 / Math.PI) : b.items.reduce((a, it) => a + (weight(it) * S_MIN) / rm, 0) * (180 / Math.PI);
    const up = b.kids.reduce((a, k) => a + need(k), 0);
    b.need = Math.max(own, up);
    return b.need;
  };

  const out = [];
  const brOf = new Map();
  let nBlock = 0;
  const alloc = (b, lo, hi, brHint, up = -1) => {
    const blk = nBlock++;
    let br = brHint;
    if (b.items.length) {
      const tot = b.items.reduce((a, it) => a + weight(it), 0);
      const [r0, r1] = radius(b.gen);
      // la branche du bloc est celle de l'ancêtre ; les frères et sœurs la partagent
      const anc = b.items.find((it) => it.anc);
      const ex = anc && (extra.get(anc.id) || extra.get(anc.id + '|ref'));
      br = (ex && ex.br) || brHint || 'c';
      // roue courte : l'ancêtre est servi d'abord ; la place en plus va surtout à lui
      const room = ((hi - lo) * Math.PI / 180) * (r0 * REF + 6);
      const sibs = b.items.filter((it) => !it.anc).length;
      const wa = anc ? want(anc, b.gen) : 0;
      const ws = b.items.reduce((a, it) => a + (it.anc ? 0 : want(it, b.gen)), 0);
      const extra2 = room - wa - ws;
      const shareAnc = !anc ? 0 : !sibs ? 1 : (extra2 >= 0 ? wa + (extra2 * 3) / (3 + sibs) : Math.min(wa, room * 0.75)) / room;
      let a = lo;
      for (const it of b.items) {
        const span = lim ? (hi - lo) * (it.anc ? shareAnc : ((1 - shareAnc) * want(it, b.gen)) / ws) : ((hi - lo) * weight(it)) / tot;
        // 10e colonne : numéro de la fratrie et rôle (1 = l'ancêtre du bloc), pour harmoniser les tailles
        if (span > 0) out.push([it.id, r0, r1, a, span, it.kind, br, b.gen - 2, linesOf(it.id, it.kind), [blk, it.anc ? 1 : 0, up]]);
        if (it.kind !== 2) brOf.set(it.id, br);
        a += span;
      }
    }
    if (b.kids.length) {
      const nt = b.kids.reduce((a, k) => a + k.need, 0) || 1;
      let a = lo;
      for (const k of b.kids) {
        const k0 = a;
        a += ((hi - lo) * k.need) / nt;
        alloc(k, k0, a, b.gen === 0 ? null : br, blk); // les deux parents partagent le numéro de l'enfant
      }
    }
  };

  // une seule personne au centre, ou Carole et Olivier chacun sa moitié
  const halves = root ? [[root, 90, 450]] : [['carole', 90, 270], ['olivier', 270, 450]];
  for (const [r0, A0, A1] of halves) {
    if (!P[r0]) continue;
    const t = block(r0, 0, 'f');
    need(t);
    alloc(t, A0, A1, 'c');
  }

  const deepest = out.reduce((m, r) => Math.max(m, r[2]), 0);
  const rings = [];
  for (let k = 0; ; k++) {
    rings.push(at(k));
    if (at(k) >= deepest) break;
  }
  return { rings, w: out.map((r) => (r[3] >= 360 ? [r[0], r[1], r[2], r[3] - 360, ...r.slice(4)] : r)) };
}
