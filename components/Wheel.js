'use client';
import { renderFrame } from '@/lib/canvasFrame';
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, deep, THREAD, BRANCHES } from '@/lib/colors';
import { shortName, firstName } from '@/lib/names';
import { NAME, SUB, LH_NAME, LH_SUB, EDGE, nameCuts, caser } from '@/lib/roundLayout';
import { zoneAt } from '@/lib/fullLayout';
import { portraitDe } from '@/lib/photos';
import { years, relation } from '@/lib/model';

const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

function remap(a, s, side) {
  // a : angle de départ (degrés), s : ouverture. Une seule moitié = redéployée sur 360°.
  if (side === 'c') return [(a - 90) * 2 + 90, s * 2];
  if (side === 'o') {
    let x = a < 90 ? a + 360 : a;
    return [(x - 270) * 2 + 270, s * 2];
  }
  return [a, s];
}

// Taille du texte : la même partout et à tous les zooms, en pixels à l'écran (décision du 23 décembre
// 2026, Roman) : NAME pour les noms, SUB pour le reste (lib/roundLayout.js). Une case trop petite pour
// son nom garde seulement sa couleur ; le nom vient au survol, au toucher ou en zoomant.
const PAD = 2; // marge entre le texte et le bord de la case
const DBL = 350; // deux touchers en moins de 350 ms : ouvrir la roue de la personne
// Parenté : bleu = père, rose = mère, partout (bord des cases, traits, textes).
export const PERE = '#2F6DB5', MERE = '#C2417C';
const ROLE = { pere: { c: PERE, ink: '#123A6B', mot: 'père' }, mere: { c: MERE, ink: '#7D1D4B', mot: 'mère' } };
const NOIR = '#4A5670'; // traits entre frères et sœurs, et de l'enfant vers ses parents

