'use client';
import { renderFrame } from '@/lib/canvasFrame';
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, THREAD, BRANCHES } from '@/lib/colors';
import { years, relation, pathToRoot } from '@/lib/model';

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

const FS = 14; // taille normale du texte au centre de la roue, en pixels
const FMAX = 17; // taille maximale d'un nom à l'écran quand on zoome fort
// Tailles de référence : une échelle fixe où chaque taille vaut 0,75 fois la précédente.
// La plus grande est réglée sur les prénoms du premier anneau ; chaque case prend la plus
// grande taille de l'échelle qui tient, et ses dates, fonction et conjoint la taille suivante.
// À l'écran, on ne voit donc que 3 ou 4 tailles à la fois.
const STEP = 0.75;
const DK = STEP; // dates, fonction et conjoint : une taille de l'échelle en dessous du nom
const GREEK = 2.2; // en dessous (pixels), le texte est figuré par un trait fin, invisible sinon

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
      const [id, r0, r1, a0, s, kind, br, ring, lines, grp] = row;
      const mid = (a0 + s / 2) % 360;
      const isC = mid >= 90 && mid < 270;
      if (side === 'c' && !isC) continue;
      if (side === 'o' && isC) continue;
      const [b0, bs] = remap(a0, s, side);
      const p = P[id];
      const w = { id, r0, r1, a0: b0, s: bs, kind, br, ring, lines, p, blk: grp ? grp[0] : -1, anc: grp ? !!grp[1] : kind !== 1, up: grp ? grp[2] : -1 };
      w.lin = model.lineage ? model.lineage.of(id) : null;
      w.col = wedgeColor(colorMode, w, p, w.lin);
      w.mid = (b0 + bs / 2) * RAD;
      w.rm = (r0 + r1) / 2;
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
  // Comme sur l'ancien site : chaque case porte toutes ses lignes (nom complet, dates, fonction,
  // conjoint). La taille du texte est calculée une fois pour toutes sur la case elle-même, en
  // unités du dessin : elle suit donc le zoom, et rien n'est jamais caché.
  const layouts = useMemo(() => {
    const res = new Map();
    for (const w of items) {
      let lines = (w.lines || []).filter((l) => l && l[0]);
      if (!lines.length) lines = [[w.p ? w.p.n : w.id, 1]];
      // si la première ligne n'est pas le nom (cas rare), on le remet en tête
      if (!lines[0][1] && w.p) lines = [[(w.kind === 2 ? '↺ ' : '') + w.p.n, 1], ...lines];
      const len = (w.r1 - w.r0) * 0.9; // longueur disponible le long du rayon
      const thick = w.rm * w.s * RAD * 0.9; // épaisseur disponible
      const sr = Math.min(w.s * RAD, Math.PI * 0.95);
      const chord = 2 * w.r0 * Math.sin(sr / 2) * 0.88; // largeur droite au bord intérieur
      const sag = w.r1 * (1 - Math.cos(sr / 2)); // la courbure mange un peu de hauteur
      const fitOf = (ls) => {
        let wmax = 0;
        for (const [t, b] of ls) wmax = Math.max(wmax, b ? widthOf(t, true) : widthOf(t, false) * DK);
        wmax = Math.max(wmax, 0.01);
        const nb = ls.filter(([, b], i) => i === 0 || b).length; // lignes à la taille du nom
        const hUnits = 1.18 * (nb + (ls.length - nb) * DK); // hauteur du bloc pour une taille 1
        // texte le long du rayon (cases fines) ou le long de l'arc (cases larges près du centre) :
        // on garde le sens qui donne le plus grand texte
        const fRad = Math.min(len / wmax, thick / hUnits);
        const fArc = Math.min(chord / wmax, Math.max(0, (w.r1 - w.r0) * 0.88 - sag) / hUnits);
        const arc = fArc > fRad * 1.15;
        return { lines: ls, f: arc ? fArc : fRad, arc };
      };
      // comme sur l'ancien site, un nom long peut passer sur deux lignes si le texte y gagne
      let best = fitOf(lines);
      const words = lines[0][0].split(' ');
      if (words.length >= 2) {
        let cut = 1, gap = Infinity;
        for (let i = 1; i < words.length; i++) {
          const d = Math.abs(widthOf(words.slice(0, i).join(' '), true) - widthOf(words.slice(i).join(' '), true));
          if (d < gap) { gap = d; cut = i; }
        }
        const two = fitOf([[words.slice(0, cut).join(' '), 1], [words.slice(cut).join(' '), 1], ...lines.slice(1)]);
        if (two.f > best.f * 1.08) best = two;
      }
      const one = fitOf(lines);
      res.set(w, { lines: best.lines, f: best.f > 0 ? best.f : 0, arc: best.arc, one });
    }
    // Tailles harmonisées :
    // 1. échelle fixe de tailles, la plus grande réglée sur le premier anneau ;
    // 2. les deux parents d'une même personne ont la même taille (Bernadette = Gérard Émile) :
    //    la plus grande qui tient dans les deux cases ;
    // 3. dans une fratrie, frères et sœurs prennent une seule taille, celle de l'ancêtre si elle
    //    tient chez au moins les trois quarts d'entre eux, sinon la suivante qui tient ; ceux qui
    //    manquent encore de place (nom très long, fratrie nombreuse) descendent seuls.
    // Règle (choix de Nils, 15 décembre 2026) : une seule taille par cercle, quelle que soit la
    // largeur de la case. La taille du cercle est la plus grande de l'échelle qui tient dans
    // presque toutes ses cases (RING_OK) ; les cases trop étroites descendent ensemble aux tailles
    // suivantes de la même échelle, donc toutes les petites cases d'un cercle ont la même taille.
    // Un cercle n'a jamais un texte plus grand que le cercle qui est plus près du centre.
    const RING_OK = 0.8;
    const inner = Math.min(...items.map((w) => w.ring));
    const fits = items.filter((w) => w.ring === inner && w.kind !== 2).map((w) => res.get(w).f).filter((f) => f > 0).sort((a, b) => a - b);
    const top = fits.length ? fits[Math.floor(fits.length * (1 - RING_OK))] : 0;
    if (top > 0) {
      const lvl = new Map(); // case -> rang dans l'échelle (0 = la plus grande)
      const lvOf = (f) => (!(f > 0) ? 99 : f >= top ? 0 : Math.ceil(Math.log(f / top) / Math.log(STEP) - 1e-9));
      const rings = new Map();
      for (const w of items) {
        lvl.set(w, lvOf(res.get(w).f));
        if (!rings.has(w.ring)) rings.set(w.ring, []);
        rings.get(w.ring).push(w);
      }
      let prev = 0;
      for (const r of [...rings.keys()].sort((a, b) => a - b)) {
        const ws = rings.get(r);
        // la taille du cercle se règle sur les cases des ancêtres (les plus larges) ; dans les
        // anneaux extérieurs, les frères et sœurs n'ont souvent qu'un mince quartier
        const anc = ws.filter((w) => w.kind === 0 && w.anc);
        const ks = (anc.length ? anc : ws.filter((w) => w.kind !== 2)).map((w) => lvl.get(w)).filter((k) => k < 99).sort((a, b) => a - b);
        let base = ks.length ? ks[Math.min(ks.length - 1, Math.floor((ks.length - 1) * RING_OK))] : prev;
        base = Math.max(base, prev);
        prev = base;
        // dans les cases trop étroites, une seule taille plus petite : celle qui tient dans presque
        // toutes ; les très rares cases encore trop étroites descendent d'un cran de plus
        const over = ws.map((w) => lvl.get(w)).filter((k) => k > base && k < 99).sort((a, b) => a - b);
        const small = over.length ? over[Math.min(over.length - 1, Math.floor((over.length - 1) * RING_OK))] : base;
        for (const w of ws) {
          const k = lvl.get(w);
          lvl.set(w, k <= base ? base : k <= small ? small : k);
        }
      }
      for (const w of items) {
        const lay = res.get(w);
        if (!(lay.f > 0)) continue;
        lay.f = top * STEP ** lvl.get(w);
        // si la taille finale tient sur une ligne, le nom reste sur une ligne
        if (lay.one && lay.one.f >= lay.f) { lay.lines = lay.one.lines; lay.arc = lay.one.arc; }
      }
    }
    res.top = top;
    return res;
  }, [items, widthOf]);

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

    // étiquettes : nom complet, dates, fonction et conjoint sur chaque case, quel que soit le zoom.
    // La taille vient de la case (voir layouts) ; on la plafonne seulement quand on zoome fort.
    // plafond quand on zoome fort : la plus grande taille de l'échelle qui reste sous FMAX
    // pixels, pour ne pas créer une taille de plus
    const top = layouts.top || 0;
    const capW = top > 0 && top * s > FMAX ? top * STEP ** Math.ceil(Math.log(FMAX / (top * s)) / Math.log(STEP)) : top > 0 ? top : FMAX * px;
    for (const w of items) {
      const lay = layouts.get(w);
      if (!lay || !lay.f || !visible(w)) continue;
      const f = Math.min(lay.f, capW); // taille du nom, en unités du dessin
      const fpx = f * s; // la même, en pixels
      const { lines } = lay;
      const n = lines.length;
      const lh = f * 1.18;
      // positions verticales : le nom puis les lignes plus petites, bloc centré dans la case
      const hs = lines.map(([, b], i) => (i === 0 || b ? lh : lh * DK));
      const total = hs.reduce((a, b) => a + b, 0);
      ctx.save();
      if (lay.arc) {
        // bloc droit centré dans la case, posé perpendiculairement au rayon, jamais à l'envers
        const rc = (w.r0 + w.r1) / 2 - (w.r1 * (1 - Math.cos(Math.min(w.s * RAD, Math.PI * 0.95) / 2))) / 2;
        ctx.translate(Math.cos(w.mid) * rc, Math.sin(w.mid) * rc);
        ctx.rotate(Math.sin(w.mid) > 0.0001 ? w.mid - Math.PI / 2 : w.mid + Math.PI / 2);
      } else {
        const left = Math.cos(w.mid) < -0.0001;
        ctx.translate(Math.cos(w.mid) * w.rm, Math.sin(w.mid) * w.rm);
        ctx.rotate(left ? w.mid + Math.PI : w.mid);
      }
      if (fpx < GREEK) {
        // trop petit pour être tracé lettre à lettre : un trait de la longueur du texte
        ctx.globalAlpha = 0.45;
        ctx.fillStyle = w.col.ink;
        let y = -total / 2;
        lines.forEach(([t, b], i) => {
          const k = i === 0 || b ? 1 : DK;
          const tw = (b ? widthOf(t, true) : widthOf(t, false)) * f * k;
          ctx.fillRect(-tw / 2, y + hs[i] * 0.3, tw, Math.max(f * k * 0.45, 0.6 * px));
          y += hs[i];
        });
        ctx.restore();
        continue;
      }
      ctx.fillStyle = w.col.ink;
      let y = -total / 2;
      lines.forEach(([t, b], i) => {
        const k = i === 0 || b ? 1 : DK;
        ctx.font = `${b ? 600 : 400} ${f * k}px ${fontFamily}`;
        ctx.fillText(t, 0, y + hs[i] / 2);
        y += hs[i];
      });
      ctx.restore();
    }
    // pas de pastilles « à savoir » sur la roue (jugées pas jolies, 9 décembre 2026) :
    // l'anecdote et les récits restent dans la fiche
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
    // case choisie : l'occurrence touchée (implexe) si elle est encore dans la roue, sinon la première
    const sel = selected && (S.selW && S.selW.id === selected && S.selItems === items ? S.selW : byId.get(selected));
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
      renderFrame(S, canvasRef.current, () => fnRef.current.draw && fnRef.current.draw(), null);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    st.current.dirty = true;
    st.current.content = true;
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
      S.content = true;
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
    has: (id) => byId.has(id),
  }), [byId, items, maxR]);

  // centre la roue sur une case précise (et la retient comme case choisie)
  function focusItem(w) {
    const S = st.current;
    if (!w) return false;
    const id = w.id;
    S.selW = w;
    S.selItems = items;
    const x = Math.cos(w.mid) * w.rm, y = Math.sin(w.mid) * w.rm;
    const thick = Math.max(w.r1 - w.r0, Math.min(w.rm * w.s * RAD, (w.r1 - w.r0) * 3));
    const ns = Math.min(Math.min(S.w, S.h) * 0.2 / thick, (Math.min(S.w, S.h) / (2 * maxR)) * 120);
    // laisser la place à la fiche à droite sur grand écran
    const shift = S.w > 900 ? -S.w * 0.16 : 0;
    const shiftY = S.w < 760 ? -S.h * 0.27 : 0;
    const to = { s: ns, tx: -x * ns + shift, ty: -y * ns + shiftY };
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms: 900 };
    S.pulse = { id, t: performance.now() + 700 };
    S.dirty = true;
    return true;
  }

  fnRef.current = { draw, hit, zoomAt, onSelect, onHover, setHover, items };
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
        const S = st.current;
        S.selW = h && h.w ? h.w : null;
        S.selItems = F().items;
        S.dirty = true;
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
