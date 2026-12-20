'use client';
import { renderFrame } from '@/lib/canvasFrame';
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

const Tree = forwardRef(function Tree({ model, gens, side, branch, colorMode, selected, onSelect, fontFamily }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 1, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, anim: null, pulse: null });
  const [hover, setHover] = useState(null);
  const [vw, setVw] = useState(0); // largeur de l'écran, pour la mise en page
  const P = model.P;

  // une branche (ancêtres d'un grand-parent) ou tout l'arbre
  const roots = branch && P[branch] ? [branch] : side === 'c' ? ['carole'] : side === 'o' ? ['olivier'] : ['carole', 'olivier'];
  const L = useMemo(() => layoutTree(P, roots, gens === 'all' ? Infinity : gens, 1, 'centre', true), [P, side, gens, branch]); // eslint-disable-line
  const all = useMemo(() => L.nodes.concat(L.sibs), [L]);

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
    if (n && n.sib) { set.add(n); n = n.sibOf; }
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
      const v = { given: pre + nm.first, first: pre + nm.first, sur: nm.sur, y: n.ref ? 'déjà plus haut' : y };
      cache.set(n, v);
      return v;
    };
  }, [P]);

  // Géométrie : largeur d'une colonne (u), orientation et hauteur de chaque rangée.
  const G = useMemo(() => {
    const byGen = [];
    all.forEach((n) => (byGen[n.gen] ||= []).push(n.x));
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
  }, [L, all, vw]);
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
      if (!n.kids.length && !n.sibs.length) continue;
      const [x, y] = pos(n);
      const d = dim(n);
      // la fratrie (la personne et ses frères et sœurs) pend à une même barre, reliée aux parents
      const gx = [x, ...n.sibs.map((b) => b.x * G.u)];
      const kxs = n.kids.map((k) => k.x * G.u);
      const lo = Math.min(...gx, ...kxs), hi = Math.max(...gx, ...kxs);
      if (hi < x0 || lo > x1 || y - d.h / 2 - GAPY > y1 || y + d.h / 2 < y0 - GAPY) continue;
      const midY = y - d.h / 2 - GAPY / 2;
      for (const gxx of gx) { ctx.moveTo(gxx, y - d.h / 2); ctx.lineTo(gxx, midY); }
      ctx.moveTo(lo, midY);
      ctx.lineTo(hi, midY);
      if (n.kids.length) {
        const kd = G.rows[n.gen + 1];
        for (const kx of kxs) { ctx.moveTo(kx, midY); ctx.lineTo(kx, kd.y + kd.h / 2); }
      }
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
      if (n && n.sib) {
        const [x, y] = pos(n), [ax] = pos(n.sibOf);
        const midY = y - dim(n).h / 2 - GAPY / 2;
        ctx.moveTo(x, y - dim(n).h / 2);
        ctx.lineTo(x, midY);
        ctx.lineTo(ax, midY);
        ctx.lineTo(ax, y - dim(n).h / 2);
        n = n.sibOf;
      }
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
    const showText = fpx >= 9;
    for (const n of all) {
      if (!vis(n)) continue;
      const [x, y] = pos(n);
      const { w: BW, h: BH, v: vert } = dim(n);
      const base = n.sib ? mix(colorOf(n.sibOf.id), '#FFFFFF', 0.6) : colorOf(n.id);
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

    // Vue globale : quand les noms ne tiennent plus dans les cases, on écrit le nom de chaque
    // branche sur sa zone, aussi finement que la place le permet.
    if (!showText) {
      const labels = [];
      const small = S.w < 760; // téléphone : étiquettes plus petites, donc plus nombreuses
      const [wSplit, wMin, f1, f2, lh] = small ? [96, 54, 13, 11, 40] : [150, 80, 16, 13, 48];
      const wpx = (n) => (n.ext[1] - n.ext[0] + 1) * G.u * s;
      const walk = (n) => {
        const ks = n.kids.filter((k) => !k.ref && k.ext && wpx(k) >= wSplit);
        if (ks.length && n.kids.every((k) => k.ref || wpx(k) >= wSplit)) ks.forEach(walk);
        else if (wpx(n) >= wMin) labels.push(n);
      };
      L.roots.forEach((r) => r.kids.forEach((k) => !k.ref && walk(k)));
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      S.branchHits = [];
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const n of labels) {
        const cx = ((n.ext[0] + n.ext[1]) / 2) * G.u * s + S.w / 2 + S.tx;
        const top = G.rows[Math.min(n.ext[2], G.rows.length - 1)].y, bot = G.rows[n.gen].y;
        const cy = ((top + bot) / 2) * s + S.h / 2 + S.ty;
        if (cx < -100 || cx > S.w + 100 || cy < -40 || cy > S.h + 40) continue;
        const nm = splitName(P[n.id].n);
        const t1 = nm.sur || P[n.id].n;
        const t2 = 'branche de ' + nm.first;
        ctx.font = `700 ${f1}px ${fontFamily}`;
        const w1 = ctx.measureText(t1).width;
        ctx.font = `400 ${f2}px ${fontFamily}`;
        const w2 = ctx.measureText(t2).width;
        const bw = Math.max(w1, w2) + (small ? 14 : 22);
        S.branchHits.push({ x: cx - bw / 2, y: cy - lh / 2, w: bw, h: lh, n });
        ctx.beginPath();
        ctx.roundRect(cx - bw / 2, cy - lh / 2, bw, lh, 10);
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fill();
        ctx.strokeStyle = colorOf(n.id);
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#111A2E';
        ctx.font = `700 ${f1}px ${fontFamily}`;
        ctx.fillText(t1, cx, cy - lh / 6);
        ctx.font = `400 ${f2}px ${fontFamily}`;
        ctx.fillStyle = '#3A4459';
        ctx.fillText(t2, cx, cy + lh / 4);
      }
      // aide : comment ouvrir une branche
      if (labels.length) {
        const t = (S.w < 760 ? 'Touchez' : 'Cliquez sur') + ' un nom de branche pour l’agrandir';
        ctx.font = `600 13px ${fontFamily}`;
        const tw = ctx.measureText(t).width + 28;
        const hx = S.w / 2, hy = S.h - (S.w < 760 ? 78 : 30);
        ctx.beginPath();
        ctx.roundRect(hx - tw / 2, hy - 15, tw, 30, 15);
        ctx.fillStyle = 'rgba(17,26,46,0.78)';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(t, hx, hy);
      }
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.translate(S.w / 2 + S.tx, S.h / 2 + S.ty);
      ctx.scale(s, s);
    }

    if (showText) S.branchHits = [];
    // Repères au bord de l'écran : les parents d'une personne visible, quand ils sont hors champ.
    S.chips = [];
    if (showText) {
      const sx0 = (-S.w / 2 - S.tx) / s, sx1 = (S.w / 2 - S.tx) / s;
      const sy0 = (-S.h / 2 - S.ty) / s, sy1 = (S.h / 2 - S.ty) / s;
      const want = new Map();
      for (const n of L.nodes) {
        const [x, y] = pos(n);
        if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue;
        for (const k of n.kids) {
          const [kx, ky] = pos(k);
          if (kx >= sx0 && kx <= sx1) continue;
          if (ky < sy0 - 20 || ky > sy1 + 20) continue;
          want.set(k, kx < sx0 ? 'L' : 'R');
        }
      }
      ctx.setTransform(S.dpr, 0, 0, S.dpr, 0, 0);
      ctx.font = `600 13px ${fontFamily}`;
      ctx.textBaseline = 'middle';
      const used = { L: [], R: [] };
      for (const [k, sd] of want) {
        const nm = splitName(P[k.id].n);
        const t = sd === 'L' ? `← ${nm.first} ${nm.sur}` : `${nm.first} ${nm.sur} →`;
        const tw = ctx.measureText(t).width + 20;
        let cy = Math.min(Math.max(pos(k)[1] * s + S.h / 2 + S.ty, 70), S.h - 60);
        while (used[sd].some((u) => Math.abs(u - cy) < 34)) cy += 34;
        used[sd].push(cy);
        const cx = sd === 'L' ? 8 : S.w - 8 - tw;
        ctx.beginPath();
        ctx.roundRect(cx, cy - 15, tw, 30, 15);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = colorOf(k.id);
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#111A2E';
        ctx.textAlign = 'center';
        ctx.fillText(t, cx + tw / 2, cy);
        S.chips.push({ x: cx, y: cy - 15, w: tw, h: 30, n: k });
      }
      ctx.translate(S.w / 2 + S.tx, S.h / 2 + S.ty);
      ctx.scale(s, s);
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

  // largeur cachée à gauche par le panneau des réglages ouvert (écrans larges seulement)
  const panelInset = () => {
    const S = st.current;
    const el = wrapRef.current && wrapRef.current.parentElement && wrapRef.current.parentElement.querySelector('.wheel-tools:not(.closed)');
    if (!el || S.w < 900) return 0;
    const r = el.getBoundingClientRect(), w = wrapRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(r.right - w.left + 8, S.w * 0.35));
  };
  // échelle où tout l'arbre tient à l'écran
  const fitScale = () => {
    const S = st.current;
    const W = (L.maxX - L.minX) * G.u + HW + 40;
    const H = G.bottom - G.top + 90;
    return Math.min((S.w - panelInset()) / W, S.h / H);
  };
  const center = () => [(-(L.minX + L.maxX) / 2) * G.u, -(G.top + G.bottom) / 2];

  // cadrage d'ouverture : tout l'arbre s'il tient à taille normale ; sinon Carole et Olivier en bas
  const fit = () => {
    const S = st.current;
    const f = fitScale();
    // une branche est toujours montrée en entier : on dézoome autant qu'il faut
    if (f >= 0.8 || branch) {
      const [cx, cy] = center();
      S.s = Math.min(f * 0.97, 1.2);
      S.tx = cx * S.s + panelInset() / 2;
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
      renderFrame(S, canvasRef.current, () => fnRef.current.draw && fnRef.current.draw(), null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => { st.current.dirty = true; st.current.content = true; }, [L, G, selected, hover, thread, colorOf]);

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
      S.content = true;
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
    for (const n of all) {
      const [nx, ny] = pos(n);
      const d = dim(n);
      if (Math.abs(x - nx) <= d.w / 2 && Math.abs(y - ny) <= d.h / 2) return n;
    }
    return null;
  };

  const zoomAt = (sx, sy, f) => {
    const S = st.current;
    // on peut dézoomer jusqu'à voir tout l'arbre ; les noms de branches prennent alors le relais
    const lo = Math.min(fitScale() * 0.9, 0.8);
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
      const [cx, cy] = center();
      const s = Math.min(fitScale() * 0.96, 1.2);
      S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to: { s, tx: cx * s + panelInset() / 2, ty: cy * s }, t0: performance.now(), ms: 700 };
    },
    home: () => {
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

  // ouvrir une branche (vue globale) : on zoome jusqu'à lire les noms, en gardant la branche
  // entière à l'écran si elle tient, sinon sa base (la personne et ses parents) en bas de l'écran
  const zoomBranch = (n) => {
    const S = st.current;
    const inset = panelInset();
    const xa = n.ext[0] * G.u - HW / 2, xb = n.ext[1] * G.u + HW / 2;
    const ytop = G.rows[Math.min(n.ext[2], G.rows.length - 1)].y - G.rows[Math.min(n.ext[2], G.rows.length - 1)].h / 2;
    const ybot = G.rows[n.gen].y + G.rows[n.gen].h / 2;
    const readable = 10 / FS; // noms lisibles (10 px à l'écran)
    const fitS = Math.min((S.w - inset - 40) / (xb - xa), (S.h - 120) / (ybot - ytop));
    const s = Math.min(Math.max(fitS, readable), 1.2);
    const [nx] = pos(n);
    const cxw = fitS >= readable ? (xa + xb) / 2 : nx;
    const cyw = fitS >= readable ? (ytop + ybot) / 2 : ybot - (S.h * 0.42) / s;
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to: { s, tx: -cxw * s + inset / 2, ty: -cyw * s }, t0: performance.now(), ms: 750 };
  };
  // zoom animé autour d'un point de l'écran (double toucher)
  const zoomAnim = (sx, sy, f) => {
    const S = st.current;
    const ns = Math.min(Math.max(S.s * f, Math.min(fitScale() * 0.9, 0.8)), 2.2);
    const k = ns / S.s;
    const ox = sx - S.w / 2, oy = sy - S.h / 2;
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to: { s: ns, tx: ox - (ox - S.tx) * k, ty: oy - (oy - S.ty) * k }, t0: performance.now(), ms: 350 };
  };
  // glisser jusqu'à une personne, sans changer le zoom
  const panTo = (n) => {
    const S = st.current;
    const [x, y] = pos(n);
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to: { s: S.s, tx: -x * S.s, ty: -y * S.s }, t0: performance.now(), ms: 650 };
  };
  fnRef.current = { draw, hit, zoomAt, onSelect, setHover, fit, panTo, zoomBranch, zoomAnim };

  useEffect(() => {
    const c = canvasRef.current;
    const F = () => fnRef.current;
    const ptrs = new Map();
    let moved = 0, last = null, pinch = null, lastTap = null;
    const inBox = (p, q) => p[0] >= q.x && p[0] <= q.x + q.w && p[1] >= q.y && p[1] <= q.y + q.h;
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
        const onChip = (st.current.chips || []).some((q) => inBox(p, q)) || (st.current.branchHits || []).some((q) => inBox(p, q));
        const h = onChip ? null : F().hit(p[0], p[1]);
        F().setHover(h ? { n: h, x: p[0], y: p[1] } : null);
        c.style.cursor = h || onChip ? 'pointer' : 'grab';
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
        const chip = (st.current.chips || []).find((c) => p[0] >= c.x && p[0] <= c.x + c.w && p[1] >= c.y && p[1] <= c.y + c.h);
        if (chip) { F().panTo(chip.n); return; }
        const bh = (st.current.branchHits || []).find((q) => inBox(p, q));
        if (bh) { F().zoomBranch(bh.n); lastTap = null; return; }
        const h = F().hit(p[0], p[1]);
        const now = performance.now();
        // double toucher sur le fond : on zoome
        if (!h && lastTap && now - lastTap.t < 330 && Math.hypot(p[0] - lastTap.p[0], p[1] - lastTap.p[1]) < 30) {
          F().zoomAnim(p[0], p[1], 2);
          lastTap = null;
          return;
        }
        lastTap = h ? null : { t: now, p };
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
