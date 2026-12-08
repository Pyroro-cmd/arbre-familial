// Lignées paternelles : une personne appartient à la lignée de son père quand ils portent
// le même nom. Chaque lignée d'au moins MIN_GENS générations reçoit sa propre couleur ;
// deux lignées voisines dans la roue n'ont jamais la même.
import { splitName, norm } from './model';

export const MIN_GENS = 3;

// Couleurs franches mais claires : le texte foncé reste lisible sur chacune.
export const PALETTE = [
  '#F5C842', '#8AB6F5', '#F49AB4', '#86CFA0', '#C3A3F0', '#F7A86A', '#7FD3DA', '#DDE36E',
  '#F08F86', '#A3C2E8', '#E6B98A', '#B5DD8A', '#E8A6E0', '#9FA8E8', '#F3D68A', '#6FC3B0',
  '#F4B6A0', '#C8B5E0', '#A8D8C0', '#E9C46A',
];
// Couleurs gardées pour les grandes familles, pour qu'elles restent reconnaissables.
const FIXED = { vh: '#F5C842', lep: '#F49AB4', ce: '#8AB6F5', rab: '#86CFA0', pen: '#F7A86A', bou: '#C3A3F0', dag: '#7FD3DA' };

export const NEUTRAL = '#E6EAF0';

const surKey = (n) => norm(splitName(n).sur).replace(/\b(de|van|le|la|du|des|der|den|d|von)\b/g, '').replace(/\s+/g, '');

export function computeLineages(P, wheel) {
  const top = {}, depth = {};
  const fatherOf = (id) => {
    for (const x of P[id].par || []) if (P[x.id] && P[x.id].sx === 'M') return x.id;
    return null;
  };
  const same = (a, b) => {
    const A = P[a], B = P[b];
    if (A.line && A.line !== 'all' && A.line === B.line) return true;
    const ka = surKey(A.n);
    return ka && ka === surKey(B.n);
  };
  const walk = (id, seen = 0) => {
    if (top[id] !== undefined) return;
    const f = fatherOf(id);
    if (f && seen < 60 && same(id, f)) {
      walk(f, seen + 1);
      top[id] = top[f];
      depth[id] = depth[f] + 1;
    } else {
      top[id] = id;
      depth[id] = 0;
    }
  };
  Object.keys(P).forEach((id) => walk(id));
  const gens = {};
  for (const id in top) gens[top[id]] = Math.max(gens[top[id]] || 0, depth[id] + 1);

  // lignées retenues : assez longues et présentes dans la roue
  const inWheel = new Set(wheel.w.map((w) => w[0]));
  const keep = new Set();
  for (const id in top) if (gens[top[id]] >= MIN_GENS && inWheel.has(id)) keep.add(top[id]);

  // voisinage dans la roue complète (cases côte à côte ou l'une au-dessus de l'autre)
  const nb = new Map([...keep].map((k) => [k, new Set()]));
  const link = (a, b) => { if (a && b && a !== b && nb.has(a) && nb.has(b)) { nb.get(a).add(b); nb.get(b).add(a); } };
  const byRing = new Map();
  for (const w of wheel.w) {
    if (w[5] === 2) continue;
    const L = keep.has(top[w[0]]) ? top[w[0]] : null;
    const r = w[1];
    if (!byRing.has(r)) byRing.set(r, []);
    byRing.get(r).push({ L, a0: w[3], a1: w[3] + w[4], r0: w[1], r1: w[2] });
  }
  const rings = [...byRing.keys()].sort((a, b) => a - b);
  rings.forEach((r) => byRing.get(r).sort((a, b) => a.a0 - b.a0));
  rings.forEach((r, i) => {
    const row = byRing.get(r);
    row.forEach((c, j) => link(c.L, row[(j + 1) % row.length].L));
    const next = byRing.get(rings[i + 1]);
    if (!next) return;
    let k = 0;
    for (const c of row) {
      while (k < next.length && next[k].a1 <= c.a0) k++;
      for (let m = k; m < next.length && next[m].a0 < c.a1; m++) link(c.L, next[m].L);
    }
  });

  // attribution : les plus longues d'abord, couleur la moins utilisée parmi celles libres
  const color = {}, used = new Map(PALETTE.map((c) => [c, 0]));
  const order = [...keep].sort((a, b) => gens[b] - gens[a]);
  for (const L of order) {
    const f = FIXED[P[L].line];
    if (f && ![...nb.get(L)].some((n) => color[n] === f)) { color[L] = f; used.set(f, used.get(f) + 1); }
  }
  for (const L of order) {
    if (color[L]) continue;
    const taken = new Set([...nb.get(L)].map((n) => color[n]).filter(Boolean));
    // éviter aussi les voisins des voisins quand c'est possible
    const near = new Set();
    nb.get(L).forEach((n) => nb.get(n).forEach((m) => color[m] && near.add(color[m])));
    const score = (c) => (taken.has(c) ? 1000 : 0) + (near.has(c) ? 10 : 0) + used.get(c);
    const c = PALETTE.reduce((best, c) => (score(c) < score(best) ? c : best), PALETTE[0]);
    color[L] = c;
    used.set(c, used.get(c) + 1);
  }

  const info = {};
  for (const L of keep) {
    const nm = splitName(P[L].n);
    info[L] = { id: L, nom: nm.sur || P[L].n, gens: gens[L], c: color[L] };
  }
  const list = order.map((L) => info[L]);
  return {
    of: (id) => (top[id] && info[top[id]]) || null,
    list,
  };
}
