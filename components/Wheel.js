'use client';
import { renderFrame } from '@/lib/canvasFrame';
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, deep, THREAD, BRANCHES } from '@/lib/colors';
import { shortName, firstName } from '@/lib/names';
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

// Taille du texte : la même partout et à tous les zooms, en pixels à l'écran (décision du 23 décembre
// 2026, Roman). Une taille pour les noms, une pour les dates et la fonction. Une case trop petite pour
// son nom garde seulement sa couleur ; le nom vient au survol, au toucher ou en zoomant.
const NAME = 13;
const SUB = 11;
const LH_NAME = 15.5; // hauteur d'une ligne de nom
const LH_SUB = 13; // hauteur d'une ligne de dates ou de fonction
const PAD = 3; // marge entre le texte et le bord de la case
const FICHE = 410; // largeur de la fiche ouverte (app/globals.css)
const DBL = 350; // deux touchers en moins de 350 ms : ouvrir la roue de la personne

const Wheel = forwardRef(function Wheel({ model, data, side: sideAsked, colorMode, selected, onSelect, onOpenWheel, fontFamily, onHover }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ s: 0.03, tx: 0, ty: 0, w: 800, h: 600, dpr: 1, dirty: true, pulse: null, anim: null });
  const [hover, setHover] = useState(null);

  const P = model.P;
  const root = data.root || null; // roue d'une seule personne (sinon Carole et Olivier)
  const side = root ? 'both' : sideAsked;
  const short = data.rings.length <= 7; // roue courte (5 générations) : elle tient entière à l'écran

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
  // roue courte : ancêtres du bord dont on connaît les parents (la branche continue)
  const lastRing = useMemo(() => Math.max(...items.map((w) => w.ring)), [items]);
  const goesOn = (w) => short && w.kind === 0 && w.ring === lastRing && ((w.p && w.p.par) || []).some((x) => P[x.id]);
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

  // Versions possibles du texte de chaque case, de la plus complète à la plus courte, avec leur
  // largeur et leur hauteur en pixels : nom, dates et fonction ; nom et dates ; nom seul. À chaque
  // fois, sur une ligne ou avec le nom coupé en deux.
  const labels = useMemo(() => {
    const res = new Map();
    for (const w of items) {
      let lines = (w.lines || []).filter((l) => l && l[0]);
      if (!lines.length) lines = [[w.p ? w.p.n : w.id, 1]];
      // si la première ligne n'est pas le nom (cas rare), on le remet en tête
      if (!lines[0][1] && w.p) lines = [[(w.kind === 2 ? '↺ ' : '') + w.p.n, 1], ...lines];
      const names = [[lines[0][0]]];
      // coupure possible à un espace ou après un trait d'union (« Claude- / Marguerite »)
      const words = lines[0][0].split(/ |(?<=-)/);
      const join = (ws) => ws.join(' ').replace(/- /g, '-');
      // en deux ou trois lignes, coupées là où la ligne la plus longue est la plus courte
      const wide = (ls) => Math.max(...ls.map((t) => widthOf(t, true)));
      const best = (cuts) => cuts.filter((ls) => ls[0] !== '↺').sort((x, y) => wide(x) - wide(y))[0];
      const n = words.length;
      const two = [], three = [];
      const sp = lines[0][0].split(' '); // d'abord une coupure à un espace (« Rose-Marie / Piat »)
      const spaced = best(sp.slice(1).map((_, i) => [sp.slice(0, i + 1).join(' '), sp.slice(i + 1).join(' ')]));
      if (spaced) names.push(spaced);
      for (let i = 1; i < n; i++) {
        two.push([join(words.slice(0, i)), join(words.slice(i))]);
        for (let j = i + 1; j < n; j++) three.push([join(words.slice(0, i)), join(words.slice(i, j)), join(words.slice(j))]);
      }
      if (best(two)) names.push(best(two));
      if (best(three)) names.push(best(three));
      // frère, sœur ou renvoi : le prénom seul si le nom entier ne tient pas
      const alone = w.p && !(w.kind === 0 && w.anc) ? (w.kind === 2 ? '↺ ' : '') + firstName(w.p.n) : null;
      const rest = lines.slice(1).map((l) => l[0]);
      const subs = rest.length > 1 ? [rest, rest.slice(0, 1), []] : rest.length ? [rest, []] : [[]];
      const vs = [];
      subs.forEach((sub, rank) => names.forEach((nm) => {
        const ls = [...nm.map((t) => [t, 1]), ...sub.map((t) => [t, 0])];
        const bw = Math.max(...ls.map(([t, b]) => widthOf(t, !!b) * (b ? NAME : SUB)));
        vs.push({ ls, bw, bh: nm.length * LH_NAME + sub.length * LH_SUB, rank });
      }));
      if (alone && alone !== lines[0][0]) vs.push({ ls: [[alone, 1]], bw: widthOf(alone, true) * NAME, bh: LH_NAME, rank: 3 });
      res.set(w, vs);
    }
    return res;
  }, [items, widthOf]);

  // Place du texte dans une case à l'échelle s : droit en travers de la case (arc) ou le long du
  // rayon. Renvoie la version la plus complète qui tient, ou null.
  const place = (w, s) => {
    const r0 = w.r0 * s + PAD, r1 = w.r1 * s - PAD;
    const half = Math.min((w.s * RAD) / 2, Math.PI * 0.48);
    const tan = Math.tan(half);
    if (r1 - r0 < LH_NAME || (w.r1 * s) * w.s * RAD < LH_NAME) return null;
    for (const v of labels.get(w)) {
      // en travers : les coins du haut restent sous le bord, ceux du bas entre les deux côtés
      const top = Math.sqrt(Math.max(0, r1 * r1 - (v.bw * v.bw) / 4)) - v.bh / 2;
      const low = Math.max(r0 + v.bh / 2, (v.bw / 2 + PAD) / tan + v.bh / 2);
      if (low <= top) return { v, arc: true, rc: Math.max(low, Math.min(top, (w.rm * s))) };
      // le long du rayon : le bout du côté du centre est le plus étroit
      const far = r1 - v.bw / 2;
      const near = Math.max(r0 + v.bw / 2, (v.bh / 2 + 1) / tan + v.bw / 2);
      if (near <= far) return { v, arc: false, rc: Math.max(near, Math.min(far, w.rm * s)) };
    }
    return null;
  };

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
    const path = pathToRoot(model, selected, root ? [root] : undefined);
    if (!path) return null;
    return path;
  }, [selected, model, root]);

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
      if (goesOn(w)) {
        // un trait au bord : cet ancêtre a des parents connus, sa roue continue
        const m = Math.min(0.12 * (a1 - a0), (3 * px) / w.r1);
        ctx.beginPath();
        ctx.arc(0, 0, w.r1 + 5 * px, a0 + m, a1 - m);
        ctx.strokeStyle = deep(w.col.base || '#8D99AB');
        ctx.lineWidth = 3 * px;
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
      for (const [t, b] of lines) {
        const h = (b ? LH_NAME : LH_SUB) * px;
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
      nameAt([[f, 1], ...(r.length ? [[r.join(' '), 1]] : []), ...(years(P[root]) ? [[years(P[root]), 0]] : [])], 0);
    } else {
      if (side !== 'o') nameAt([['Carole', 1]], side === 'both' ? -centerR * 0.47 : 0);
      if (side !== 'c') nameAt([['Olivier', 1]], side === 'both' ? centerR * 0.47 : 0);
    }

    // étiquettes : la version la plus complète qui tient dans la case, toujours à la même taille
    for (const w of items) {
      if (!visible(w)) continue;
      const lay = place(w, s);
      if (!lay) continue;
      const rc = lay.rc * px;
      ctx.save();
      ctx.translate(Math.cos(w.mid) * rc, Math.sin(w.mid) * rc);
      // jamais à l'envers
      if (lay.arc) ctx.rotate(Math.sin(w.mid) > 0.0001 ? w.mid - Math.PI / 2 : w.mid + Math.PI / 2);
      else ctx.rotate(Math.cos(w.mid) < -0.0001 ? w.mid + Math.PI : w.mid);
      write(lay.v.ls, 0, 0, w.col.ink);
      ctx.restore();
    }
    // pas de pastilles « à savoir » sur la roue (jugées pas jolies, 9 décembre 2026) :
    // l'anecdote et les récits restent dans la fiche
    // fil rouge
    if (thread && selected && short) {
      // roue courte : les cases du chemin sont entourées de rouge, pour ne pas barrer les noms
      for (const id of thread) {
        const w = id !== selected && id !== root && byId.get(id);
        if (!w) continue;
        const a0 = w.a0 * RAD, a1 = (w.a0 + w.s) * RAD, k = 2 * px;
        ctx.beginPath();
        ctx.arc(0, 0, w.r1 - k, a0 + k / w.r1, a1 - k / w.r1);
        ctx.arc(0, 0, w.r0 + k, a1 - k / w.r0, a0 + k / w.r0, true);
        ctx.closePath();
        ctx.lineWidth = 2 * px;
        ctx.strokeStyle = THREAD;
        ctx.stroke();
      }
    } else if (thread && selected) {
      const pts = [];
      for (const id of thread) {
        if (id === root) { pts.push([0, 0]); continue; }
        if (!root && (id === 'carole' || id === 'olivier')) {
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

  // Cadrage d'ouverture. Roue courte : entière à l'écran, sauf si ses anneaux devenaient trop minces
  // pour un nom (téléphone) ; on la fait alors glisser. Roue complète : les premières générations.
  const topBar = root ? 48 : 0; // place du chemin affiché en haut
  const homeScale = () => {
    const S = st.current;
    const m = Math.min(S.w, S.h - topBar);
    if (short) {
      const R = data.rings[data.rings.length - 1];
      const ring = (R - data.rings[0]) / (data.rings.length - 1);
      return Math.min(Math.max((m / 2 - 10) / R, (S.w < 760 ? 72 : 66) / ring), 105 / ring);
    }
    const ring = data.rings[2] - data.rings[1];
    const want = (ring * m) / (2 * 78);
    let R = data.rings[Math.min(2, data.rings.length - 1)];
    for (let k = 2; k <= 5 && k < data.rings.length; k++) if (data.rings[k] <= want) R = data.rings[k];
    return (m / (2 * Math.min(maxR, R))) * 0.98;
  };
  // sur grand écran, la fiche ouverte cache la droite : la roue se décale juste assez
  const homeView = (open) => {
    const S = st.current;
    const s = homeScale();
    const R = Math.min(data.rings[data.rings.length - 1] * s, S.w / 2);
    const over = open && S.w > 900 ? Math.max(0, S.w / 2 + R + 14 - (S.w - FICHE)) : 0;
    return { s, tx: -Math.min(over, Math.max(0, S.w / 2 - R - 14) + 60), ty: topBar / 2 };
  };
  const go = (to, ms = 600) => {
    const S = st.current;
    S.anim = { from: { s: S.s, tx: S.tx, ty: S.ty }, to, t0: performance.now(), ms };
  };
  const fit = () => {
    const S = st.current;
    Object.assign(S, homeView(!!selected), { anim: null, before: null, dirty: true, atHome: true });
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
  }, [items, labels, selected, hover, thread]);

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

  useEffect(() => { fit(); /* nouvelle roue : on recadre */ // eslint-disable-next-line
  }, [data, side]);
  // fiche ouverte ou fermée : la roue courte, si on ne l'a pas déplacée, se recentre dans la place libre
  useEffect(() => {
    if (short && st.current.atHome && st.current.w >= 760) go(homeView(!!selected), 350); // eslint-disable-next-line
  }, [!!selected]);
  // téléphone : la fiche couvre le bas ; on remonte la case touchée si elle est cachée, et on revient
  // au même endroit quand la fiche se ferme
  useEffect(() => {
    const S = st.current;
    if (S.w >= 760) return;
    if (!selected) {
      if (S.before && !S.anim) go(S.before, 350);
      S.before = null;
      return;
    }
    const w = S.selW && S.selW.id === selected && S.selItems === items ? S.selW : byId.get(selected);
    if (!w) return;
    const free = Math.max(120, S.h * 0.38); // hauteur laissée libre par la fiche (62 %)
    const y = S.h / 2 + S.ty + Math.sin(w.mid) * w.rm * S.s;
    if (y < free - 30 && y > 30) return;
    if (!S.before) S.before = { s: S.s, tx: S.tx, ty: S.ty };
    go({ s: S.s, tx: S.tx, ty: S.ty + free * 0.6 - y }, 350);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected]);

  const toWorld = (sx, sy) => {
    const S = st.current;
    return [(sx - S.w / 2 - S.tx) / S.s, (sy - S.h / 2 - S.ty) / S.s];
  };
  const hit = (sx, sy) => {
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
    S.atHome = false;
    S.dirty = true;
  };

  useImperativeHandle(ref, () => ({
    zoom: (f) => zoomAt(st.current.w / 2, st.current.h / 2, f),
    fit: () => go({ s: (Math.min(st.current.w, st.current.h) / (2 * maxR)) * 0.96, tx: 0, ty: 0 }),
    home: () => { st.current.atHome = true; go(homeView(!!selected)); },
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
    has: (id) => byId.has(id) || id === root || (!root && (id === 'carole' || id === 'olivier')),
  }), [byId, items, maxR, labels, selected]);

  // centre la roue sur une case précise (et la retient comme case choisie)
  function focusItem(w) {
    const S = st.current;
    if (!w) return false;
    const id = w.id;
    S.selW = w;
    S.selItems = items;
    const x = Math.cos(w.mid) * w.rm, y = Math.sin(w.mid) * w.rm;
    // on zoome juste assez pour lire toute la case ; si on la lit déjà, on ne bouge pas
    const lim = (Math.min(S.w, S.h) / (2 * maxR)) * 120;
    const h = homeView(true);
    let ns = h.s;
    const need = short ? 1 : 0; // roue courte : le nom et les dates suffisent
    while (ns < lim) { const l = place(w, ns); if (l && l.v.rank <= need) break; ns *= 1.12; }
    if (short && ns <= h.s * 1.3 && S.w >= 760) {
      S.atHome = true;
      go(h, 500);
    } else {
      // laisser la place à la fiche : à droite sur grand écran, en bas sur téléphone
      const shift = S.w > 900 ? -FICHE / 2 : 0;
      const shiftY = S.w < 760 ? -S.h * 0.27 : 0;
      S.atHome = false;
      go({ s: ns, tx: -x * ns + shift, ty: -y * ns + shiftY }, 900);
    }
    S.pulse = { id, t: performance.now() + 700 };
    S.dirty = true;
    return true;
  }

  fnRef.current = { draw, hit, zoomAt, onSelect, onOpenWheel, onHover, setHover, items };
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
      S.before = null;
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
        const now = performance.now();
        // la roue a pu glisser entre les deux touchers (fiche qui s'ouvre) : on garde la première personne
        if (tap && now - tap.t < DBL && Math.hypot(p[0] - tap.x, p[1] - tap.y) < 14 && F().onOpenWheel) { const { id } = tap; tap = null; F().onOpenWheel(id); }
        else { tap = h ? { id: h.id, t: now, x: p[0], y: p[1] } : null; F().onSelect(h ? h.id : null); }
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