const Wheel = forwardRef(function Wheel({ model, data, side: sideAsked, colorMode, selected, onSelect, onOpenWheel, fontFamily, onHover, inset, finesse = 0 }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 0.03, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, pulse: null, anim: null });
  const [hover, setHover] = useState(null);

  const P = model.P;
  const root = data.root || null; // roue d'une seule personne (sinon Carole et Olivier)
  const side = root ? 'both' : sideAsked;
  const short = !!data.round; // roue en pixels : cases égales, entière à l'écran à l'ouverture
  const full = data.complete || null; // toutes les générations : les rayons dépendent du zoom (lib/fullLayout.js)

  // Cases à dessiner (avec angles remappés selon le côté)
  const items = useMemo(() => {
    const out = [];
    for (const row of data.w) {
      const [id, r0, r1, a0, s, kind, br, ring, lines, grp, more] = row;
      const mid = (a0 + s / 2) % 360;
      const isC = mid >= 90 && mid < 270;
      if (side === 'c' && !isC) continue;
      if (side === 'o' && isC) continue;
      const [b0, bs] = remap(a0, s, side);
      const p = id ? P[id] : null;
      const w = { id, r0, r1, a0: b0, s: bs, kind, br, ring, lines, p, blk: grp ? grp[0] : -1, anc: grp ? !!grp[1] : kind !== 1, up: grp ? grp[2] : -1 };
      w.role = more ? more.role : w.anc && kind !== 1 && p ? (p.sx === 'F' ? 'mere' : 'pere') : null;
      w.dir = more ? more.dir : null;
      w.mode = more ? more.mode : null;
      w.rond = more ? more.rond : 0;
      w.zi = more && more.zi != null ? more.zi : -1;
      w.photo = w.rond ? portraitDe(p) : null;
      w.lin = model.lineage && id ? model.lineage.of(id) : null;
      w.col = kind === 3 ? { fill: '#DFE5EC', stroke: '#FFFFFF', ink: '#5B677C', base: '#C5CCD6' } : wedgeColor(colorMode, w, p, w.lin);
      w.mid = (b0 + bs / 2) * RAD;
      w.rm = (r0 + r1) / 2;
      out.push(w);
    }
    return out;
  }, [data, side, colorMode, P, model.noticesBy, model.lineage]);

  // rayons d'une case à l'écran, à l'échelle s, et rayon du centre
  const bords = (w, s) => (full ? zoneAt(full, w.zi, s) : [w.r0 * s, w.r1 * s]);
  const centre = (s) => (full ? zoneAt(full, -1, s)[1] : data.rings[0] * s);
  // roue complète : les rayons des cases, en unités du dessin, sont ceux du zoom courant
  const geoS = useRef({});
  const poser = (s) => {
    if (!full || (geoS.current.items === items && geoS.current.s === s)) return;
    const Z = full.z0.map((_, i) => zoneAt(full, i, s));
    for (const w of items) { const [a, b] = Z[w.zi]; w.r0 = a / s; w.r1 = b / s; w.rm = (w.r0 + w.r1) / 2; }
    geoS.current = { items, s };
  };
  const lastRing = useMemo(() => Math.max(...items.map((w) => w.ring)), [items]);
  // au bord de la roue courte, ancêtres dont on connaît les parents (la branche continue)
  const goesOn = (w) => short && !full && w.kind === 0 && w.ring === lastRing && ((w.p && w.p.par) || []).some((x) => P[x.id]);

  // Familles : pour chaque enfant, sa case (et celles de ses frères et sœurs) et celles de ses deux
  // parents. Elles servent aux traits de parenté, aux textes « mère de Gérard » et au fil.
  const tree = useMemo(() => {
    const own = new Map(); // fratrie -> case de l'ancêtre
    const sibs = new Map(); // fratrie -> cases des frères et sœurs
    const fams = new Map(); // fratrie de l'enfant -> { pere, mere }
    for (const w of items) {
      if (w.blk < 0) continue;
      if (w.anc) own.set(w.blk, w);
      else { if (!sibs.has(w.blk)) sibs.set(w.blk, []); sibs.get(w.blk).push(w); }
      if (w.anc && w.role && w.up >= 0) {
        if (!fams.has(w.up)) fams.set(w.up, { blk: w.up });
        fams.get(w.up)[w.role] = w;
      }
    }
    const roots = root ? [root] : ['carole', 'olivier'];
    for (const w of items) {
      if (!w.role || !w.id) continue;
      const c = own.get(w.up);
      w.child = c ? c.id : roots.find((x) => P[x] && P[x].par.some((y) => y.id === w.id)) || null;
    }
    for (const f of fams.values()) { f.child = own.get(f.blk) || null; f.sibs = sibs.get(f.blk) || []; }
    return { own, fams };
  }, [items, P, root]);

  // Le fil d'une case : de la personne jusqu'au centre, et tous ses ancêtres jusqu'au bord.
  const filOf = (w) => {
    if (!w) return null;
    const rows = new Set([w]), fams = new Set();
    let c = tree.own.get(w.blk);
    if (c) rows.add(c);
    for (let n = 0, up = w.up; up >= 0 && n < 60; n++) {
      fams.add(up);
      c = tree.own.get(up);
      if (!c) break;
      rows.add(c);
      up = c.up;
    }
    const climb = (blk, n) => {
      const f = tree.fams.get(blk);
      if (!f || n > 60) return;
      fams.add(blk);
      for (const x of [f.pere, f.mere]) if (x) { rows.add(x); climb(x.blk, n + 1); }
    };
    climb(w.blk, 0);
    return { rows, fams };
  };

  // rayon de cadrage : celui qui contient 97 % des cases (les rayons isolés débordent)
  const maxR = useMemo(() => {
    const r = data.w.map((w) => w[2]).sort((a, b) => a - b);
    return r[Math.floor(r.length * 0.97)] || data.rings[data.rings.length - 1];
  }, [data]);

  // largeur d'un texte de taille 1
  const measure = useRef(null);
  const widthOf = useMemo(() => {
    const cache = new Map();
    return (t, bold) => {
      if (typeof document === 'undefined') return t.length * 0.55;
      if (!measure.current) measure.current = document.createElement('canvas').getContext('2d');
      const k = (bold ? 'b' : 'r') + t;
      let v = cache.get(k);
      if (v === undefined) {
        measure.current.font = `${bold ? 600 : 400} 100px ${fontFamily}`;
        v = measure.current.measureText(t).width / 100;
        cache.set(k, v);
      }
      return v;
    };
  }, [fontFamily]);

  // Versions possibles du texte de chaque case, de la plus complète (rang 0) à la plus courte, avec
  // leur largeur et leur hauteur en pixels. Un ancêtre dit toujours de qui il est le père ou la mère
  // dès qu'il y a la place : « Bernadette van Hille / mère de Carole / née 1930 ».
  const labels = useMemo(() => {
    const res = new Map();
    for (const w of items) {
      let lines = (w.lines || []).filter((l) => l && l[0]);
      if (w.kind === 3) {
        res.set(w, [{ ls: lines, bw: widthOf(lines[0][0], false) * SUB, bh: LH_SUB, rank: 0 }]);
        continue;
      }
      if (!lines.length) lines = [[w.p ? w.p.n : w.id, 1]];
      // si la première ligne n'est pas le nom (cas rare), on le remet en tête
      if (!lines[0][1] && w.p) lines = [[(w.kind === 2 ? '↺ ' : '') + w.p.n, 1], ...lines];
      const names = nameCuts(lines[0][0], (t) => widthOf(t, true));
      const [dates, ...more] = lines.slice(1).map((l) => l[0]);
      const R = w.role && ROLE[w.role];
      const fin = w.role && w.kind === 0 && !((w.p && w.p.par) || []).some((x) => P[x.id]) ? ['parents inconnus'] : [];
      const role = R && [w.child ? `${R.mot} ${/^[AEÉÈIOUY]/.test(firstName(P[w.child].n)) ? "d'" : 'de '}${firstName(P[w.child].n)}` : R.mot, 0, R.ink];
      const mot = R && [R.mot, 0, R.ink];
      const subs = R
        ? [[role, dates, ...more, ...fin], [role, dates], [mot, dates], [role], [mot], []]
        : [[dates, ...more], [dates], null, null, null, []];
      const vs = [];
      subs.forEach((sub, rank) => sub && names.forEach((nm) => {
        const ls = [...nm.map((t) => [t, 1]), ...sub.filter(Boolean).map((t) => (Array.isArray(t) ? t : [t, 0]))];
        const bw = Math.max(...ls.map(([t, b]) => widthOf(t, !!b) * (b ? NAME : SUB)));
        vs.push({ ls, bw, bh: nm.length * LH_NAME + (ls.length - nm.length) * LH_SUB, rank });
      }));
      // frère, sœur ou renvoi : le prénom seul si le nom entier ne tient pas
      // roue complète : prénom simple et nom, puis prénom seul, plutôt qu'une case vide
      if (full && w.p && w.kind === 0 && w.anc) {
        const f = firstName(w.p.n), nom = shortName(P, w.id).slice(f.length).trim();
        for (const [t, rank] of [[`${f.split('-')[0]} ${nom}`, 6], [f, 7], [f.split('-')[0], 7]]) {
          if (t !== lines[0][0]) nameCuts(t, (x) => widthOf(x, true)).forEach((nm) => vs.push({ ls: nm.map((x) => [x, 1]), bw: Math.max(...nm.map((x) => widthOf(x, true))) * NAME, bh: nm.length * LH_NAME, rank }));
        }
      }
      const alone = w.p && !(w.kind === 0 && w.anc) ? (w.kind === 2 ? '↺ ' : '') + firstName(w.p.n) : null;
      if (alone && alone !== lines[0][0]) nameCuts(alone, (t) => widthOf(t, true)).forEach((nm) => vs.push({ ls: nm.map((t) => [t, 1]), bw: Math.max(...nm.map((t) => widthOf(t, true))) * NAME, bh: nm.length * LH_NAME, rank: 6 }));
      res.set(w, vs);
    }
    return res;
  }, [items, widthOf, P, tree]);

  // Place du texte dans une case à l'échelle s : droit en travers de la case ('arc') ou le long du
  // rayon ('ray'), d'abord dans le sens choisi pour tout le cercle. Renvoie la version la plus
  // complète qui tient (à partir du rang demandé), ou null.
  const place = (w, s, from = 0) => {
    const [q0, q1] = bords(w, s);
    const r0 = q0 + (w.role ? EDGE : PAD), r1 = q1 - PAD;
    const half = Math.min((w.s * RAD) / 2, Math.PI * 0.46);
    const tan = Math.tan(half);
    if (r1 - r0 < LH_NAME || q1 * w.s * RAD < LH_NAME) return null;
    const mid = (r0 + r1) / 2;
    const arc = (v) => {
      // les coins du haut restent sous le bord, ceux du bas entre les deux côtés
      const top = Math.sqrt(Math.max(0, r1 * r1 - (v.bw * v.bw) / 4)) - v.bh / 2;
      const low = Math.max(r0 + v.bh / 2, (v.bw / 2 + PAD) / tan + v.bh / 2);
      return low <= top + 0.5 ? { v, arc: true, rc: Math.max(low, Math.min(top, mid)) } : null;
    };
    const ray = (v) => {
      // le bout du côté du centre est le plus étroit
      const far = r1 - v.bw / 2;
      const near = Math.max(r0 + v.bw / 2, (v.bh / 2 + 0.5) / tan + v.bw / 2);
      return near <= far + 0.5 ? { v, arc: false, rc: Math.max(near, Math.min(far, mid)) } : null;
    };
    if (full) {
      // le même modèle pour tout le cercle (sens du texte, photo, contenu) ; à défaut, le nom sans photo
      const m = modele(w.zi, w.anc, s);
      if (!m) return null;
      for (const d of m.d ? [m.d, 0] : [0]) {
        for (const v of labels.get(w)) {
          if (v.rank < m.rank || (m.rank === 2 && v.rank === 3)) continue; // le même contenu que ses voisins
          const c = caser(m.mode, r0, half, v.bw, v.bh, d);
          if (c.r1 > r1 + 0.5) continue;
          const plus = (r1 - c.r1) / 2;
          return { v, arc: m.mode !== 'bout', mode: m.mode, rc: c.rt + plus, rd: d ? c.rd + (m.mode === 'dessous' ? plus * 0.7 : plus) : 0, d };
        }
      }
      return null;
    }
    const vs = labels.get(w).filter((v) => v.rank >= from);
    if (w.mode && s >= 0.99) {
      // roue courte : texte et rond de profil, à la même place sur tout le cercle
      for (const d of w.rond ? [w.rond, 0] : [0]) {
        for (const v of vs) {
          const c = caser(w.mode, r0, half, v.bw, v.bh, d);
          if (c.r1 > r1 + 0.5) continue;
          // la place qui reste est partagée de chaque côté
          const plus = (r1 - c.r1) / 2;
          return { v, arc: w.mode !== 'bout', mode: w.mode, rc: c.rt + plus, rd: d ? c.rd + (w.mode === 'dessous' ? plus * 0.7 : plus) : 0, d };
        }
      }
    }
    if (w.dir) {
      const [a, b] = w.dir === 'arc' ? [arc, ray] : [ray, arc];
      for (const v of vs) { const l = a(v); if (l) return l; }
      for (const v of vs) { const l = b(v); if (l) return l; }
      return null;
    }
    for (const v of vs) { const l = arc(v) || ray(v); if (l) return l; }
    return null;
  };
  // Roue complète : le meilleur modèle d'un cercle à l'échelle s, celui qui écrit au moins le nom dans
  // presque toutes ses cases, puis avec une photo, puis avec le plus de texte. null = cercle trop fin.
  const zones = useMemo(() => {
    const m = new Map();
    for (const w of items) { const k = w.zi + (w.anc ? 'a' : 's'); if (!m.has(k)) m.set(k, []); m.get(k).push(w); }
    // un échantillon suffit pour décider
    for (const [k, l] of m) if (l.length > 32) m.set(k, l.filter((_, i) => i % Math.ceil(l.length / 32) === 0));
    return m;
  }, [items]);
  const modeles = useRef({});
  const modele = (zi, anc, s) => {
    // calculé par paliers de zoom de 4 % (le palier au-dessous : ce qui y tient tient aussi ici)
    const cran = Math.floor(Math.log(s) / 0.04 + 1e-6);
    s = Math.exp(cran * 0.04);
    let c = modeles.current;
    if (c.labels !== labels) c = modeles.current = { labels, m: new Map() };
    const k = cran + '|' + zi + (anc ? 'a' : 's');
    if (c.m.has(k)) return c.m.get(k);
    const l = zones.get(zi + (anc ? 'a' : 's')) || [];
    let best = null;
    if (l.length) {
      const [q0, q1] = bords(l[0], s);
      const r0 = q0 + (anc && zi >= 0 ? EDGE : PAD), r1 = q1 - PAD;
      const ph = anc && l.some((w) => w.rond) ? [46, 40, 34, 30, 26, 22].filter((d) => d <= r1 - r0) : [];
      if (r1 - r0 >= LH_NAME && q1 * l[0].s * RAD >= LH_NAME) {
        for (const mode of ['cote', 'dessous', 'bout']) for (const d of [...ph, 0]) {
          if (mode === 'dessous' && !d) continue;
          const rk = l.map((w) => {
            const half = Math.min((w.s * RAD) / 2, Math.PI * 0.46);
            const v = labels.get(w).find((x) => caser(mode, r0, half, x.bw, x.bh, d).r1 <= r1 + 0.5);
            return v ? v.rank : 9;
          }).sort((a, b) => a - b);
          const r = rk[Math.min(rk.length - 1, Math.floor(rk.length * 0.85))];
          if (r > 6) continue;
          const note = (d ? 9 + d / 12 : 0) + (6 - r) * 3 + (mode === 'bout' ? 0 : 1.5);
          if (!best || note > best.note) best = { mode, d, rank: Math.min(r, 5), note };
        }
      }
    }
    c.m.set(k, best);
    return best;
  };
  // Même contenu sur tout un cercle de la roue courte : si presque toutes les cases ne peuvent pas
  // porter les dates, aucune ne les porte.
  const rankCache = useRef({});
  const ranks = (s) => {
    if (!short || full) return null;
    const c = rankCache.current;
    if (c.labels === labels && c.s === s) return c.map;
    const by = new Map();
    for (const w of items) {
      if (w.kind === 3) continue;
      const k = w.ring + (w.anc ? 'a' : 's');
      const l = place(w, s);
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(l ? l.v.rank : 6);
    }
    const map = new Map([...by].map(([k, v]) => [k, Math.min(5, v.sort((a, b) => a - b)[Math.ceil(v.length * 0.85) - 1])]));
    rankCache.current = { labels, s, map };
    return map;
  };
  const labelOf = (w, s) => { const m = ranks(s); return place(w, s, (m && m.get(w.ring + (w.anc ? 'a' : 's'))) || 0); };

  // photos déjà chargées ; quand une photo arrive, la roue se redessine
  const imgs = useRef(new Map());
  const image = (url) => {
    let im = imgs.current.get(url);
    if (!im) {
      im = new Image();
      // pour imprimer, l'image doit pouvoir être relue ; l'adresse change pour ne pas reprendre la copie du navigateur
      if (finesse) im.crossOrigin = 'anonymous';
      im.onload = () => { st.current.dirty = true; st.current.content = true; };
      im.onerror = () => { im.ko = true; };
      im.src = finesse ? url + (url.includes('?') ? '&' : '?') + 'impression' : url;
      imgs.current.set(url, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  };

  // index par anneau pour la recherche de case sous le pointeur
  const byId = useMemo(() => {
    const m = new Map();
    for (const w of items) {
      if (!w.id) continue;
      if (!m.has(w.id) || (m.get(w.id).kind === 2 && w.kind !== 2)) m.set(w.id, w);
    }
    return m;
  }, [items]);

  // ---- rendu ----
  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const S = st.current;
    const { s, tx, ty, w: W, h: H, dpr } = S;
    poser(s);
    const centerR = centre(s) / s;
    const cx = W / 2 + tx, cy = H / 2 + ty;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * cx, dpr * cy);
    const px = 1 / s; // un pixel écran en unités du dessin
    // vue écran en coordonnées du dessin
    const vx0 = -cx / s, vy0 = -cy / s, vx1 = (W - cx) / s, vy1 = (H - cy) / s;
    const visible = (w) => {
      const x = Math.cos(w.mid) * w.rm, y = Math.sin(w.mid) * w.rm;
      const pad = Math.max(w.r1 - w.r0, w.rm * w.s * RAD);
      return x + pad > vx0 && x - pad < vx1 && y + pad > vy0 && y - pad < vy1;
    };
    // personne choisie : son fil reste en couleur, le reste s'efface
    const sel = selected && (S.selW && S.selW.id === selected && S.selItems === items ? S.selW : byId.get(selected));
    const fil = sel ? filOf(sel) : null;
    const hot = !fil && hover && hover.w && hover.w.id ? filOf(hover.w) : null; // survol : ses liens ressortent
    const FADE = 0.36;
    // cases
    for (const w of items) {
      if (!visible(w)) continue;
      const a0 = w.a0 * RAD, a1 = (w.a0 + w.s) * RAD;
      ctx.globalAlpha = fil && !fil.rows.has(w) ? FADE : 1;
      ctx.beginPath();
      ctx.arc(0, 0, w.r1, a0, a1);
      ctx.arc(0, 0, w.r0, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = full && w.kind === 2 && (w.r1 - w.r0) * s < 13 ? '#D3DAE4' : w.col.fill;
      ctx.fill();
      const epais = (w.r1 - w.r0) * s, large = w.rm * s * (a1 - a0); // taille de la case à l'écran
      if (w.kind === 2 && (!full || (epais > 12 && large > 8))) {
        ctx.setLineDash([5 * px, 4 * px]);
        ctx.strokeStyle = w.col.stroke;
        ctx.lineWidth = 1.4 * px;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = full ? Math.min(1.2, 0.16 * large, 0.16 * epais) * px : Math.min(1.2 * px, 12);
        ctx.stroke();
      }
      if (w.role && large > 7 && (!full || epais > 15)) {
        // bord du côté du centre : bleu pour un père, rose pour une mère
        const m = Math.min(0.1 * (a1 - a0), px / w.r0);
        ctx.beginPath();
        const e = Math.min((fil || hot) && (fil || hot).rows.has(w) ? 5 : 3, (w.r1 - w.r0) * s * 0.3); // plus épais sur le fil
        ctx.arc(0, 0, w.r0 + (e / 2) * px, a0 + m, a1 - m);
        ctx.strokeStyle = w.id ? ROLE[w.role].c : '#B4BFCD';
        ctx.lineWidth = e * px;
        ctx.stroke();
      }
      if (goesOn(w)) {
        // trait foncé au bord : cet ancêtre a des parents connus, sa roue continue
        const m = Math.min(0.12 * (a1 - a0), (6 * px) / w.r1);
        ctx.beginPath();
        ctx.arc(0, 0, w.r1 - 1.5 * px, a0 + m, a1 - m);
        ctx.strokeStyle = deep(w.col.base || '#8D99AB');
        ctx.lineWidth = 3 * px;
        ctx.stroke();
      }
    }
    // Roue complète : un trait courbe de l'enfant à ses parents, qui peuvent être décalés sur leur cercle ;
    // les frères et sœurs sont reliés entre eux par un arc au bord de leurs cases.
    const lien = (f, on) => {
      const { pere, mere, child, sibs } = f;
      const some = pere || mere;
      const rOut = some.r0, rIn = child ? child.r1 : sibs.length ? sibs[0].r1 : centerR;
      if ((rOut - rIn) * s < 4 || (!on && (some.r1 - some.r0) * s < 14)) return; // cercle encore trop fin
      const near = (a, b) => a + Math.round((b - a) / TAU) * TAU;
      const am = child ? child.mid : near((pere || mere).mid, 0);
      const pp = pere && near(pere.mid, am) + (pere.s * RAD) / 2, mm = mere && near(mere.mid, am) - (mere.s * RAD) / 2;
      const m = pere && mere ? (pp + mm) / 2 : some.mid + Math.round((am - some.mid) / TAU) * TAU;
      const a = child ? child.mid : m;
      const y = (rIn + rOut) / 2;
      const pt = (t, r) => [Math.cos(t) * r, Math.sin(t) * r];
      ctx.beginPath();
      ctx.moveTo(...pt(a, rIn));
      // courbe en S qui reste dans l'espace entre les deux cercles, même quand le décalage est grand
      const ecart = Math.abs(a - m) * y * s;
      const n = ecart < 2 ? 1 : Math.min(40, 8 + Math.round(ecart / 12));
      for (let i = 1; i <= n; i++) { const k = i / n; ctx.lineTo(...pt(a + (m - a) * k * k * (3 - 2 * k), rIn + (rOut - rIn) * k)); }
      ctx.strokeStyle = NOIR;
      const large = some.rm * s * some.s * RAD; // largeur de la case du parent : trait fin quand tout est serré
      ctx.lineWidth = (on ? Math.max(1.4, Math.min(3.5, large * 0.12)) : large < 20 ? 1 : 1.6) * px;
      ctx.stroke();
      if (sibs.length) {
        const all = [a, ...sibs.map((b) => near(b.mid, a))];
        ctx.beginPath();
        ctx.arc(0, 0, rIn + 2 * px, Math.min(...all), Math.max(...all));
        ctx.stroke();
      }
      if (some.rm * s * some.s * RAD > 14) {
        ctx.beginPath();
        ctx.arc(...pt(m, rOut), (on && large > 24 ? 4.5 : 3) * px, 0, TAU);
        ctx.fillStyle = NOIR;
        ctx.fill();
      }
    };
    // Traits de parenté : de chaque enfant (et de sa fratrie) vers le point où se touchent les bords
    // colorés de ses deux parents (bleu d'un côté, rose de l'autre).
    const line = (f, on) => {
      const { pere, mere, child, sibs } = f;
      const some = pere || mere;
      if (!visible(some) && !(pere && mere && visible(mere)) && !(child && visible(child))) return;
      if (some.rm * s * some.s * RAD < (full ? 11 : 7) && !on) return; // trop serré pour un trait
      if (full) { lien(f, on); return; }
      const rOut = some.r0;
      const rIn = child ? child.r1 : sibs.length ? sibs[0].r1 : centerR;
      const y = (rIn + rOut) / 2;
      const near = (a, b) => a + Math.round((b - a) / TAU) * TAU; // même tour que b
      const af = pere && pere.mid;
      const am = mere && (pere ? near(mere.mid, af + 0.01) : mere.mid);
      const amUp = pere && mere && am < af ? am + TAU : am;
      const m = pere && mere ? (af + (pere.s * RAD) / 2 + amUp - (mere.s * RAD) / 2) / 2 : pere ? af : am;
      ctx.lineCap = 'round';
      const seg = (a, r0, r1) => { ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); };
      const arcTo = (a, b) => { ctx.moveTo(Math.cos(Math.min(a, b)) * y, Math.sin(Math.min(a, b)) * y); ctx.arc(0, 0, y, Math.min(a, b), Math.max(a, b)); };
      // enfant et fratrie
      ctx.beginPath();
      const ends = [m];
      if (child) { const a = near(child.mid, m); ends.push(a); seg(a, rIn, y); } else seg(m, centerR, y);
      if (rOut > rIn + px) for (const b of sibs) { const a = near(b.mid, m); ends.push(a); seg(a, rIn, y); }
      const lo = Math.min(...ends), hi = Math.max(...ends);
      if (hi - lo > 1e-4) arcTo(lo, hi);
      if (rOut > y) seg(m, y, rOut);
      ctx.strokeStyle = NOIR;
      ctx.lineWidth = (on ? 3.5 : 1.8) * px;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(Math.cos(m) * rOut, Math.sin(m) * rOut, (on ? 4.5 : 3.2) * px, 0, TAU);
      ctx.fillStyle = NOIR;
      ctx.fill();
      ctx.lineCap = 'butt';
    };
    for (const f of tree.fams.values()) {
      const on = fil ? fil.fams.has(f.blk) : hot ? hot.fams.has(f.blk) : false;
      ctx.globalAlpha = fil && !on ? FADE : 1;
      line(f, on);
    }
    ctx.globalAlpha = 1;
    // rond de profil : le portrait s'il existe, sinon une silhouette
    // (toujours droit, même quand le texte de la case est penché : un visage se lit debout)
    const disque = (x, y, rad, photo, ink) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,0.62)';
      ctx.fill();
      const im = photo && image(photo.src);
      ctx.save();
      ctx.clip();
      if (im) {
        // cadré sur le visage ; sinon un peu au-dessus du milieu, où il est d'habitude
        const v = photo.v;
        const k = v ? rad / (v.r * im.naturalWidth) : Math.max((2 * rad) / im.naturalWidth, (2 * rad) / im.naturalHeight);
        const iw = im.naturalWidth * k, ih = im.naturalHeight * k;
        ctx.drawImage(im, v ? -v.x * iw : -iw / 2, v ? -v.y * ih : -rad - (ih - 2 * rad) * 0.2, iw, ih);
      } else {
        ctx.fillStyle = ink;
        ctx.globalAlpha *= 0.3;
        ctx.beginPath();
        ctx.arc(0, -rad * 0.2, rad * 0.36, 0, TAU);
        ctx.fill();
        ctx.beginPath();
        ctx.ellipse(0, rad * 0.88, rad * 0.66, rad * 0.62, 0, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
      if (im) {
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, TAU);
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2 * px;
        ctx.stroke();
      }
      ctx.restore();
    };
    const face = (w, lay) => {
      const rot = lay.arc ? (Math.sin(w.mid) > 0.0001 ? w.mid - Math.PI / 2 : w.mid + Math.PI / 2) : Math.cos(w.mid) < -0.0001 ? w.mid + Math.PI : w.mid;
      let x = Math.cos(w.mid) * lay.rd * px, y = Math.sin(w.mid) * lay.rd * px;
      if (lay.mode === 'cote') { const o = (-(lay.v.bw + 4) / 2) * px; x += Math.cos(rot) * o; y += Math.sin(rot) * o; }
      disque(x, y, (lay.d / 2) * px, w.photo, w.col.ink);
    };

    // centre
    const drawHalf = (from, to, fill) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, centerR, from, to);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    if (root) drawHalf(0, TAU, wedgeColor(colorMode, { kind: 0, ring: 0, br: model.branchOf[root] }, P[root], model.lineage.of(root)).fill);
    else if (side === 'both') {
      drawHalf(Math.PI / 2, Math.PI * 1.5, BRANCHES.c.c);
      drawHalf(-Math.PI / 2, Math.PI / 2, BRANCHES.o.c);
    } else drawHalf(0, TAU, side === 'c' ? BRANCHES.c.c : BRANCHES.o.c);
    ctx.fillStyle = '#141B2B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const write = (lines, x, y0, ink) => {
      // lignes centrées sur (x, y0), à taille fixe à l'écran
      ctx.fillStyle = ink;
      let y = y0 - (lines.reduce((h, [, b]) => h + (b ? LH_NAME : LH_SUB), 0) * px) / 2;
      for (const [t, b, c] of lines) {
        const h = (b ? LH_NAME : LH_SUB) * px;
        ctx.fillStyle = c || ink;
        ctx.font = `${b ? 600 : 400} ${(b ? NAME : SUB) * px}px ${fontFamily}`;
        ctx.fillText(t, x, y + h / 2);
        y += h;
      }
    };
    const room = centerR * s * (side === 'both' && !root ? 0.92 : 1.7); // largeur disponible au centre, en pixels
    const nameAt = (words, x) => {
      const fit = (ls) => ls.every(([t, b]) => widthOf(t, !!b) * (b ? NAME : SUB) <= room) && ls.length * LH_NAME < centerR * s * 1.7;
      const v = [words, words.slice(0, 2), words.slice(0, 1)].find(fit);
      if (v) write(v, x, 0, '#141B2B');
    };
    if (root) {
      const [f, ...r] = shortName(P, root).split(' ');
      // le nom coupé pour tenir dans le rond ; au pire, le début du prénom seulement
      const tient = (ls) => ls.length <= 2 && ls.every((t) => widthOf(t, true) * NAME <= room);
      const cut = nameCuts(shortName(P, root), (t) => widthOf(t, true)).filter((ls) => ls.length > 1 || !r.length).find(tient) || [[f.split('-')[0], r.join(' ')], [f], [f.split('-')[0]]].find((ls) => ls.every(Boolean) && tient(ls)) || [f.split('-')[0]];
      const mots = cut.map((t) => [t, 1]);
      const ph = short && portraitDe(P[root]);
      if (ph && centerR * s > 44) {
        // au centre : le portrait au-dessus du nom
        disque(0, -centerR * 0.4, centerR * 0.4, ph, '#141B2B');
        write(mots, 0, (centerR * s * 0.02 + 4 + (mots.length * LH_NAME) / 2) * px, '#141B2B');
      } else nameAt([...mots, ...(years(P[root]) ? [[years(P[root]), 0]] : [])], 0);
    } else {
      if (side !== 'o') nameAt([['Carole', 1]], side === 'both' ? -centerR * 0.47 : 0);
      if (side !== 'c') nameAt([['Olivier', 1]], side === 'both' ? centerR * 0.47 : 0);
    }

    // étiquettes : la version la plus complète qui tient dans la case, toujours à la même taille
    for (const w of items) {
      if (!visible(w)) continue;
      const lay = labelOf(w, s);
      if (!lay) continue;
      ctx.globalAlpha = fil && !fil.rows.has(w) ? FADE + 0.1 : 1;
      const rc = lay.rc * px;
      if (lay.d) face(w, lay);
      ctx.save();
      ctx.translate(Math.cos(w.mid) * rc, Math.sin(w.mid) * rc);
      // jamais à l'envers
      if (lay.arc) ctx.rotate(Math.sin(w.mid) > 0.0001 ? w.mid - Math.PI / 2 : w.mid + Math.PI / 2);
      else ctx.rotate(Math.cos(w.mid) < -0.0001 ? w.mid + Math.PI : w.mid);
      write(lay.v.ls, lay.d && lay.mode === 'cote' ? ((lay.d + 4) / 2) * px : 0, 0, w.col.ink);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    // pas de pastilles « à savoir » sur la roue (jugées pas jolies, 9 décembre 2026) :
    // l'anecdote et les récits restent dans la fiche
    // case choisie : l'occurrence touchée (implexe) si elle est encore dans la roue, sinon la première
    if (sel) {
      const a0 = sel.a0 * RAD, a1 = (sel.a0 + sel.s) * RAD;
      ctx.beginPath();
      ctx.arc(0, 0, sel.r1, a0, a1);
      ctx.arc(0, 0, sel.r0, a1, a0, true);
      ctx.closePath();
      ctx.lineWidth = 3 * px;
      ctx.strokeStyle = THREAD;
      ctx.stroke();
      // halo de recherche
      const pl = S.pulse;
      if (pl && pl.id === selected) {
        const k = (performance.now() - pl.t) / 1600;
        if (k < 0) S.dirty = true;
        else if (k < 1) {
          const x = Math.cos(sel.mid) * sel.rm, y = Math.sin(sel.mid) * sel.rm;
          const rr = (20 + 70 * k) * px;
          ctx.beginPath();
          ctx.arc(x, y, rr, 0, TAU);
          ctx.strokeStyle = `rgba(224,17,43,${1 - k})`;
          ctx.lineWidth = 4 * px;
          ctx.stroke();
          S.dirty = true;
        } else S.pulse = null;
      }
    }
    // case survolée
    if (hover && hover.w && hover.w.id !== selected) {
      const h = hover.w;
      const a0 = h.a0 * RAD, a1 = (h.a0 + h.s) * RAD;
      ctx.beginPath();
      ctx.arc(0, 0, h.r1, a0, a1);
      ctx.arc(0, 0, h.r0, a1, a0, true);
      ctx.closePath();
      ctx.lineWidth = 2 * px;
      ctx.strokeStyle = '#141B2B';
      ctx.stroke();
    }
  };

  // Cadrage d'ouverture. Roue courte : déjà calculée en pixels pour la place libre (échelle 1).
  // Roue complète : les premières générations.
  const homeView = () => {
    const S = st.current;
    const I = { top: 0, bottom: 0, left: 0, right: 0, ...inset };
    // centre de l'écran, décalé juste assez pour rester dans la place libre (fiche, barres)
    const mid = (size, a, b, R) => {
      const lo = a + R, hi = size - b - R;
      return (lo <= hi ? Math.min(hi, Math.max(lo, size / 2)) : (a + size - b) / 2) - size / 2;
    };
    if (short) {
      const R = data.R + 3;
      return { s: 1, tx: mid(S.w, I.left, I.right, R), ty: mid(S.h, I.top, I.bottom, R) };
    }
    const m = Math.min(S.w, S.h);
    const ring = data.rings[2] - data.rings[1];
    const want = (ring * m) / (2 * 78);
    let R = data.rings[Math.min(2, data.rings.length - 1)];
    for (let k = 2; k <= 5 && k < data.rings.length; k++) if (data.rings[k] <= want) R = data.rings[k];
    return { s: (m / (2 * Math.min(maxR, R))) * 0.98, tx: -I.right / 2, ty: (I.top - I.bottom) / 2 };
  };
  const go = (to, ms = 600) => {
    const S = st.current;
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms };
  };
  const fit = () => {
    const S = st.current;
    Object.assign(S, homeView(), { anim: null, dirty: true, atHome: true });
  };

  const fnRef = useRef({});
  // boucle d'animation
  useEffect(() => {
    let raf;
    const loop = () => {
      const S = st.current;
      if (S.anim) {
        const k = Math.min(1, (performance.now() - S.anim.t0) / S.anim.ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const { from, to } = S.anim;
        // interpolation logarithmique de l'échelle
        S.s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e);
        S.tx = from.tx + (to.tx - from.tx) * e;
        S.ty = from.ty + (to.ty - from.ty) * e;
        S.dirty = true;
        if (k >= 1) S.anim = null;
      }
      // roue complète : les cercles changent d'épaisseur avec le zoom, on ne peut pas étirer l'image précédente
      if (fnRef.current.full && S._snap && S._snap._s !== S.s) S.content = true;
      renderFrame(S, canvasRef.current, () => fnRef.current.draw && fnRef.current.draw(), null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    st.current.dirty = true;
    st.current.content = true;
  }, [items, labels, selected, hover]);

  // taille
  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const S = st.current;
      const first = S.w === 800 && S.h === 600;
      S.w = r.width;
      S.h = r.height;
      S.dpr = finesse || Math.min(2, window.devicePixelRatio || 1); // finesse : points par pixel, pour l'impression
      const c = canvasRef.current;
      c.width = Math.round(r.width * S.dpr);
      c.height = Math.round(r.height * S.dpr);
      c.style.width = r.width + 'px';
      c.style.height = r.height + 'px';
      if (first) fit();
      S.dirty = true;
      S.content = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { fit(); /* nouvelle roue : on recadre */ // eslint-disable-next-line
  }, [data, side]);
  // fiche ouverte ou fermée : la roue courte, si on ne l'a pas déplacée, se recentre dans la place libre
  const ins = inset ? [inset.top, inset.bottom, inset.left, inset.right].join() : '';
  useEffect(() => {
    if (short && st.current.atHome) go(homeView(), 350); // eslint-disable-next-line
  }, [ins]);

  const toWorld = (sx, sy) => {
    const S = st.current;
    return [(sx - S.w / 2 - S.tx) / S.s, (sy - S.h / 2 - S.ty) / S.s];
  };
  const hit = (sx, sy) => {
    poser(st.current.s);
    const centerR = centre(st.current.s) / st.current.s;
    const [x, y] = toWorld(sx, sy);
    const r = Math.hypot(x, y);
    if (r < centerR) {
      if (root) return { id: root };
      if (side === 'c') return { id: 'carole' };
      if (side === 'o') return { id: 'olivier' };
      return { id: x < 0 ? 'carole' : 'olivier' };
    }
    let a = Math.atan2(y, x) / RAD;
    for (const w of items) {
      if (r < w.r0 || r >= w.r1) continue;
      const d = (((a - w.a0) % 360) + 360) % 360;
      if (d < w.s) return w.id ? { id: w.id, w } : null;
    }
    return null;
  };

  const zoomAt = (sx, sy, f) => {
    const S = st.current;
    if (full) {
      // le point sous le doigt garde son angle et sa place dans son cercle
      const ns = Math.min(Math.max(S.s * f, 0.8), full.smax * 1.15);
      const ox = sx - S.w / 2 - S.tx, oy = sy - S.h / 2 - S.ty, r = Math.hypot(ox, oy);
      const L = (s) => [0, centre(s), ...full.z0.flatMap((_, i) => zoneAt(full, i, s))];
      const A = L(S.s), B = L(ns);
      let i = 1;
      while (i < A.length - 1 && r > A[i]) i++;
      const k = r > A[i] ? (r - A[i] + B[i]) / r : (B[i - 1] + ((B[i] - B[i - 1]) * (r - A[i - 1])) / Math.max(1e-6, A[i] - A[i - 1])) / Math.max(r, 1e-6);
      S.tx = sx - S.w / 2 - ox * k;
      S.ty = sy - S.h / 2 - oy * k;
      S.s = ns;
      S.anim = null;
      S.atHome = false;
      S.dirty = true;
      return;
    }
    const fitS = (Math.min(S.w, S.h) / (2 * maxR)) * 0.96;
    const ns = Math.min(Math.max(S.s * f, fitS * 0.8), fitS * 120);
    const k = ns / S.s;
    const ox = sx - S.w / 2, oy = sy - S.h / 2;
    S.tx = ox - (ox - S.tx) * k;
    S.ty = oy - (oy - S.ty) * k;
    S.s = ns;
    S.anim = null;
    S.atHome = false;
    S.dirty = true;
  };

  useImperativeHandle(ref, () => ({
    zoom: (f) => zoomAt(st.current.w / 2, st.current.h / 2, f),
    fit: () => go(full ? homeView() : { s: (Math.min(st.current.w, st.current.h) / (2 * maxR)) * 0.96, tx: 0, ty: 0 }),
    home: () => { st.current.atHome = true; go(homeView()); },
    focus: (id) => focusItem(byId.get(id)),
    // implexe : nombre de cases de la personne, et passage à la case suivante
    count: (id) => items.reduce((n, w) => n + (w.id === id ? 1 : 0), 0),
    focusOther: (id) => {
      const list = items.filter((w) => w.id === id);
      if (list.length < 2) return false;
      const S = st.current;
      const cur = S.selW && S.selW.id === id && S.selItems === items ? S.selW : byId.get(id);
      const i = list.indexOf(cur);
      return focusItem(list[(i + 1) % list.length]);
    },
    // dessin fini, photos comprises, pour l'impression
    dessin: async () => {
      Object.assign(st.current, homeView(), { anim: null });
      draw();
      for (let n = 0; n < 80 && [...imgs.current.values()].some((im) => !im.complete && !im.ko); n++) await new Promise((r) => setTimeout(r, 100));
      draw();
      return canvasRef.current;
    },
    has: (id) => byId.has(id) || id === root || (!root && (id === 'carole' || id === 'olivier')),
  }), [byId, items, maxR, labels, selected, ins]);

  // centre la roue sur une case précise (et la retient comme case choisie)
  function focusItem(w) {
    const S = st.current;
    if (!w) return false;
    const id = w.id;
    S.selW = w;
    S.selItems = items;
    // on zoome juste assez pour lire toute la case ; si on la lit déjà, on ne bouge pas
    const lim = full ? full.smax : (Math.min(S.w, S.h) / (2 * maxR)) * 120;
    const h = homeView();
    let ns = h.s;
    const need = short ? 5 : 1; // roue courte : le nom suffit
    while (ns < lim) { const l = place(w, ns); if (l && l.v.rank <= need) break; ns *= 1.12; }
    ns = Math.min(ns, Math.max(lim, h.s));
    // place de la case à l'écran, à ce zoom et à l'ouverture
    const au = (s) => { const [a, b] = bords(w, s); return [(Math.cos(w.mid) * (a + b)) / 2, (Math.sin(w.mid) * (a + b)) / 2]; };
    const [x, y] = au(h.s), [nx, ny] = au(ns);
    const I = { top: 0, bottom: 0, left: 0, right: 0, ...inset };
    const sx = S.w / 2 + h.tx + x, sy = S.h / 2 + h.ty + y;
    if (short && ns === h.s && sx > I.left + 20 && sx < S.w - I.right - 20 && sy > I.top + 20 && sy < S.h - I.bottom - 20) {
      S.atHome = true;
      go(h, 500);
    } else {
      // laisser la place à la fiche : à droite sur grand écran, en bas sur téléphone
      const shift = (I.left - I.right) / 2;
      const shiftY = (I.top - I.bottom) / 2;
      S.atHome = false;
      go({ s: ns, tx: -nx + shift, ty: -ny + shiftY }, 900);
    }
    S.pulse = { id, t: performance.now() + 700 };
    S.dirty = true;
    return true;
  }

  // case trop petite pour être lue : on s'en approche en la touchant
  // (labels.has : la roue a pu changer entre-temps, après un double toucher)
  const approche = (w) => { if (w && full && labels.has(w) && !labelOf(w, st.current.s)) { focusItem(w); return true; } return false; };
  fnRef.current = { draw, hit, zoomAt, onSelect, onOpenWheel, onHover, setHover, items, full, approche };
  // ---- interactions ----
  useEffect(() => {
    const c = canvasRef.current;
    const F = () => fnRef.current;
    const ptrs = new Map();
    let moved = 0, last = null, pinch = null, tap = null;
    const pos = (e) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const down = (e) => {
      c.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, pos(e));
      moved = 0;
      last = pos(e);
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
      }
    };
    const move = (e) => {
      const p = pos(e);
      if (!ptrs.size) {
        const h = F().hit(p[0], p[1]);
        F().setHover(h && h.w ? { ...h, x: p[0], y: p[1] } : null);
        F().onHover && F().onHover(h && h.w ? h.id : null);
        c.style.cursor = h ? 'pointer' : 'grab';
        return;
      }
      ptrs.set(e.pointerId, p);
      const S = st.current;
      if (ptrs.size === 2 && pinch) {
        const [a, b] = [...ptrs.values()];
        const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
        F().zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, d / pinch.d);
        pinch.d = d;
        moved += 10;
        return;
      }
      const dx = p[0] - last[0], dy = p[1] - last[1];
      moved += Math.abs(dx) + Math.abs(dy);
      S.tx += dx;
      S.ty += dy;
      S.anim = null;
      S.atHome = false;
      S.dirty = true;
      last = p;
      F().setHover(null);
      c.style.cursor = 'grabbing';
    };
    const up = (e) => {
      const p = pos(e);
      ptrs.delete(e.pointerId);
      if (ptrs.size < 2) pinch = null;
      if (ptrs.size === 0 && moved < 6) {
        const h = F().hit(p[0], p[1]);
        const S = st.current;
        F().setHover(null);
        S.selW = h && h.w ? h.w : null;
        S.selItems = F().items;
        S.dirty = true;
        const now = performance.now();
        // la roue a pu glisser entre les deux touchers (fiche qui s'ouvre) : on garde la première personne
        if (tap && now - tap.t < DBL && Math.hypot(p[0] - tap.x, p[1] - tap.y) < 14 && F().onOpenWheel) { const { id } = tap; tap = null; F().onOpenWheel(id); }
        else { tap = h ? { id: h.id, t: now, x: p[0], y: p[1] } : null; F().onSelect(h ? h.id : null); if (h) setTimeout(() => F().approche(h.w), 90); /* la fiche s'est ouverte : on connaît la place libre */ }
      }
      c.style.cursor = 'grab';
    };
    const wheel = (e) => {
      e.preventDefault();
      const p = pos(e);
      F().zoomAt(p[0], p[1], Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)));
    };
    const leave = () => F().setHover(null);
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointermove', move);
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', leave);
    c.addEventListener('wheel', wheel, { passive: false });
    return () => {
      c.removeEventListener('pointerdown', down);
      c.removeEventListener('pointermove', move);
      c.removeEventListener('pointerup', up);
      c.removeEventListener('pointercancel', up);
      c.removeEventListener('pointerleave', leave);
      c.removeEventListener('wheel', wheel);
    };
  }, []);

  const hp = hover && P[hover.id];
  const hrel = useMemo(() => (hover ? relation(model, hover.id).text : ''), [hover, model]);
  return (
    <div ref={wrapRef} className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel" role="img" aria-label="Roue généalogique de Carole van Hille et Olivier Certain" />
      {hp && (
        <div className="tip" style={{ left: Math.min(hover.x + 16, st.current.w - 300), top: hover.y + 16 }}>
          <strong>{hp.n}</strong>
          {years(hp) && <span className="tip-y">{years(hp)}</span>}
          {hrel && <span className="tip-r">{hrel}</span>}
          {hover.w && hover.w.lin && <span className="tip-y">Lignée {hover.w.lin.nom}, {hover.w.lin.gens} générations</span>}
          {hp.an && <span className="tip-a">{hp.an.length > 160 ? hp.an.slice(0, 157).replace(/\s\S*$/, '') + '…' : hp.an}</span>}
        </div>
      )}
    </div>
  );
});

export default Wheel;
