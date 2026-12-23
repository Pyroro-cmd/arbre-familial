// Ancienne disposition de la roue. Elle n'est plus dessinée (voir lib/roue.js) : elle sert seulement à calculer les lignées
// et leurs couleurs (lib/lineages.js).
// Règle de la roue (comme sur l'ancien site) : une personne et ses frères et sœurs forment un
// bloc sur le même anneau, et les deux parents s'étendent au-dessus de tout le bloc, donc
// au-dessus de tous leurs enfants. Dans le bloc du père : ses frères et sœurs puis lui ; dans
// celui de la mère : elle puis ses frères et sœurs (les deux ancêtres se touchent au milieu).
// Chaque case reçoit une part proportionnelle à la hauteur de son texte, l'ancêtre 2,2 fois
// plus qu'un frère ou une sœur, pour que tout le monde se lise au même zoom.
// Carole et Olivier occupent le disque central, chacun sa moitié ; leurs frères et sœurs
// sont sur le premier anneau.
// Format des cases : [id, r0, r1, a0, ouverture, kind, branche, anneau, lignes, [fratrie, ancêtre, fratrie de l'enfant]]
//   kind : 0 ancêtre, 1 frère ou sœur, 2 renvoi (ancêtre déjà dessiné ailleurs)

import { years } from './model';
import { cleanLines, shortName } from './names';

const GAP = 0.12; // petit écart entre deux familles voisines (en largeur de case)

const S_MIN = 1.6; // échelle de texte visée pour calculer la place nécessaire
const ANC_W = 2.2; // poids de la case de l'ancêtre par rapport à un frère ou une sœur

export function buildWheel(P, base, { siblings = true, maxGen = Infinity, root = null } = {}) {
  const R = base.rings;
  // roue d'une seule personne : pas d'anneau vide si elle n'a ni frère ni sœur connus
  const first = siblings && (!root || ((P[root] && P[root].sib) || []).some((x) => P[x.id])) ? 0 : 1;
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
  const need = (b) => {
    const [r0, r1] = radius(b.gen);
    const rm = (r0 + r1) / 2;
    const own = b.items.reduce((a, it) => a + (weight(it) * S_MIN) / rm, 0) * (180 / Math.PI);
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
      let a = lo;
      for (const it of b.items) {
        const span = ((hi - lo) * weight(it)) / tot;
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
