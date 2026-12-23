// Géométrie de la roue complète (toutes les générations), celle de l'ouverture (Roman, 23 décembre 2026).
// Mêmes règles que la roue courte (lib/roundLayout.js) : sur un même cercle, tous les ancêtres ont la
// même taille de case, et les frères et sœurs aussi entre eux ; le texte a une taille fixe à l'écran.
//
// Angles. Tant que presque tout le monde est connu, chaque génération coupe le cercle en parts égales et
// les deux parents sont exactement au-dessus de leur enfant. Plus loin, les cases sont trop nombreuses
// pour cela : elles gardent la même taille et le même ordre, et se rangent au plus près de leur enfant
// (moindres carrés sous contrainte d'ordre). Un trait relie toujours l'enfant à ses deux parents.
//
// Rayons. Ils dépendent du zoom : à l'ouverture (« serré »), les générations proches ont la place de leurs
// noms et toutes les autres sont de fins cercles, pour que la roue tienne entière à l'écran ; en zoomant,
// les cercles lointains s'épaississent jusqu'à pouvoir se lire (« lisible »). zoneAt() donne les rayons
// d'un cercle, en pixels à l'écran, à l'échelle s (1 = ouverture).
import { years } from './model';
import { cleanLines, shortName, firstName } from './names';
import { ringFor, LH_SUB, LH_NAME } from './roundLayout';

const D = 180 / Math.PI;
const CENTER = 46;
const SIBW = 0.5; // largeur d'un frère ou d'une sœur, par rapport à un ancêtre
const THIN = 2.6; // épaisseur minimale d'un cercle lointain à l'ouverture

export function zoneAt(full, i, s) {
  const mix = (a, b) => {
    if (s <= 1) return a * s;
    if (s >= full.sm) return (b * s) / full.sm;
    return a + ((b - a) * (s - 1)) / (full.sm - 1);
  };
  if (i < 0) return [0, mix(full.c0, full.c1)];
  return [mix(full.z0[i][0], full.z1[i][0]), mix(full.z0[i][1], full.z1[i][1])];
}

// Place des blocs d'un cercle : au plus près de la position voulue, sans se chevaucher ni changer d'ordre.
// bs : [{ want, len }] (want = début voulu) ; renvoie les débuts, entre lo et hi.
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

