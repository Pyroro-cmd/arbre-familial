'use client';
// Arbre classique : Carole et Olivier en bas, les ancêtres au-dessus, génération par génération.
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { BRANCHES, THREAD, mix } from '@/lib/colors';
import { years, relation, splitName } from '@/lib/model';
import { layoutTree } from '@/lib/treeLayout';

// Cases horizontales quand la place le permet ; sinon cases verticales (texte tourné),
// pour que prénom et NOM tiennent toujours en entier.
const HW = 124, HH = 64; // case horizontale
const VW = 58, VH = 150; // case verticale
const GAPX = 8, GAPY = 44;
const FS = 14; // taille du texte à l'échelle 1

const Tree = forwardRef(function Tree({ model, gens, side, colorMode, selected, onSelect, fontFamily }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 1, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, anim: null, pulse: null });
  const [hover, setHover] = useState(null);
  const [vw, setVw] = useState(0); // largeur de l'écran, pour la mise en page
  const P = model.P;

  const roots = side === 'c' ? ['carole'] : side === 'o' ? ['olivier'] : ['carole', 'olivier'];
  const L = useMemo(() => layoutTree(P, roots, gens === 'all' ? Infinity : gens, 1, gens === 'all' ? 'pere' : 'centre'), [P, side, gens]); // eslint-disable-line

  // couleurs des cases
  const colorOf = useMemo(() => {
    const cache = new Map();
    return (id) => {
      if (cache.has(id)) return cache.get(id);
      let c;
      if (id === 'carole') c = BRANCHES.c.c;
      else if (id === 'olivier') c = BRANCHES.o.c;
      else if (colorMode === 'lignees') {
        const lin = model.lineage && model.lineage.of(id);
        c = lin ? lin.c : '#E3E8EE';
      } else c = (BRANCHES[model.branchOf[id]] || BRANCHES.c).c;
      cache.set(id, c);
      return c;
    };
  }, [colorMode, model]);

  // fil rouge : de la personne choisie jusqu'à Carole ou Olivier
  const thread = useMemo(() => {
    const set = new Set();
    let n = selected && L.byId.get(selected);
    while (n) { set.add(n); n = n.child; }
    return set;
  }, [selected, L]);

  // portraits
  const imgs = useRef(new Map());
  const photoOf = (id) => {
    const url = P[id] && P[id].photo;
    if (!url) return null;
    let im = imgs.current.get(url);
    if (!im) {
      im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => { st.current.dirty = true; };
      im.src = url;
      imgs.current.set(url, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  };

  // mesure du texte
  const measure = useRef(null);
  const widthOf = useMemo(() => {
    const cache = new Map();
    return (t, bold) => {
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

  const labelOf = useMemo(() => {
    const cache = new Map();
    return (n) => {
      if (cache.has(n)) return cache.get(n);
      const p = P[n.id];
      const nm = splitName(p.n);
      const y = years(p);
      const pre = n.ref ? '↺ ' : '';
      const v = { given: pre + nm.given, first: pre + nm.first, sur: nm.sur, y: n.ref ? 'déjà plus haut' : y };
      cache.set(n, v);
      return v;
    };
  }, [P]);

  // Géométrie : largeur d'une colonne (u), orientation et hauteur de chaque rangée.
  const G = useMemo(() => {
    const byGen = [];
    L.nodes.forEach((n) => (byGen[n.gen] ||= []).push(n.x));
    const dmin = byGen.map((xs) => {
      const v = xs.slice().sort((a, b) => a - b);
      let m = Infinity;
      for (let i = 1; i < v.length; i++) m = Math.min(m, v[i] - v[i - 1]);
      return m;
    });
    const span = L.maxX - L.minX || 1;
    const uMin = Math.max(...dmin.map((d) => (Number.isFinite(d) ? (VW + GAPX) / d : 0)), 1);
    const uAllH = Math.max(...dmin.map((d) => (Number.isFinite(d) ? (HW + GAPX) / d : 0)), 1);
    const uFit = ((vw || 1200) - 40 - HW) / span;
    const u = Math.max(uMin, Math.min(uFit, uAllH));
    const rows = dmin.map((d) => (!Number.isFinite(d) || d * u >= HW + GAPX ? { w: HW, h: HH, v: false } : { w: VW, h: VH, v: true }));
    let y = 0;
    rows.forEach((r, g) => { r.y = g === 0 ? 0 : y - GAPY - r.h / 2; y = r.y - r.h / 2; });
    return { u, rows, top: y, bottom: rows[0].h / 2 };
  }, [L, vw]);
  const pos = (n) => [n.x * G.u, G.rows[n.gen].y];
  const dim = (n) => G.rows[n.gen];

  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d');
    const S = st.current;
    const { s, dpr } = S;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S.w, S.h);
    ctx.translate(S.w / 2 + S.tx, S.h / 2 + S.ty);
    ctx.scale(s, s);
    const px = 1 / s;
    // zone visible
    const x0 = (-S.w / 2 - S.tx) / s - HW, x1 = (S.w / 2 - S.tx) / s + HW;
    const y0 = (-S.h / 2 - S.ty) / s - VH, y1 = (S.h / 2 - S.ty) / s + VH;
    const vis = (n) => {
      const [x, y] = pos(n);
      return x > x0 && x < x1 && y > y0 && y < y1;
    };

    // traits
    ctx.lineWidth = 1.4 * px;
    ctx.strokeStyle = '#A9B4C4';
    ctx.beginPath();
    for (const n of L.nodes) {
      if (!n.kids.length) continue;
      const [x, y] = pos(n);
      const d = dim(n), kd = G.rows[n.gen + 1];
      const ky = kd.y;
      if ((x < x0 && n.kids[n.kids.length - 1].x * G.u < x0) || (x > x1 && n.kids[0].x * G.u > x1) || ky > y1 || y < y0) continue;
      const midY = y - d.h / 2 - GAPY / 2;
      ctx.moveTo(x, y - d.h / 2);
      ctx.lineTo(x, midY);
      const xs = n.kids.map((k) => k.x * G.u);
      ctx.moveTo(Math.min(x, ...xs), midY);
      ctx.lineTo(Math.max(x, ...xs), midY);
      for (const kx of xs) { ctx.moveTo(kx, midY); ctx.lineTo(kx, ky + kd.h / 2); }
    }
    // Carole et Olivier reliés en bas
    if (L.roots.length === 2) {
      const [a, b] = L.roots.map(pos);
      const h0 = G.rows[0].h / 2;
      ctx.moveTo(a[0], a[1] + h0);
      ctx.lineTo(a[0], a[1] + h0 + 22);
      ctx.lineTo(b[0], b[1] + h0 + 22);
      ctx.lineTo(b[0], b[1] + h0);
    }
    ctx.stroke();

    // fil rouge
    if (thread.size > 1) {
      ctx.strokeStyle = THREAD;
      ctx.lineWidth = 3.2 * px;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      let n = L.byId.get(selected);
      while (n && n.child) {
        const [x, y] = pos(n), [cx, cy] = pos(n.child);
        const cd = dim(n.child);
        const midY = cy - cd.h / 2 - GAPY / 2;
        ctx.moveTo(x, y + dim(n).h / 2);
        ctx.lineTo(x, midY);
        ctx.lineTo(cx, midY);
        ctx.lineTo(cx, cy - cd.h / 2);
        n = n.child;
      }
      ctx.stroke();
    }

    // cases
    const fpx = Math.min(FS * s, 17); // taille du texte à l'écran
    const showText = fpx >= 4.5;
    const lh = fpx * 1.22 * px;
    for (const n of L.nodes) {
      if (!vis(n)) continue;
      const [x, y] = pos(n);
      const { w: BW, h: BH, v: vert } = dim(n);
      const base = colorOf(n.id);
      const onThread = thread.has(n);
      const isSel = n.id === selected;
      ctx.beginPath();
      ctx.roundRect(x - BW / 2, y - BH / 2, BW, BH, 8);
      ctx.fillStyle = n.ref ? '#FFFFFF' : base;
      ctx.fill();
      if (n.ref) {
        ctx.setLineDash([4 * px, 3 * px]);
        ctx.strokeStyle = mix(base.startsWith('#') ? base : '#8D99AB', '#1B2436', 0.45);
        ctx.lineWidth = 1.3 * px;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (isSel || onThread) {
        ctx.strokeStyle = isSel ? '#111A2E' : THREAD;
        ctx.lineWidth = (isSel ? 3 : 2.4) * px;
        ctx.stroke();
      }
      // « à savoir »
      const p = P[n.id];
      if (!n.ref && (p.an || (model.noticesBy[n.id] || []).length)) {
        ctx.beginPath();
        ctx.arc(x + BW / 2 - 8, y - BH / 2 + 8, Math.max(3.2, 4.2 * px), 0, Math.PI * 2);
        ctx.fillStyle = '#FFD23F';
        ctx.fill();
        ctx.strokeStyle = '#7A5A00';
        ctx.lineWidth = 1 * px;
        ctx.stroke();
      }
      // d'autres ancêtres au-dessus, non affichés
      if (n.more) {
        ctx.beginPath();
        ctx.moveTo(x - 7, y - BH / 2);
        ctx.lineTo(x, y - BH / 2 - 9);
        ctx.lineTo(x + 7, y - BH / 2);
        ctx.fillStyle = '#5B6B82';
        ctx.fill();
      }
      if (!showText) continue;
      // portrait (cases horizontales assez grandes)
      const im = !n.ref && !vert && photoOf(n.id);
      let ty = y;
      if (im && BH * s > 90) {
        const r = 15;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y - BH / 2 + r + 4, r, 0, Math.PI * 2);
        ctx.clip();
        const k = Math.max((2 * r) / im.naturalWidth, (2 * r) / im.naturalHeight);
        ctx.drawImage(im, x - (im.naturalWidth * k) / 2, y - BH / 2 + r + 4 - (im.naturalHeight * k) / 2, im.naturalWidth * k, im.naturalHeight * k);
        ctx.restore();
        ty = y + 14;
      }
      // texte : prénom et NOM toujours en entier ; on réduit un peu la taille plutôt que de couper
      const lab = labelOf(n);
      const len = (vert ? BH : BW) - 10; // longueur disponible (unités du dessin)
      const wid = (t, b) => widthOf(t, b) * FS;
      const name = wid(lab.given, true) <= len ? lab.given : lab.first;
      const lines = [];
      if (name) lines.push([name, 1]);
      if (lab.sur) lines.push([lab.sur, 1]);
      else if (n.ref) lines.unshift(['↺', 1]);
      const across = (vert ? BW : BH) - 6; // place pour les lignes
      if (lab.y && wid(lab.y, false) <= len && (lines.length + 1) * FS * 1.22 <= across) lines.push([lab.y, 0]);
      const k = Math.max(0.8, Math.min(1, ...lines.map(([t, b]) => len / wid(t, b)), across / (lines.length * FS * 1.22)));
      ctx.save();
      ctx.translate(x, ty);
      if (vert) ctx.rotate(-Math.PI / 2);
      ctx.fillStyle = '#141B2B';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      lines.forEach(([t, b], i) => {
        ctx.font = `${b ? 600 : 400} ${FS * k}px ${fontFamily}`;
        ctx.fillText(t, 0, (i - (lines.length - 1) / 2) * FS * 1.22 * k);
      });
      ctx.restore();
    }

    // repère animé après une recherche
    if (S.pulse) {
      const n = L.byId.get(S.pulse.id);
      const k = (performance.now() - S.pulse.t) / 1400;
      if (n && k < 1) {
        if (k >= 0) {
          const [x, y] = pos(n);
          const { w: BW, h: BH } = dim(n);
          ctx.beginPath();
          ctx.roundRect(x - BW / 2 - 6 - k * 18, y - BH / 2 - 6 - k * 18, BW + 12 + k * 36, BH + 12 + k * 36, 12);
          ctx.strokeStyle = `rgba(224,17,43,${1 - k})`;
          ctx.lineWidth = 3 * px;
          ctx.stroke();
        }
        S.dirty = true;
      } else S.pulse = null;
    }
  };

  // échelle où tout l'arbre tient à l'écran
  const fitScale = () => {
    const S = st.current;
    const W = (L.maxX - L.minX) * G.u + HW + 40;
    const H = G.bottom - G.top + 90;
    return Math.min(S.w / W, S.h / H);
  };
  const center = () => [(-(L.minX + L.maxX) / 2) * G.u, -(G.top + G.bottom) / 2];

  // cadrage d'ouverture : tout l'arbre s'il tient à taille normale ; sinon Carole et Olivier en bas
  const fit = () => {
    const S = st.current;
    const f = fitScale();
    if (f >= 0.8) {
      const [cx, cy] = center();
      S.s = Math.min(f * 0.97, 1.2);
      S.tx = cx * S.s;
      S.ty = cy * S.s;
    } else {
      S.s = 1;
      const xs = L.roots.map((r) => r.x * G.u);
      const span = Math.max(...xs) - Math.min(...xs) + HW;
      if (span < S.w - 20) S.tx = -((Math.min(...xs) + Math.max(...xs)) / 2);
      else {
        // Carole vers la gauche de l'écran : ses ancêtres s'étendent vers la droite et vers le haut
        const target = Math.min(S.w / 2, HW / 2 + 260);
        S.tx = target - S.w / 2 - xs[0];
      }
      S.ty = S.h / 2 - G.bottom - 40;
    }
    S.dirty = true;
  };

  const fnRef = useRef({});
  useEffect(() => {
    let raf;
    const loop = () => {
      const S = st.current;
      if (S.anim) {
        const k = Math.min(1, (performance.now() - S.anim.t0) / S.anim.ms);
        const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const { from, to } = S.anim;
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

  useEffect(() => { st.current.dirty = true; }, [L, G, selected, hover, thread, colorOf]);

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
      setVw(Math.round(r.width));
      if (first) fnRef.current.fit();
      S.dirty = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { if (st.current.w !== 800 || st.current.h !== 600) fit(); }, [L, G]); // eslint-disable-line

  const toWorld = (sx, sy) => {
    const S = st.current;
    return [(sx - S.w / 2 - S.tx) / S.s, (sy - S.h / 2 - S.ty) / S.s];
  };
  const hit = (sx, sy) => {
    const [x, y] = toWorld(sx, sy);
    for (const n of L.nodes) {
      const [nx, ny] = pos(n);
      const d = dim(n);
      if (Math.abs(x - nx) <= d.w / 2 && Math.abs(y - ny) <= d.h / 2) return n;
    }
    return null;
  };

  const zoomAt = (sx, sy, f) => {
    const S = st.current;
    // on ne dézoome pas en dessous d'une taille lisible : on parcourt l'arbre en le faisant glisser
    const lo = Math.max(0.9, Math.min(fitScale(), 1));
    const ns = Math.min(Math.max(S.s * f, lo), 2.2);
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
      const from = { s: S.s, tx: S.tx, ty: S.ty };
      fit();
      const to = { s: S.s, tx: S.tx, ty: S.ty };
      Object.assign(S, from);
      S.anim = { from, to, t0: performance.now(), ms: 600 };
    },
    focus: (id) => {
      const n = L.byId.get(id);
      const S = st.current;
      if (!n) return false;
      const [x, y] = pos(n);
      const s = Math.max(S.s, 1.1);
      const shift = S.w > 900 ? -S.w * 0.16 : 0;
      const shiftY = S.w < 760 ? -S.h * 0.27 : 0;
      S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to: { s, tx: -x * s + shift, ty: -y * s + shiftY }, t0: performance.now(), ms: 900 };
      S.pulse = { id, t: performance.now() + 700 };
      return true;
    },
    has: (id) => L.byId.has(id),
  }), [L, G]); // eslint-disable-line

  fnRef.current = { draw, hit, zoomAt, onSelect, setHover, fit };

  useEffect(() => {
    const c = canvasRef.current;
    const F = () => fnRef.current;
    const ptrs = new Map();
    let moved = 0, last = null, pinch = null;
    const at = (e) => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const down = (e) => {
      c.setPointerCapture(e.pointerId);
      ptrs.set(e.pointerId, at(e));
      moved = 0;
      last = at(e);
      if (ptrs.size === 2) {
        const [a, b] = [...ptrs.values()];
        pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) };
      }
    };
    const move = (e) => {
      const p = at(e);
      if (!ptrs.size) {
        const h = F().hit(p[0], p[1]);
        F().setHover(h ? { n: h, x: p[0], y: p[1] } : null);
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
      const p = at(e);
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
      const p = at(e);
      if (e.ctrlKey || Math.abs(e.deltaY) > Math.abs(e.deltaX) * 2) F().zoomAt(p[0], p[1], Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)));
      else {
        const S = st.current;
        S.tx -= e.deltaX;
        S.ty -= e.deltaY;
        S.dirty = true;
      }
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

  const hp = hover && P[hover.n.id];
  const hrel = useMemo(() => (hover ? relation(model, hover.n.id).text : ''), [hover, model]);
  const hlin = hover && colorMode === 'lignees' && model.lineage && model.lineage.of(hover.n.id);
  return (
    <div ref={wrapRef} className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel" role="img" aria-label="Arbre généalogique classique de Carole van Hille et Olivier Certain" />
      {hp && (
        <div className="tip" style={{ left: Math.min(hover.x + 16, st.current.w - 300), top: hover.y + 16 }}>
          <strong>{hp.n}</strong>
          {years(hp) && <span className="tip-y">{years(hp)}</span>}
          {hrel && <span className="tip-r">{hrel}</span>}
          {hlin && <span className="tip-y">Lignée {hlin.nom}, {hlin.gens} générations</span>}
          {hover.n.more && <span className="tip-y">D'autres ancêtres au-dessus : choisissez « Toutes » dans les réglages.</span>}
          {hp.an && <span className="tip-a">{hp.an.length > 160 ? hp.an.slice(0, 157).replace(/\s\S*$/, '') + '…' : hp.an}</span>}
        </div>
      )}
    </div>
  );
});

export default Tree;
