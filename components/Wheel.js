'use client';
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, THREAD, BRANCHES } from '@/lib/colors';
import { years, relation, pathToRoot, splitName } from '@/lib/model';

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

const FS = 14; // taille normale du texte dans la roue, en pixels
const FMIN = 10.5; // jamais plus petit : en dessous, on ne pourrait pas lire

const Wheel = forwardRef(function Wheel({ model, view, side, colorMode, selected, onSelect, fontFamily, onHover }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 0.03, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, pulse: null, anim: null });
  const [hover, setHover] = useState(null);

  const P = model.P;
  const data = model.wheelGeo[view];

  // Cases à dessiner (avec angles remappés selon le côté)
  const items = useMemo(() => {
    const out = [];
    for (const row of data.w) {
      const [id, r0, r1, a0, s, kind, br, ring, lines] = row;
      const mid = (a0 + s / 2) % 360;
      const isC = mid >= 90 && mid < 270;
      if (side === 'c' && !isC) continue;
      if (side === 'o' && isC) continue;
      const [b0, bs] = remap(a0, s, side);
      const p = P[id];
      const w = { id, r0, r1, a0: b0, s: bs, kind, br, ring, lines, p };
      w.lin = model.lineage ? model.lineage.of(id) : null;
      w.col = wedgeColor(colorMode, w, p, w.lin);
      w.mid = (b0 + bs / 2) * RAD;
      w.rm = (r0 + r1) / 2;
      w.star = !!(p && (p.an || model.noticesBy[id]));
      out.push(w);
    }
    return out;
  }, [data, side, colorMode, P, model.noticesBy, model.lineage]);

  const centerR = data.rings[0];
  // rayon de cadrage : celui qui contient 97 % des cases (les rayons isolés débordent)
  const maxR = useMemo(() => {
    const r = data.w.map((w) => w[2]).sort((a, b) => a - b);
    return r[Math.floor(r.length * 0.97)] || data.rings[data.rings.length - 1];
  }, [data]);

  // Étiquettes : une seule taille de texte partout (FS pixels à l'écran), pour ne pas
  // créer de hiérarchie. À chaque image, on garde la version la plus complète qui tient.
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
  const layouts = useMemo(() => {
    const res = new Map();
    for (const w of items) {
      const nm = splitName(w.p ? w.p.n : w.id);
      const extras = (w.lines || []).filter((l) => !l[1]).map((l) => l[0]);
      const pre = w.kind === 2 ? '↺ ' : '';
      const ini = nm.first ? nm.first[0] + '. ' : '';
      // du plus complet au plus court ; le nom seul n'est gardé que pour les ancêtres
      const sets = nm.sur
        ? [[pre + nm.given, nm.sur], [pre + nm.given + ' ' + nm.sur], [pre + nm.first, nm.sur], [pre + nm.first + ' ' + nm.sur],
          [pre + ini + nm.sur], ...(w.kind === 0 ? [[nm.sur]] : [])]
        : [[pre + nm.given], [pre + nm.first]];
      res.set(w, { sets, extras: w.kind === 2 ? ['déjà dans la roue'] : extras });
    }
    return res;
  }, [items]);

  // index par anneau pour la recherche de case sous le pointeur
  const byId = useMemo(() => {
    const m = new Map();
    for (const w of items) {
      if (!m.has(w.id) || (m.get(w.id).kind === 2 && w.kind !== 2)) m.set(w.id, w);
    }
    return m;
  }, [items]);

  const thread = useMemo(() => {
    if (!selected) return null;
    const path = pathToRoot(model, selected);
    if (!path) return null;
    return path;
  }, [selected, model]);

  // ---- rendu ----
  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const S = st.current;
    const { s, tx, ty, w: W, h: H, dpr } = S;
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
    // cases
    for (const w of items) {
      if (!visible(w)) continue;
      const a0 = w.a0 * RAD, a1 = (w.a0 + w.s) * RAD;
      ctx.beginPath();
      ctx.arc(0, 0, w.r1, a0, a1);
      ctx.arc(0, 0, w.r0, a1, a0, true);
      ctx.closePath();
      ctx.fillStyle = w.col.fill;
      ctx.fill();
      if (w.kind === 2) {
        ctx.setLineDash([5 * px, 4 * px]);
        ctx.strokeStyle = w.col.stroke;
        ctx.lineWidth = 1.4 * px;
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.min(1.2 * px, 12);
        ctx.stroke();
      }
    }
    // centre
    const drawHalf = (from, to, fill) => {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, centerR, from, to);
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    };
    if (side === 'both') {
      drawHalf(Math.PI / 2, Math.PI * 1.5, BRANCHES.c.c);
      drawHalf(-Math.PI / 2, Math.PI / 2, BRANCHES.o.c);
    } else drawHalf(0, TAU, side === 'c' ? BRANCHES.c.c : BRANCHES.o.c);
    ctx.fillStyle = '#141B2B';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fs = FS * px, lh = FS * 1.25 * px;
    ctx.font = `600 ${fs}px ${fontFamily}`;
    const half = centerR * s * (side === 'both' ? 0.9 : 1.7); // largeur disponible au centre, en pixels
    const nameAt = (t1, t2, x) => {
      if (widthOf(t2, true) * FS <= half) {
        ctx.fillText(t1, x, -lh / 2);
        ctx.fillText(t2, x, lh / 2);
      } else if (widthOf(t1, true) * FS <= half) ctx.fillText(t1, x, 0);
    };
    if (side !== 'o') nameAt('Carole', 'van HILLE', side === 'both' ? -centerR * 0.47 : 0);
    if (side !== 'c') nameAt('Olivier', 'CERTAIN', side === 'both' ? centerR * 0.47 : 0);

    const shown = new Set();
    // étiquettes : prénom et NOM partout. Taille normale (FS) quand ça tient ; sinon le texte
    // est un peu réduit plutôt que caché, jusqu'à 6 px.
    for (const w of items) {
      const lay = layouts.get(w);
      if (!lay || !visible(w)) continue;
      const room = (w.r1 - w.r0) * s * 0.9 - 3; // longueur disponible, en pixels
      const across = w.rm * w.s * RAD * s * 0.94; // épaisseur disponible, en pixels
      if (room < 12 || across < 5) continue;
      const kOf = (ls) => Math.min(1, ...ls.map((t) => room / (widthOf(t, true) * FS)), across / (ls.length * FS * 1.2));
      const cand = lay.sets.map((ls) => ({ ls, f: FS * kOf(ls) }));
      // prénom en entier d'abord (même un peu plus petit), l'initiale seulement en dernier recours
      const full = cand.slice(0, 4);
      const pick = full.find((c) => c.f >= 12) || full.find((c) => c.f >= FMIN)
        || cand.reduce((a, c) => (c.f > a.f ? c : a), cand[0]);
      if (!pick || pick.f < FMIN) continue;
      shown.add(w);
      const f = pick.f;
      const lines = pick.ls.map((t) => [t, 1]);
      if (f >= FS) {
        for (const t of lay.extras) {
          if ((lines.length + 1) * FS * 1.2 > across) break;
          if (widthOf(t, false) * FS <= room) lines.push([t, 0]);
        }
      }
      const fsw = f * px, lhw = f * 1.2 * px;
      const left = Math.cos(w.mid) < -0.0001;
      ctx.save();
      ctx.translate(Math.cos(w.mid) * w.rm, Math.sin(w.mid) * w.rm);
      ctx.rotate(left ? w.mid + Math.PI : w.mid);
      ctx.fillStyle = w.col.ink;
      const n = lines.length;
      lines.forEach(([t, b], i) => {
        ctx.font = `${b ? 600 : 400} ${fsw}px ${fontFamily}`;
        ctx.fillText(t, 0, (i - (n - 1) / 2) * lhw);
      });
      ctx.restore();
    }
    // Vue globale : là où les noms ne tiennent plus, le nom de la branche s'écrit sur toute
    // la zone de ses ancêtres (du cercle de la personne jusqu'au bord de la roue).
    {
      const outer = maxR;
      const parentsOf = (w) => ((P[w.id] && P[w.id].par) || []).map((x) => byId.get(x.id)).filter((p) => p && p.kind === 0 && p.r0 >= w.r1 - 1);
      const regions = [];
      const size = (w) => {
        const rMid = (w.r0 + outer) / 2;
        return { rMid, along: (outer - w.r0) * s, across: rMid * w.s * RAD * s }; // en pixels
      };
      // on descend vers les branches plus fines tant que chacune garde assez de place pour son nom
      const walk = (w, depth) => {
        if (depth > 40) return;
        const ps = parentsOf(w);
        if (shown.has(w)) { ps.forEach((p) => walk(p, depth + 1)); return; }
        if (ps.length && ps.every((p) => { const z = size(p); return z.across >= 46 && z.along >= 110; })) { ps.forEach((p) => walk(p, depth + 1)); return; }
        const z = size(w);
        if (z.along >= 70 && z.across >= 22) regions.push({ w, ...z });
      };
      const starts = (side === 'o' ? ['olivier'] : side === 'c' ? ['carole'] : ['carole', 'olivier'])
        .flatMap((r) => ((P[r] && P[r].par) || []).map((x) => byId.get(x.id)).filter(Boolean));
      starts.forEach((w) => walk(w, 0));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const { w, rMid, along, across } of regions) {
        const nm = splitName(w.p ? w.p.n : w.id);
        const t = nm.sur || (w.p ? w.p.n : '');
        const big = across >= 44 && along >= 140;
        const f = big ? 16 : 13;
        if (widthOf(t, true) * f > along * 0.85) continue;
        const left = Math.cos(w.mid) < -0.0001;
        ctx.save();
        ctx.translate(Math.cos(w.mid) * rMid, Math.sin(w.mid) * rMid);
        ctx.rotate(left ? w.mid + Math.PI : w.mid);
        const tw = widthOf(t, true) * f + 14;
        ctx.beginPath();
        ctx.roundRect((-tw / 2) * px, (-f * 0.85) * px, tw * px, f * 1.7 * px, 6 * px);
        ctx.fillStyle = 'rgba(255,255,255,0.88)';
        ctx.fill();
        ctx.fillStyle = '#111A2E';
        ctx.font = `700 ${f * px}px ${fontFamily}`;
        ctx.fillText(t, 0, 0);
        ctx.restore();
      }
    }

    // repères « à savoir »
    for (const w of items) {
      if (!w.star || w.kind === 2) continue;
      if (w.rm * w.s * RAD * s < 18 || (w.r1 - w.r0) * s < 18 || !visible(w)) continue;
      // dans un coin extérieur de la case, pour ne pas couvrir le texte
      const r = w.r1 - 8 * px;
      const a = w.a0 * RAD + Math.min((9 * px) / r, (w.s * RAD) / 2);
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      ctx.beginPath();
      ctx.arc(x, y, 4.5 * px, 0, TAU);
      ctx.fillStyle = '#FFD23F';
      ctx.fill();
      ctx.lineWidth = 1.5 * px;
      ctx.strokeStyle = '#1B2436';
      ctx.stroke();
    }
    // fil rouge
    if (thread && selected) {
      const pts = [];
      for (const id of thread) {
        if (id === 'carole' || id === 'olivier') {
          const x = side === 'both' ? (id === 'carole' ? -centerR * 0.47 : centerR * 0.47) : 0;
          if (side === 'both' || (side === 'c') === (id === 'carole')) pts.push([x, 0]);
          continue;
        }
        const w = byId.get(id);
        if (w) pts.push([Math.cos(w.mid) * w.rm, Math.sin(w.mid) * w.rm]);
      }
      if (pts.length > 1) {
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        ctx.beginPath();
        pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.strokeStyle = 'rgba(255,255,255,0.95)';
        ctx.lineWidth = 8 * px;
        ctx.stroke();
        ctx.strokeStyle = THREAD;
        ctx.lineWidth = 3.5 * px;
        ctx.stroke();
        for (const [x, y] of pts) {
          ctx.beginPath();
          ctx.arc(x, y, 4.5 * px, 0, TAU);
          ctx.fillStyle = THREAD;
          ctx.fill();
          ctx.lineWidth = 2 * px;
          ctx.strokeStyle = '#fff';
          ctx.stroke();
        }
      }
    }
    // case choisie
    const sel = selected && byId.get(selected);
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

  // Cadrage d'ouverture : les premières générations, assez grandes pour lire prénom et NOM.
  // Le bouton « Tout voir » montre ensuite la roue entière.
  const fit = () => {
    const S = st.current;
    // on garde des anneaux d'au moins ~78 px de large, pour que prénom et NOM tiennent
    const ring = data.rings[2] - data.rings[1];
    const want = (ring * Math.min(S.w, S.h)) / (2 * 78);
    let R = data.rings[Math.min(2, data.rings.length - 1)];
    for (let k = 2; k <= 5 && k < data.rings.length; k++) if (data.rings[k] <= want) R = data.rings[k];
    R = Math.min(maxR, R);
    S.s = (Math.min(S.w, S.h) / (2 * R)) * 0.98;
    S.minS = S.s * 0.97; // on ne dézoome jamais au point de rendre les noms illisibles
    S.tx = 0;
    S.ty = 0;
    S.dirty = true;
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
      if (S.dirty) {
        S.dirty = false;
        fnRef.current.draw && fnRef.current.draw();
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    st.current.dirty = true;
  }, [items, layouts, selected, hover, thread]);

  // taille
  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      const S = st.current;
      const first = S.w === 800 && S.h === 600;
      S.w = r.width;
      S.h = r.height;
      S.dpr = Math.min(2, window.devicePixelRatio || 1);
      const c = canvasRef.current;
      c.width = Math.round(r.width * S.dpr);
      c.height = Math.round(r.height * S.dpr);
      c.style.width = r.width + 'px';
      c.style.height = r.height + 'px';
      if (first) fit();
      S.dirty = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { fit(); /* nouvelle vue : on recadre */ // eslint-disable-next-line
  }, [view, side]);

  const toWorld = (sx, sy) => {
    const S = st.current;
    return [(sx - S.w / 2 - S.tx) / S.s, (sy - S.h / 2 - S.ty) / S.s];
  };
  const hit = (sx, sy) => {
    const [x, y] = toWorld(sx, sy);
    const r = Math.hypot(x, y);
    if (r < centerR) {
      if (side === 'c') return { id: 'carole' };
      if (side === 'o') return { id: 'olivier' };
      return { id: x < 0 ? 'carole' : 'olivier' };
    }
    let a = Math.atan2(y, x) / RAD;
    for (const w of items) {
      if (r < w.r0 || r >= w.r1) continue;
      const d = (((a - w.a0) % 360) + 360) % 360;
      if (d < w.s) return { id: w.id, w };
    }
    return null;
  };

  const zoomAt = (sx, sy, f) => {
    const S = st.current;
    const fitS = (Math.min(S.w, S.h) / (2 * maxR)) * 0.96;
    const ns = Math.min(Math.max(S.s * f, fitS * 0.8), fitS * 120);
    const k = ns / S.s;
    const ox = sx - S.w / 2, oy = sy - S.h / 2;
    S.tx = ox - (ox - S.tx) * k;
    S.ty = oy - (oy - S.ty) * k;
    S.s = ns;
    S.anim = null;
    S.dirty = true;
  };

  useImperativeHandle(ref, () => ({
    zoom: (f) => zoomAt(st.current.w / 2, st.current.h / 2, f),
    fit: () => {
      const S = st.current;
      const to = { s: (Math.min(S.w, S.h) / (2 * maxR)) * 0.96, tx: 0, ty: 0 };
      S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms: 600 };
    },
    home: () => {
      const S = st.current;
      const to = { s: S.minS ? S.minS / 0.97 : S.s, tx: 0, ty: 0 };
      S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms: 600 };
    },
    focus: (id) => {
      const w = byId.get(id);
      const S = st.current;
      if (!w) return false;
      const x = Math.cos(w.mid) * w.rm, y = Math.sin(w.mid) * w.rm;
      const thick = Math.max(w.r1 - w.r0, Math.min(w.rm * w.s * RAD, (w.r1 - w.r0) * 3));
      const ns = Math.min(Math.min(S.w, S.h) * 0.2 / thick, (Math.min(S.w, S.h) / (2 * maxR)) * 120);
      // laisser la place à la fiche à droite sur grand écran
      const shift = S.w > 900 ? -S.w * 0.16 : 0;
      const shiftY = S.w < 760 ? -S.h * 0.27 : 0;
      const to = { s: ns, tx: -x * ns + shift, ty: -y * ns + shiftY };
      S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms: 900 };
      S.pulse = { id, t: performance.now() + 700 };
      return true;
    },
    has: (id) => byId.has(id),
  }), [byId, maxR]);

  fnRef.current = { draw, hit, zoomAt, onSelect, onHover, setHover };
  // ---- interactions ----
  useEffect(() => {
    const c = canvasRef.current;
    const F = () => fnRef.current;
    const ptrs = new Map();
    let moved = 0, last = null, pinch = null;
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
        F().onSelect(h ? h.id : null);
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