export function buildComplete(P, base, { root = null, siblings = false, avail = 340, rond = 0 } = {}) {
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
  const linesOf = (id, kind) => {
    if (kind === 2) return [['↺ ' + firstName(P[id].n), 1]];
    const ex = extra.get(id);
    if (ex) return cleanLines(P, id, ex.lines);
    return [[shortName(P, id), 1], ...(years(P[id]) ? [[years(P[id]), 0]] : [])];
  };
  const centers = (root ? [root] : ['carole', 'olivier']).filter((x) => P[x]);
  const half = (Math.PI * 2) / centers.length;

  // ancêtres, génération par génération, dans l'ordre du cercle. Un ancêtre commun proche (jusqu'aux
  // arrière-grands-parents) est redessiné avec toute sa branche ; plus loin, un renvoi « ↺ » suffit.
  let nBlk = 0;
  const seen = new Set();
  const anc = new Set();
  const tops = centers.map((c) => ({ id: c, g: 0, blk: nBlk++, up: -1, role: null, sibs: [], ref: false, dup: false }));
  const sides = tops.map((t) => [[t]]);
  let deep = 0;
  for (const lv of sides) {
    for (let g = 1; g < 60; g++) {
      const row = [];
      for (const n of lv[g - 1]) {
        if (n.ref) continue;
        parentsOf(n.id).forEach((x, i) => {
          if (!x) return;
          const again = seen.has(x), ref = again && g > 4 && !n.dup;
          seen.add(x); anc.add(x);
          row.push({ id: x, g, blk: nBlk++, up: n.blk, child: n, role: i ? 'mere' : 'pere', sibs: [], ref, dup: n.dup || again });
        });
      }
      if (!row.length) break;
      lv.push(row);
      deep = Math.max(deep, g);
    }
  }
  if (siblings) for (const lv of sides) for (const row of lv) for (const n of row) if (!n.ref) n.sibs = ((P[n.id] && P[n.id].sib) || []).map((x) => x.id).filter((x) => P[x]).map((id) => ({ id, kind: anc.has(id) ? 2 : 1 }));

  // largeur (angle) d'un ancêtre à chaque génération : la même des deux côtés
  // Presque tout le monde connu : la part exacte de la génération, donc juste au-dessus de l'enfant.
  // Sinon la plus grande largeur qui fait tenir tout le cercle, sans dépasser celle du cercle d'avant.
  const W = [half];
  for (let g = 1; g <= deep; g++) {
    const load = Math.max(...sides.map((lv) => (lv[g] || []).reduce((a, n) => a + 1 + n.sibs.length * SIBW, 0)));
    const part = half / 2 ** g, plein = (half * 0.985) / load;
    W[g] = load <= 2 ** g && load > 0.7 * 2 ** g ? part : Math.min(W[g - 1], plein);
  }

  // angles : chaque couple au-dessus de l'enfant, puis rangement du cercle
  tops.forEach((t, i) => { t.mid = Math.PI / 2 + i * half + half / 2; });
  sides.forEach((lv, i) => {
    const lo = Math.PI / 2 + i * half, hi = lo + half;
    for (let g = 1; g < lv.length; g++) {
      const w = W[g];
      const bs = lv[g].map((n) => {
        const len = w * (1 + n.sibs.length * SIBW);
        const seul = n.child.solo === undefined ? (n.child.solo = lv[g].filter((x) => x.up === n.up).length === 1) : n.child.solo;
        // le père finit au milieu de l'enfant, la mère y commence ; un parent seul est centré
        const want = seul ? n.child.mid - w / 2 - (n.role === 'pere' ? len - w : 0) : n.role === 'pere' ? n.child.mid - len : n.child.mid;
        return { want, len };
      });
      const at = ranger(bs, lo, hi);
      lv[g].forEach((n, k) => {
        n.a = at[k];
        n.len = bs[k].len;
        n.mid = n.role === 'pere' ? n.a + n.len - w / 2 : n.a + w / 2;
      });
    }
  });

  // rayons, de l'intérieur vers l'extérieur
  const names = (g) => sides.flatMap((lv) => (lv[g] || []).filter((n) => !n.ref).map((n) => shortName(P, n.id)));
  const ring0 = siblings ? Math.max(0, ...tops.map((t) => t.sibs.length)) : 0;
  const zones = [...(ring0 ? [0] : []), ...Array.from({ length: deep }, (_, k) => k + 1)];
  const petit = avail < 230; // téléphone tenu droit : tout est un peu plus serré, pour lire les parents et les grands-parents
  const c0 = petit ? 44 : CENTER;
  const need = (g, r0, d, role = LH_SUB) => {
    if (!g) return ringFor(r0, half / ring0 / 2, tops.flatMap((t) => t.sibs.map((s) => firstName(P[s.id].n)))).r1 - r0;
    return ringFor(r0, W[g] / 2, names(g), role, d).r1 - r0;
  };
  // serré : autant de générations lisibles que possible, en gardant une épaisseur visible pour les autres
  const thin = petit ? 2.3 : Math.max(THIN, Math.min(8, avail * 0.0165));
  // les tout derniers cercles, presque vides, sont plus fins encore
  const plein = Math.max(...zones.map((g) => sides.reduce((a, lv) => a + (lv[g] || []).length, 0)));
  const poids = zones.map((g) => (g > 6 && sides.reduce((a, lv) => a + (lv[g] || []).length, 0) < plein * 0.06 ? 0.45 : 1));
  const reste = (k) => poids.slice(k + 1).reduce((a, b) => a + b, 0);
  const gap = petit ? 4 : siblings ? 9 : 6;
  // du plus complet au plus simple : photo et « père » ou « mère », sans photo, le nom seul
  const choix = (g) => (g && rond ? [[rond, LH_SUB], [0, LH_SUB], [0, 0]] : [[0, 0]]);
  const suite = (k, r, prend) => {
    // cercles lisibles à partir du k-ième, si le premier prend le choix donné et les autres le plus simple
    const out = [];
    for (let i = k; i < zones.length; i++) {
      const c = i === k && prend ? prend : [0, 0];
      const t = need(zones[i], r + gap, ...c);
      if (r + gap + t + 3 + reste(i) * thin > avail) break;
      out.push([r + gap, r + gap + t]);
      r += gap + t;
    }
    return out;
  };
  const lire = [];
  {
    const max = suite(0, c0).length;
    let r = c0;
    for (let k = 0; k < max; k++) {
      const c = choix(zones[k]).find((x) => suite(k, r, x).length >= max - k) || [0, 0];
      lire.push(suite(k, r, c)[0]);
      r = lire[k][1];
    }
  }
  const z0 = lire.slice();
  {
    let r = z0.length ? z0[z0.length - 1][1] : c0;
    const rest = zones.length - z0.length;
    if (rest) {
      const first = 3; // un peu d'air entre les noms et les fins cercles
      const un = (avail - r - first) / reste(z0.length - 1);
      r += first;
      for (let k = z0.length; k < zones.length; k++) { const step = un * poids[k]; z0.push([r + Math.min(1, step * 0.12), r + step]); r += step; }
    } else {
      // tout est lisible et il reste de la place : cercles un peu plus larges
      const plus = Math.min(26, (avail - r) / Math.max(1, zones.length));
      z0.forEach((z, k) => { z0[k] = [z[0] + plus * k, z[1] + plus * (k + 1)]; });
    }
  }
  // lisible : la place des noms, des dates et des photos, et de l'air pour les traits
  const c1 = Math.max(c0, 72);
  const z1 = [];
  {
    let r = c1;
    for (const g of zones) {
      const gap = g > 6 || siblings ? 26 : 12;
      const r0 = r + gap;
      const t = Math.max(g ? 78 : 40, Math.min(138, need(g, r0, g ? Math.max(rond, 30) : 0)));
      z1.push([r0, r0 + t]);
      r = r0 + t;
    }
  }
  const out0 = z0.length ? z0[z0.length - 1][1] : c0, out1 = z1.length ? z1[z1.length - 1][1] : c1;
  const sm = Math.max(1.01, out1 / out0);
  // zoom maximal : nom et dates lisibles dans la case la plus étroite
  let smax = sm * 1.5;
  zones.forEach((g, k) => { if (g) smax = Math.max(smax, (sm * (LH_NAME + LH_SUB + 4)) / (W[g] * z1[k][0])); });

  const w = [];
  const zi = new Map(zones.map((g, k) => [g, k]));
  const row = (id, g, a0, s, kind, n, isAnc) => {
    const k = zi.get(g);
    const br = (n.id && extra.get(n.id) && extra.get(n.id).br) || 'c';
    w.push([id, z0[k][0], z0[k][1], ((a0 * D) % 360 + 360) % 360, s * D, kind, br, g - 2, linesOf(id, kind), [n.blk, isAnc ? 1 : 0, n.up], { dir: null, role: isAnc ? n.role : null, mode: null, rond: isAnc && kind === 0 ? rond : 0, zi: k }]);
  };
  tops.forEach((t, i) => {
    if (!ring0) return;
    const lo = Math.PI / 2 + i * half, pass = 0.12, s = Math.min((half - pass - 0.04) / ring0, 1.3);
    const n = t.sibs.length, left = Math.floor(n / 2);
    t.sibs.forEach((it, j) => row(it.id, 0, j < left ? t.mid - pass / 2 - (left - j) * s : t.mid + pass / 2 + (j - left) * s, s, it.kind, t, false));
    void lo;
  });
  for (const lv of sides) for (let g = 1; g < lv.length; g++) {
    // un petit espace sépare les couples ; les deux parents d'un même enfant se touchent
    const e = Math.min(0.014, W[g] * 0.07);
    for (const n of lv[g]) {
      const pere = n.role === 'pere', sw = W[g] * SIBW, a = n.mid - W[g] / 2;
      row(n.id, g, pere && !n.sibs.length ? a + e : a, W[g] - (n.sibs.length ? 0 : e), n.ref ? 2 : 0, n, true);
      n.sibs.forEach((it, j) => row(it.id, g, pere ? a - (j + 1) * sw : a + W[g] + j * sw, sw - (j === n.sibs.length - 1 ? Math.min(e, sw * 0.2) : 0), it.kind, n, false));
    }
  }
  return { rings: [c0, ...z0.map((z) => z[1])], w, R: out0, root, round: true, complete: { c0, c1, z0, z1, sm, smax, lire: lire.length }, gens: deep + 1, tops: tops.map((t) => ({ id: t.id, blk: t.blk })) };
}
