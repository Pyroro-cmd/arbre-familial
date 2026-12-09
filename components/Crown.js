'use client';
import { renderFrame } from '@/lib/canvasFrame';
// Apparence « ancien » : un véritable arbre dessiné à l'encre sur parchemin.
// Carole et Olivier au pied, sur le tronc ; leurs ancêtres s'étalent dans la couronne,
// génération après génération, chaque enfant à la fourche de ses deux parents.
// La géométrie vient de la roue (lib/wheelLayout) : la demi-roue de Carole devient la moitié
// gauche de la couronne, celle d'Olivier la moitié droite.
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { years, relation, splitName } from '@/lib/model';

const C = {
  paper: '#F1E8D3', ink: '#3B2E22', bark: '#4A3B2E', barkLight: '#8A7660', card: '#FBF6E9', cardSib: '#F4EDDC',
  line: '#6B5843', thread: '#9E2A1E', seal: '#C8A24A', ground: 'rgba(205,190,150,0.5)',
};
const LEAF = ['#5E7A4A', '#7C9A5E', '#93AC74', '#4F6A3E', '#A3B884', '#6B8A55'];
const TW = 128, TH = 50; // étiquette
const FS = 14;
const hash = (str) => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const RAD = Math.PI / 180;

// rayon d'une génération dans la couronne
// croissance de moins en moins rapide : la couronne reste un dôme même pour 19 générations
const radiusOf = (g) => (g <= 0 ? 330 : 330 + 255 * g ** 0.86);

