// Géométrie de la roue, recalculée à partir des liens de parenté.
// Règle : chaque personne s'étend exactement sous ses deux parents (père à gauche, mère à
// droite sur l'anneau suivant) ; ses frères et sœurs sont à côté d'elle sur le même anneau,
// vers l'extérieur (à gauche pour un père, à droite pour une mère). Le placement est compact,
// anneau par anneau, sans chevauchement (même principe que l'arbre).
// Carole et Olivier occupent le disque central, chacun sa moitié ; leurs frères et sœurs
// sont sur le premier anneau.
// Format des cases : [id, r0, r1, a0, ouverture, kind, branche, anneau, lignes]
//   kind : 0 ancêtre, 1 frère ou sœur, 2 renvoi (ancêtre déjà dessiné ailleurs)

import { years } from './model';

const GAP = 0.12; // petit écart entre deux familles voisines (en largeur de case)

export function buildWheel(P, base, { siblings = true, maxGen = Infinity } = {}) {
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
    const lines = (ex && ex.lines) || [[P[id].n, 1], ...(years(P[id]) ? [[years(P[id]), 0]] : [])];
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