const Crown = forwardRef(function Crown({ model, gens, selected, onSelect, fontFamily }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 1, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, anim: null, pulse: null });
  const [hover, setHover] = useState(null);
  const P = model.P;

  // nœuds de la couronne
  const T = useMemo(() => {
    const max = gens === 'all' ? Infinity : gens;
    const rows = model.wheelGeo.couronne.w.filter((r) => r[7] + 2 <= max);
    const nodes = [];
    // chaque côté reçoit une part de la couronne proportionnelle à son nombre d'ancêtres
    let wc = 0, wo = 0;
    for (const r of rows) { if (r[5] === 1) continue; let m = r[3] + r[4] / 2; if (m < 90) m += 360; if (m <= 270) wc++; else wo++; }
    const shareC = 180 * Math.min(0.72, Math.max(0.28, wc / Math.max(1, wc + wo)));
    const angle = (a) => {
      // angle de la roue (90 à 450) -> angle de la couronne (180° à gauche, 0° à droite)
      let x = a;
      if (x < 90) x += 360;
      return x <= 270 ? 180 - ((x - 90) / 180) * shareC : 180 - shareC - ((x - 270) / 180) * (180 - shareC);
    };
    for (const r of rows) {
      const [id, , , a0, span, kind, , ring] = r;
      const g = ring + 2;
      const ac = a0 + span / 2;
      const phi = angle(ac);
      const R = radiusOf(g);
      const room = R * Math.abs(angle(a0) - angle(a0 + span)) * RAD; // place le long de l'arc
      nodes.push({ id, g, kind, phi, R, room, a0, a1: a0 + span, x: Math.cos(phi * RAD) * R, y: -Math.sin(phi * RAD) * R - 180 });
    }
    // Carole et Olivier au pied de la couronne
    const roots = [
      { id: 'carole', g: -1, kind: 0, x: -150, y: 40, room: 400, root: true, a0: 90, a1: 270 },
      { id: 'olivier', g: -1, kind: 0, x: 150, y: 40, room: 400, root: true, a0: 270, a1: 450 },
    ];
    nodes.push(...roots);
    // enfant de chaque ancêtre : la personne de la génération précédente dont l'intervalle le contient
    const byGen = new Map();
    nodes.forEach((n) => { if (!n.root && n.kind !== 1) { if (!byGen.has(n.g)) byGen.set(n.g, []); byGen.get(n.g).push(n); } });
    for (const n of nodes) {
      if (n.root || n.kind === 1) continue;
      const mid = (n.a0 + n.a1) / 2;
      if (n.g === 1) { n.child = mid < 270 && mid >= 90 ? roots[0] : roots[1]; continue; }
      const cands = byGen.get(n.g - 1) || [];
      n.child = cands.find((c) => mid >= c.a0 - 1e-6 && mid <= c.a1 + 1e-6 && ((P[c.id] && P[c.id].par) || []).some((p) => p.id === n.id))
        || cands.find((c) => mid >= c.a0 - 1e-6 && mid <= c.a1 + 1e-6);
    }
    // frères et sœurs : rattachés à la personne voisine de la même génération qui les compte
    for (const n of nodes) {
      if (n.kind !== 1) continue;
      if (n.g === 0) { const mid = (n.a0 + n.a1) / 2; n.sibOf = mid >= 90 && mid < 270 ? roots[0] : roots[1]; continue; }
      const cands = byGen.get(n.g) || [];
      let best = null, bd = Infinity;
      for (const c of cands) {
        if (!((P[c.id] && P[c.id].sib) || []).some((x) => x.id === n.id)) continue;
        const d = Math.min(Math.abs(c.a0 - n.a1), Math.abs(n.a0 - c.a1));
        if (d < bd) { bd = d; best = c; }
      }
      n.sibOf = best;
    }
    // poids (nombre d'ancêtres au-dessus) pour l'épaisseur des branches
    const kids = new Map();
    nodes.forEach((n) => { if (n.child) { if (!kids.has(n.child)) kids.set(n.child, []); kids.get(n.child).push(n); } });
    const wgt = (n) => { if (n.w) return n.w; n.w = 1 + (kids.get(n) || []).reduce((a, k) => a + wgt(k), 0); return n.w; };
    nodes.forEach(wgt);
    const byId = new Map();
    nodes.forEach((n) => { if (!byId.has(n.id) || (byId.get(n.id).kind !== 0 && n.kind === 0)) byId.set(n.id, n); });
    let top = 0, left = 0, right = 0;
    nodes.forEach((n) => { top = Math.min(top, n.y); left = Math.min(left, n.x); right = Math.max(right, n.x); });
    // branches dessinées de l'extérieur vers le tronc
    const branches = nodes.filter((n) => n.child).sort((a, b) => a.w - b.w);
    // bouts de branches : on y met une touffe de feuillage
    const tips = nodes.filter((n) => !n.root && n.kind !== 1 && !(kids.get(n) || []).length);
    return { nodes, roots, byId, branches, tips, top, left, right };
  }, [model, P, gens]);

  const thread = useMemo(() => {
    const set = new Set();
    let n = selected && T.byId.get(selected);
    if (n && n.kind === 1) { set.add(n); n = n.sibOf; }
    while (n) { set.add(n); n = n.child; }
    return set;
  }, [selected, T]);

  // mesures et feuillage
  const measure = useRef(null);
  const widthOf = useMemo(() => {
    const cache = new Map();
    return (t, it) => {
      if (!measure.current) measure.current = document.createElement('canvas').getContext('2d');
      const k = (it ? 'i' : 'r') + t;
      let v = cache.get(k);
      if (v === undefined) {
        measure.current.font = `${it ? 'italic ' : ''}400 100px ${fontFamily}`;
        v = measure.current.measureText(t).width / 100;
        cache.set(k, v);
      }
      return v;
    };
  }, [fontFamily]);
  const paper = useRef(null);
  const tags = useRef(new Map()); // étiquettes déjà mesurées
  const leavesOf = useMemo(() => {
    const cache = new Map();
    return (n) => {
      if (cache.has(n)) return cache.get(n);
      const r = rnd(hash(n.id + n.g));
      const out = [];
      const c = n.child;
      const k = Math.min(12, 3 + Math.floor(Math.hypot(c.x - n.x, c.y - n.y) / 60));
      for (let i = 0; i < k; i++) out.push([0.15 + r() * 0.8, r() < 0.5 ? -1 : 1, 0.6 + r() * 0.7, 9 + r() * 9, LEAF[Math.floor(r() * LEAF.length)]]);
      cache.set(n, out);
      return out;
    };
  }, []);

  // direction « vers l'extérieur » d'un point de la couronne (centre de la couronne en 0, -180)
  const dir = (n) => {
    if (n.root) return [0, -1];
    const dx = n.x, dy = n.y + 180, l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  const curve = (a, b) => {
    // de l'enfant (a) vers le parent (b) : la branche part dans le sens de la croissance
    // (vers l'extérieur de la couronne) puis rejoint le parent en douceur
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    const [ax, ay] = dir(a), [bx, by] = dir(b);
    const k1 = d * 0.42, k2 = d * 0.3;
    // un léger balancement, propre à chaque branche, pour un tracé moins rigide
    const sway = (((hash(b.id + a.id) % 1000) / 1000) - 0.5) * 0.35 * d;
    return [a.x, a.y, a.x + ax * k1 - ay * sway, a.y + ay * k1 + ax * sway, b.x - bx * k2 + by * sway * 0.5, b.y - by * k2 - bx * sway * 0.5, b.x, b.y];
  };
  const onCurve = (c, t) => {
    const u = 1 - t;
    const x = u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6];
    const y = u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7];
    const dx = 3 * u * u * (c[2] - c[0]) + 6 * u * t * (c[4] - c[2]) + 3 * t * t * (c[6] - c[4]);
    const dy = 3 * u * u * (c[3] - c[1]) + 6 * u * t * (c[5] - c[3]) + 3 * t * t * (c[7] - c[5]);
    return [x, y, Math.atan2(dy, dx)];
  };

  const draw = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const S = st.current;
    const { s, dpr } = S;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // parchemin
    if (!paper.current) {
      const pc = document.createElement('canvas');
      pc.width = pc.height = 240;
      const g = pc.getContext('2d');
      g.fillStyle = C.paper;
      g.fillRect(0, 0, 240, 240);
      const r = rnd(7);
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = r() < 0.55 ? 'rgba(120,95,60,0.05)' : 'rgba(255,255,255,0.09)';
        g.fillRect(r() * 240, r() * 240, 1 + r() * 2, 1 + r() * 2);
      }
      paper.current = ctx.createPattern(pc, 'repeat');
    }
    ctx.fillStyle = paper.current;
    ctx.fillRect(0, 0, S.w, S.h);
    const vg = ctx.createRadialGradient(S.w / 2, S.h / 2, Math.min(S.w, S.h) * 0.3, S.w / 2, S.h / 2, Math.max(S.w, S.h) * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(90,65,30,0.2)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, S.w, S.h);

    ctx.translate(S.w / 2 + S.tx, S.h / 2 + S.ty);
    ctx.scale(s, s);
    const px = 1 / s;
    const x0 = (-S.w / 2 - S.tx) / s - 200, x1 = (S.w / 2 - S.tx) / s + 200;
    const y0 = (-S.h / 2 - S.ty) / s - 200, y1 = (S.h / 2 - S.ty) / s + 200;
    const vis = (x, y) => x > x0 && x < x1 && y > y0 && y < y1;

    // sol, racines et tronc
    const groundY = 330;
    const span = Math.max(900, (T.right - T.left) * 0.6);
    ctx.beginPath();
    ctx.ellipse(0, groundY + 60, span, 110, 0, Math.PI, 2 * Math.PI);
    ctx.fillStyle = C.ground;
    ctx.fill();
    ctx.strokeStyle = C.line;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    const gr = rnd(11);
    ctx.beginPath();
    for (let i = 0; i < 260; i++) {
      const gx = (gr() - 0.5) * 2 * span * 0.95;
      const gy = groundY + 60 - 110 * Math.sqrt(Math.max(0, 1 - (gx / span) ** 2)) + gr() * 8;
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + (gr() - 0.5) * 8, gy - 7 - gr() * 10);
    }
    ctx.strokeStyle = 'rgba(70,90,50,0.65)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.lineCap = 'round';
    const rr = rnd(5);
    for (let i = 0; i < 9; i++) {
      const k = i - 4;
      ctx.beginPath();
      ctx.moveTo(k * 22, groundY + 10);
      ctx.quadraticCurveTo(k * 60, groundY + 40, k * 120 + (rr() - 0.5) * 40, groundY + 60 + rr() * 30);
      ctx.strokeStyle = C.bark;
      ctx.lineWidth = 16 - Math.abs(k) * 3;
      ctx.stroke();
    }
    const trunk = (side) => {
      const r = T.roots[side];
      ctx.beginPath();
      ctx.moveTo(side ? 22 : -22, groundY + 10);
      ctx.bezierCurveTo(side ? 30 : -30, groundY - 140, r.x * 0.6, r.y + 120, r.x, r.y + TH / 2);
    };
    ctx.strokeStyle = C.bark;
    ctx.lineWidth = 78;
    trunk(0); ctx.stroke();
    trunk(1); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, groundY + 20);
    ctx.lineTo(0, groundY - 110);
    ctx.lineWidth = 120;
    ctx.stroke();
    ctx.strokeStyle = C.barkLight;
    ctx.lineWidth = 3;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 15, groundY + 15);
      ctx.bezierCurveTo(i * 17, groundY - 40, i * 12, groundY - 80, i * 9 + (i > 0 ? 20 : -20), groundY - 140);
      ctx.stroke();
    }

    // branches
    const wOf = (n) => Math.min(60, 2 + Math.sqrt(n.w) * 2.4);
    const leaves = [];
    for (const n of T.branches) {
      const c = curve(n.child, n);
      const bx0 = Math.min(c[0], c[6]), bx1 = Math.max(c[0], c[6]), by0 = Math.min(c[1], c[7]), by1 = Math.max(c[1], c[7]);
      if (bx1 < x0 || bx0 > x1 || by1 < y0 || by0 > y1) continue;
      const w = wOf(n);
      if (w * s < 0.35) continue;
      ctx.beginPath();
      ctx.moveTo(c[0], c[1]);
      ctx.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]);
      ctx.strokeStyle = C.bark;
      ctx.lineWidth = w;
      ctx.stroke();
      if (w * s > 3) {
        ctx.beginPath();
        ctx.moveTo(c[0] - w * 0.2, c[1]);
        ctx.bezierCurveTo(c[2] - w * 0.2, c[3], c[4] - w * 0.15, c[5], c[6], c[7]);
        ctx.strokeStyle = C.barkLight;
        ctx.lineWidth = Math.max(0.6, w * 0.18);
        ctx.stroke();
      }
      if (s > 0.08) for (const [t, sd, ang, sz, col] of leavesOf(n)) {
        const [lx, ly, a] = onCurve(c, t);
        leaves.push([lx, ly, a + sd * ang, sz, col, w]);
      }
    }
    // touffes de feuillage au bout des branches : elles dessinent la couronne vue de loin
    for (const n of T.tips) {
      if (!vis(n.x, n.y)) continue;
      const r = rnd(hash(n.id + 'tip' + n.g));
      const [dx, dy] = dir(n);
      const m = s < 0.35 ? 3 : 5;
      for (let i = 0; i < m; i++) {
        const a = Math.atan2(dy, dx) + (r() - 0.5) * 2.4;
        const off = 6 + r() * 22;
        leaves.push([n.x + Math.cos(a) * off, n.y + Math.sin(a) * off, a + (r() - 0.5), 16 + r() * 12, LEAF[Math.floor(r() * LEAF.length)], 0]);
      }
    }
    // brindilles des frères et sœurs
    for (const n of T.nodes) {
      if (n.kind !== 1 || !n.sibOf || !vis(n.x, n.y)) continue;
      const a = n.sibOf;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo((a.x + n.x) / 2, Math.min(a.y, n.y) - 30, n.x, n.y);
      ctx.strokeStyle = C.bark;
      ctx.lineWidth = 3;
      ctx.stroke();
      if (s > 0.08) {
        const r = rnd(hash(n.id));
        for (let i = 0; i < 3; i++) leaves.push([n.x + (r() - 0.5) * 30, n.y - 22 - r() * 12, -Math.PI / 2 + (r() - 0.5) * 2, 8 + r() * 6, LEAF[Math.floor(r() * LEAF.length)], 2]);
      }
    }
    // feuilles
    ctx.lineCap = 'butt';
    for (const [lx, ly, a, sz, col, w] of leaves) {
      if (!vis(lx, ly)) continue;
      ctx.save();
      ctx.translate(lx + Math.cos(a) * w * 0.5, ly + Math.sin(a) * w * 0.5);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(sz * 0.5, -sz * 0.45, sz, 0);
      ctx.quadraticCurveTo(sz * 0.5, sz * 0.45, 0, 0);
      ctx.fillStyle = col;
      ctx.fill();
      if (sz * s > 4) {
        ctx.strokeStyle = 'rgba(40,52,30,0.75)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(sz * 0.85, 0);
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
      ctx.restore();
    }

    // fil rouge
    if (thread.size > 1) {
      ctx.strokeStyle = C.thread;
      ctx.lineWidth = 4.5 * Math.max(px, 0.6);
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (const n of thread) {
        if (n.kind === 1 && n.sibOf) {
          ctx.moveTo(n.sibOf.x, n.sibOf.y);
          ctx.quadraticCurveTo((n.sibOf.x + n.x) / 2, Math.min(n.sibOf.y, n.y) - 30, n.x, n.y);
        } else if (n.child) {
          const c = curve(n.child, n);
          ctx.moveTo(c[0], c[1]);
          ctx.bezierCurveTo(c[2], c[3], c[4], c[5], c[6], c[7]);
        }
      }
      ctx.stroke();
    }

    // étiquettes : en entier quand la place le permet, sinon une feuille repère
    // Étiquettes à taille fixe à l'écran, compactes (« Prénom NOM » et dates), ajustées au texte.
    // On les pose par ordre de priorité (Carole et Olivier, la personne choisie, les générations
    // proches, les grandes branches) en sautant celles qui en chevaucheraient une autre.
    const k = S.w < 700 ? 0.9 : 1;
    const fs = FS * k;
    const tagOf = (n) => {
      let t = tags.current.get(n);
      if (!t) {
        const p = P[n.id];
        const nm = splitName(p.n);
        const first = nm.given && widthOf(nm.given + ' ' + nm.sur, false) * FS < 190 ? nm.given : nm.first;
        const l1 = nm.sur ? (first ? first + ' ' + nm.sur : nm.sur) : p.n;
        const l2 = years(p);
        const w = Math.max(64, widthOf(l1, false) * FS, l2 ? widthOf(l2, true) * FS * 0.86 : 0) + 18;
        t = { l1, l2, w, h: l2 ? 38 : 24 };
        tags.current.set(n, t);
      }
      return t;
    };
    const placed = [];
    const free = (cx, cy, w, h) => placed.every((r) => Math.abs(r[0] - cx) * 2 >= r[2] + w + 6 || Math.abs(r[1] - cy) * 2 >= r[3] + h + 4);
    // Carole et Olivier côte à côte au pied, sans se recouvrir
    const rootPos = new Map();
    {
      const [c, o] = T.roots;
      const tc = tagOf(c), to = tagOf(o);
      const mid = ((c.x + o.x) / 2) * s;
      rootPos.set(c, [Math.min(c.x * s, mid - (tc.w * k) / 2 - 5), c.y * s]);
      rootPos.set(o, [Math.max(o.x * s, mid + (to.w * k) / 2 + 5), o.y * s]);
    }
    const cand = T.nodes.filter((n) => vis(n.x, n.y))
      .sort((a, b) => (b.root - a.root) || ((b.id === selected) - (a.id === selected)) || (a.kind === 1) - (b.kind === 1) || a.g - b.g || b.w - a.w);
    const show = new Set();
    for (const n of cand) {
      if (placed.length > 520) break;
      const t = tagOf(n);
      const w = t.w * k, h = t.h * k;
      if (!n.root && n.g > 2 && n.room * s < w * 0.35) continue;
      const [cx, cy] = rootPos.get(n) || [n.x * s, n.y * s];
      if (n.root || n.id === selected || free(cx, cy, w, h)) { placed.push([cx, cy, w, h]); show.add(n); }
    }
    S.shown = show;
    S.rootPos = rootPos;
    const labels = [];
    for (const n of T.nodes) {
      if (!vis(n.x, n.y)) continue;
      const sel = n.id === selected, onT = thread.has(n);
      if (!show.has(n) && !sel) {
        // repère : une petite baie
        const r = Math.max(3.5, Math.min(9, n.room * 0.22));
        ctx.beginPath();
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = n.kind === 1 ? '#A3B884' : onT ? C.thread : '#6B8A55';
        ctx.fill();
        if (r * s > 3) { ctx.strokeStyle = 'rgba(40,52,30,0.7)'; ctx.lineWidth = 0.8 * px; ctx.stroke(); }
        continue;
      }
      labels.push(n);
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const n of labels) {
      const p = P[n.id];
      const t = tagOf(n);
      const w = t.w * k * (n.kind === 1 ? 0.92 : 1), h = t.h * k * (n.kind === 1 ? 0.92 : 1);
      const rp = rootPos.get(n);
      ctx.save();
      if (rp) { ctx.translate(rp[0] * px, rp[1] * px); } else ctx.translate(n.x, n.y);
      ctx.scale(px, px);
      ctx.rotate(((hash(n.id) % 7) - 3) * 0.008);
      ctx.shadowColor = 'rgba(60,40,20,0.25)';
      ctx.shadowBlur = 5;
      ctx.shadowOffsetY = 2;
      ctx.beginPath();
      ctx.rect(-w / 2, -h / 2, w, h);
      ctx.fillStyle = n.kind === 1 ? C.cardSib : C.card;
      ctx.fill();
      ctx.shadowColor = 'transparent';
      const sel = n.id === selected, onT = thread.has(n);
      ctx.strokeStyle = sel ? '#2A1E14' : onT ? C.thread : C.line;
      ctx.lineWidth = sel || onT ? 2.4 : 1;
      ctx.stroke();
      ctx.fillStyle = C.ink;
      const f = fs * (n.kind === 1 ? 0.92 : 1);
      if (t.l2) {
        ctx.font = `400 ${f}px ${fontFamily}`;
        ctx.fillText(t.l1, 0, -h * 0.2);
        ctx.font = `italic 400 ${f * 0.86}px ${fontFamily}`;
        ctx.fillStyle = '#5A4A3A';
        ctx.fillText(t.l2, 0, h * 0.24);
      } else {
        ctx.font = `400 ${f}px ${fontFamily}`;
        ctx.fillText(t.l1, 0, 1);
      }
      if (n.kind !== 1 && (p.an || (model.noticesBy[n.id] || []).length)) {
        ctx.beginPath();
        ctx.arc(w / 2 - 6, -h / 2 + 6, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = C.seal;
        ctx.fill();
      }
      ctx.restore();
    }

    // repère animé après une recherche
    if (S.pulse) {
      const n = T.byId.get(S.pulse.id);
      const k = (performance.now() - S.pulse.t) / 1400;
      if (n && k < 1) {
        if (k >= 0) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, 70 + k * 40, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(158,42,30,${1 - k})`;
          ctx.lineWidth = 3 * px;
          ctx.stroke();
        }
        S.dirty = true;
      } else S.pulse = null;
    }
  };

  const bounds = () => ({ x0: T.left - 120, x1: T.right + 120, y0: T.top - 120, y1: 500 });
  const fitScale = () => {
    const S = st.current, b = bounds();
    return Math.min(S.w / (b.x1 - b.x0), S.h / (b.y1 - b.y0));
  };
  const toGlobal = () => {
    const S = st.current, b = bounds();
    const s = fitScale() * 0.97;
    return { s, tx: (-(b.x0 + b.x1) / 2) * s, ty: (-(b.y0 + b.y1) / 2) * s };
  };
  // ouverture : le pied de l'arbre et les premières générations, lisibles
  const toHome = () => {
    const S = st.current;
    // sur ordinateur : jusqu'aux arrière-grands-parents ; sur téléphone : le pied et deux générations
    const R = S.w < 700 ? radiusOf(2) : radiusOf(4) + 140;
    const s = Math.max(Math.min(S.w / (2 * R), S.h / (R + 560), 1.05), S.w < 700 ? 0.42 : 0);
    return { s, tx: 0, ty: S.h / 2 - 470 * s - 30 };
  };
  const fit = () => { Object.assign(st.current, toHome()); st.current.dirty = true; };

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
      renderFrame(S, canvasRef.current, () => fnRef.current.draw && fnRef.current.draw(), '#F1E8D3');
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => { tags.current = new Map(); }, [fontFamily, T]);
  useEffect(() => { st.current.dirty = true; st.current.content = true; }, [T, selected, hover, thread, fontFamily]);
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
      if (first) fnRef.current.fit();
      S.dirty = true;
      S.content = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => { if (st.current.w !== 800 || st.current.h !== 600) fit(); }, [T]); // eslint-disable-line

  const toWorld = (sx, sy) => {
    const S = st.current;
    return [(sx - S.w / 2 - S.tx) / S.s, (sy - S.h / 2 - S.ty) / S.s];
  };
  const hit = (sx, sy) => {
    const [x, y] = toWorld(sx, sy);
    const S = st.current;
    let best = null, bd = Infinity;
    for (const n of T.nodes) {
      const big = S.shown && S.shown.has(n);
      const t = big && tags.current.get(n);
      const rp = S.rootPos && S.rootPos.get(n);
      const nx = rp ? rp[0] / S.s : n.x, ny = rp ? rp[1] / S.s : n.y;
      const rx = (t ? t.w / 2 : 12) / S.s, ry = (t ? t.h / 2 : 12) / S.s;
      const dx = Math.abs(x - nx), dy = Math.abs(y - ny);
      if (dx <= rx && dy <= ry && dx + dy < bd) { bd = dx + dy; best = n; }
    }
    return best;
  };
  const zoomAt = (sx, sy, f) => {
    const S = st.current;
    const ns = Math.min(Math.max(S.s * f, fitScale() * 0.8), 3);
    const k = ns / S.s;
    const ox = sx - S.w / 2, oy = sy - S.h / 2;
    S.tx = ox - (ox - S.tx) * k;
    S.ty = oy - (oy - S.ty) * k;
    S.s = ns;
    S.anim = null;
    S.dirty = true;
  };
  const animTo = (to, ms = 650) => {
    const S = st.current;
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms };
  };

  useImperativeHandle(ref, () => ({
    zoom: (f) => zoomAt(st.current.w / 2, st.current.h / 2, f),
    fit: () => animTo(toGlobal(), 700),
    home: () => animTo(toHome(), 600),
    focus: (id) => {
      const n = T.byId.get(id);
      const S = st.current;
      if (!n) return false;
      // assez près pour lire son étiquette
      const need = n.root ? S.s : Math.min(2.5, 150 / Math.max(n.room, 1));
      const s = Math.max(S.s, need, (TH + 10) / 230);
      const shift = S.w > 900 ? -S.w * 0.16 : 0;
      const shiftY = S.w < 760 ? -S.h * 0.27 : 0;
      animTo({ s, tx: -n.x * s + shift, ty: -n.y * s + shiftY }, 900);
      S.pulse = { id, t: performance.now() + 700 };
      return true;
    },
    has: (id) => T.byId.has(id),
  }), [T]); // eslint-disable-line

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
  return (
    <div ref={wrapRef} className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel" role="img" aria-label="Arbre généalogique dessiné à l'ancienne, de Carole van Hille et Olivier Certain" />
      {hp && (
        <div className="tip" style={{ left: Math.min(hover.x + 16, st.current.w - 300), top: hover.y + 16 }}>
          <strong>{hp.n}</strong>
          {years(hp) && <span className="tip-y">{years(hp)}</span>}
          {hrel && <span className="tip-r">{hrel}</span>}
          {hp.an && <span className="tip-a">{hp.an.length > 160 ? hp.an.slice(0, 157).replace(/\s\S*$/, '') + '…' : hp.an}</span>}
        </div>
      )}
    </div>
  );
});

export default Crown;
