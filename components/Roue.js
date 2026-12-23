'use client';
// La roue : une personne (ou Carole et Olivier) au centre, ses ancêtres autour. Géométrie dans lib/roue.js.
//
// Zoomer change de roue : la personne visée glisse au centre et ses ancêtres prennent toute la place ; dézoomer
// redescend d'une génération. La transition suit le doigt ou la molette (S.tr.t va de 0, la roue du dessous, à 1, la
// roue du dessus) et les noms restent écrits du début à la fin. La roue tient donc toujours entière à l'écran.
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, THREAD, BRANCHES } from '@/lib/colors';
import { shortName, firstName } from '@/lib/names';
import { NAME, SUB, LH_NAME, LH_SUB, EDGE, PAD, nameCuts, caser } from '@/lib/texteRoue';
import { TAU, parentsDe } from '@/lib/roue';
import { portraitDe } from '@/lib/photos';
import { years, relation, auDessus } from '@/lib/model';

// Parenté : bleu = père, rose = mère, partout (bord des cases, mots, fil).
export const PERE = '#2F6DB5', MERE = '#C2417C';
const ROLE = { pere: { c: PERE, ink: '#123A6B', mot: 'père', vide: 'père inconnu' }, mere: { c: MERE, ink: '#7D1D4B', mot: 'mère', vide: 'mère inconnue' } };
const ENCRE = '#141B2B', NOIR = '#3E4A62';
const FADE = 0.3; // une personne est choisie : ce qui n'est ni son fil ni ses ancêtres s'efface
const DBL = 350; // deux touchers en moins de 350 ms : aller chez cette personne
const LO = Math.PI / 2, HI = LO + TAU; // tous les angles de la roue sont dans cet intervalle
const GP = { cpp: 'vanhille', cpm: 'leman', cmp: 'vanhille', cmm: 'lepoutre', opp: 'certain', opm: 'rabourdin', omp: 'pennehouat', omm: 'auffret' };
const lerp = (a, b, t) => a + (b - a) * t;
const borne = (x) => Math.max(0, Math.min(1, x));
const doux = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const socle = (key) => key.split('/')[0]; // « pm/3 » (un frère) → « pm » (l'ancêtre dont il est le frère)
export const deQui = (n) => (/^[aeiouyéèêàâîôûAEIOUYÉÈ]/.test(n) ? "d'" : 'de ') + n;

const Roue = forwardRef(function Roue({ model, geo, geoDe, cle, dessous, colorMode, photos = true, selected, onSelect, onRoot, fontFamily, inset, finesse = 0 }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ w: 800, h: 600, dpr: 1, x: 0, y: 0, dirty: true, tr: null, pulse: null, visee: null, phare: 0 });
  const [hover, setHover] = useState(null);
  const [mot, setMot] = useState('');
  const P = model.P;

  // ---- textes ----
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

  // Versions du texte d'une case, de la plus complète (rang 0) à la plus courte. Un ancêtre dit toujours s'il est
  // le père ou la mère ; de qui, c'est l'étiquette juste au-dessous qui le dit.
  const versions = (it) => {
    const out = [];
    const put = (nom, subs, rang) => nameCuts(nom, (t) => widthOf(t, true)).forEach((nm) => {
      const ls = [...nm.map((t) => [t, 1]), ...subs.filter(Boolean)];
      out.push({ ls, rang, bw: Math.max(...ls.map(([t, b]) => widthOf(t, !!b) * (b ? NAME : SUB))), bh: nm.length * LH_NAME + (ls.length - nm.length) * LH_SUB });
    });
    if (it.kind === 4) {
      const n = it.sibs.length, f = it.sibs.filter((x) => P[x].sx === 'F').length, t = n === f ? `${n} sœur${n > 1 ? 's' : ''}` : !f ? `${n} frère${n > 1 ? 's' : ''}` : `${n} frères et sœurs`;
      for (const [x, rang] of [[t, 0], ...(n === f || !f ? [] : [[`${n} frères, sœurs`, 1]])]) nameCuts(x, (y) => widthOf(y, false) * (SUB / NAME)).forEach((nm) => out.push({ ls: nm.map((y) => [y, 0]), rang, bw: Math.max(...nm.map((y) => widthOf(y, false))) * SUB, bh: nm.length * LH_SUB }));
      return out;
    }
    const f = firstName(it.p.n), dates = years(it.p) && [years(it.p), 0];
    if (it.kind === 1) { put(f, [dates], 0); put(f, [], 2); put(f.split(' ')[0].split('-')[0], [], 4); return out; }
    const nom = shortName(P, it.id), R = ROLE[it.role], mot = [R.mot, 0, R.ink];
    put(nom, [mot, dates], 0);
    put(nom, [mot], 1);
    put(nom, [], 2);
    put(`${f.split('-')[0]} ${nom.slice(f.length).trim()}`, [], 3);
    put(f, [], 4);
    return out;
  };

  // Une géométrie prête à dessiner : couleurs, photos, textes. Gardée tant que rien ne change.
  const garde = useMemo(() => new WeakMap(), [colorMode, photos, widthOf, model]); // eslint-disable-line
  const habiller = (g, abs) => {
    if (garde.has(g)) return garde.get(g);
    const items = g.cases.map((c) => {
      const p = c.id ? P[c.id] : null;
      const long = abs == null ? null : abs + socle(c.key);
      const br = long == null ? model.branchOf[g.root] || 'c' : GP[long.slice(0, 3)] || (long[0] === 'o' ? 'o' : 'c');
      const col = c.kind === 3 ? { fill: '#DDE3EB', ink: '#5B677C' } : wedgeColor(colorMode, { kind: c.kind === 1 || c.kind === 4 ? 1 : 0, ring: long == null ? c.g + 2 : long.length - 1, br }, p, id0(c.id));
      return { ...c, p, mid: (c.a0 + c.a1) / 2, fill: c.kind === 2 ? '#D3DAE4' : col.fill, ink: col.ink, photo: photos && p && c.lu && c.kind !== 4 ? portraitDe(p) : null };
    });
    // même façon d'écrire sur tout un cercle : sens du texte, photo, contenu
    const groupes = new Map();
    for (const it of items) if (it.lu && it.g + it.kind > 0) { const k = it.g + '|' + (it.kind === 1 ? 1 : it.kind === 4 ? 4 : 0); if (!groupes.has(k)) groupes.set(k, []); groupes.get(k).push(it); }
    for (const l of groupes.values()) {
      const vrais = l.filter((it) => it.id);
      const r0 = l[0].r0 + (l[0].kind === 1 || l[0].kind === 4 ? PAD : EDGE), r1 = l[0].r1 - PAD;
      const demi = (it) => Math.min((it.a1 - it.a0) / 2, Math.PI * 0.46);
      const vs = new Map(vrais.map((it) => [it, versions(it)]));
      const tient = (it, m, v, d) => { const c = caser(m, r0, demi(it), v.bw, v.bh, d); return c.r1 <= r1 + 0.5 ? c : null; };
      let best = null;
      const ds = photos && !l[0].kind ? [46, 40, 34, 30, 26, 22].filter((d) => d <= r1 - r0) : [];
      for (const mode of ['cote', 'dessous', 'bout']) for (const d of [...ds, 0]) {
        if (mode === 'dessous' && !d) continue;
        const rk = vrais.map((it) => { const v = vs.get(it).find((x) => tient(it, mode, x, d)); return v ? v.rang : 9; }).sort((a, b) => a - b);
        const r = rk[Math.min(rk.length - 1, Math.floor(rk.length * 0.88))];
        if (r > 4 && !l[0].kind) continue;
        const note = (d ? 9 + d / 12 : 0) + (r > 2 ? -30 : r > 1 ? -8 : 0) + // le nom entier passe avant la photo
           (6 - r) * 3 + (mode === 'bout' ? 0 : 1.5);
        if (!best || note > best.note) best = { mode, d, rang: Math.min(r, 2), note };
      }
      for (const it of l) {
        if (!it.id) {
          const t = ROLE[it.role].vide, bw = widthOf(t, false) * SUB;
          const m = caser('cote', r0, demi(it), bw, LH_SUB, 0).r1 <= r1 ? 'cote' : 'bout', c = caser(m, r0, demi(it), bw, LH_SUB, 0);
          if (c.r1 <= r1 + 0.5) it.lay = poser(it, { ls: [[t, 0]], bw }, m, c.rt + (r1 - c.r1) / 2, 0, 0);
          continue;
        }
        if (!best) continue;
        for (const d of best.d ? [best.d, 0] : [0]) {
          const v = vs.get(it).find((x) => x.rang >= best.rang && tient(it, best.mode, x, d));
          if (!v) continue;
          const c = tient(it, best.mode, v, d), plus = (r1 - c.r1) / 2;
          it.lay = poser(it, v, best.mode, c.rt + plus, d ? c.rd + (best.mode === 'dessous' ? plus * 0.7 : plus) : 0, d);
          break;
        }
      }
    }
    // étiquettes entre un enfant et ses parents ; « parents de Gérard » si toutes tiennent sur le cercle, sinon « ses parents »
    const place = (b) => (b.a1 - b.a0) * ((b.r0 + b.r1) / 2) - 10;
    const long = (t) => [...t].reduce((a, c) => a + widthOf(c, true) * SUB, 0);
    const bandes = g.bandes.map((b) => ({ ...b, mid: (b.a0 + b.a1) / 2 }));
    for (const n of new Set(bandes.map((b) => b.g))) {
      const l = bandes.filter((b) => b.g === n);
      const plein = (b) => `parents ${deQui(firstName(P[b.id].n))}`;
      const tous = l.every((b) => b.fin || long(plein(b)) <= place(b));
      for (const b of l) b.texte = b.fin ? ['parents inconnus', 'inconnus'].find((t) => long(t) <= place(b)) : tous ? plein(b) : ['ses parents', 'parents'].find((t) => long(t) <= place(b));
    }
    const h = { geo: g, items, bandes, fines: items.filter((x) => !x.lu), ecrits: items.filter((x) => x.lu), parCle: new Map(items.map((x) => [x.key, x])) };
    garde.set(g, h);
    return h;
  };
  const id0 = (id) => (model.lineage && id ? model.lineage.of(id) : null);
  // sens du texte : jamais à l'envers
  function poser(it, v, mode, rc, rd, d) {
    const bout = mode === 'bout', m = it.mid;
    return { v, mode, rc, rd, d, rot: bout ? (Math.cos(m) < -0.0001 ? m + Math.PI : m) : Math.sin(m) > 0.0001 ? m - Math.PI / 2 : m + Math.PI / 2 };
  }

  const H = useMemo(() => habiller(geo, cle), [geo, cle, garde]); // eslint-disable-line
  const selIt = useMemo(() => {
    if (!selected) return null;
    const { id, key } = selected;
    return (key != null && H.parCle.get(key)) || H.ecrits.find((x) => x.id === id) || H.items.find((x) => x.id === id) || null;
  }, [H, selected]);

  // photos déjà chargées ; quand une photo arrive, la roue se redessine
  const imgs = useRef(new Map());
  const image = (url) => {
    let im = imgs.current.get(url);
    if (!im) {
      im = new Image();
      // pour imprimer, l'image doit pouvoir être relue ; l'adresse change pour ne pas reprendre la copie du navigateur
      if (finesse) im.crossOrigin = 'anonymous';
      im.onload = () => { st.current.dirty = true; };
      im.onerror = () => { im.ko = true; };
      im.src = finesse ? url + (url.includes('?') ? '&' : '?') + 'impression' : url;
      imgs.current.set(url, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  };

  // ---- dessin ----
  const secteur = (ctx, a0, a1, r0, r1) => {
    if (r0 < 0.5) { if (a1 - a0 < TAU - 0.01) ctx.moveTo(0, 0); } else ctx.moveTo(Math.cos(a0) * r1, Math.sin(a0) * r1);
    ctx.arc(0, 0, r1, a0, a1);
    if (r0 >= 0.5) ctx.arc(0, 0, r0, a1, a0, true);
    ctx.closePath();
  };
  const ecrire = (ctx, ls, x, y0, ink) => {
    let y = y0 - ls.reduce((h, [, b]) => h + (b ? LH_NAME : LH_SUB), 0) / 2;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const [t, b, c] of ls) {
      const h = b ? LH_NAME : LH_SUB;
      ctx.fillStyle = c || ink;
      ctx.font = `${b ? 600 : 400} ${b ? NAME : SUB}px ${fontFamily}`;
      ctx.fillText(t, x, y + h / 2);
      y += h;
    }
  };
  // rond de profil, toujours droit (un visage se lit debout) ; une silhouette sans portrait
  const disque = (ctx, x, y, rad, photo, ink) => {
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
    if (im) { ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  };
  // texte d'une case, à sa place dans la case telle qu'elle est maintenant (q : position courante, src : sa vraie place)
  const etiquette = (ctx, src, q, al) => {
    const l = src.lay;
    if (!l || al <= 0.02) return;
    const mid = (q.a0 + q.a1) / 2, k = (q.r1 - q.r0) / (src.r1 - src.r0);
    const rc = q.r0 + (l.rc - src.r0) * k, rot = l.rot + mid - src.mid;
    ctx.globalAlpha = al;
    if (l.d) {
      const rd = q.r0 + (l.rd - src.r0) * k, o = l.mode === 'cote' ? -(l.v.bw + 4) / 2 : 0;
      disque(ctx, Math.cos(mid) * rd + Math.cos(rot) * o, Math.sin(mid) * rd + Math.sin(rot) * o, l.d / 2, src.photo, src.ink);
    }
    ctx.save();
    ctx.translate(Math.cos(mid) * rc, Math.sin(mid) * rc);
    ctx.rotate(rot);
    ecrire(ctx, l.v.ls, l.d && l.mode === 'cote' ? (l.d + 4) / 2 : 0, 0, src.ink);
    ctx.restore();
  };
  // étiquette « parents de Gérard », écrite le long du cercle
  const bande = (ctx, b, al) => {
    if (al <= 0.02) return;
    ctx.globalAlpha = al * (b.fin ? 0.55 : 1);
    ctx.beginPath();
    secteur(ctx, b.a0, b.a1, b.r0, b.r1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    if (!b.texte) return;
    ctx.globalAlpha = al;
    ctx.font = `600 ${SUB}px ${fontFamily}`;
    ctx.fillStyle = b.fin ? '#66728A' : NOIR;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const r = (b.r0 + b.r1) / 2, bas = Math.sin(b.mid) > 0.05, s = bas ? -1 : 1; // en bas, le texte se lit dans l'autre sens
    const cs = [...b.texte], ws = cs.map((c) => widthOf(c, true) * SUB);
    let a = b.mid - (s * ws.reduce((x, y) => x + y, 0)) / 2 / r;
    cs.forEach((c, i) => {
      const m = a + (s * ws[i]) / 2 / r;
      ctx.save();
      ctx.translate(Math.cos(m) * r, Math.sin(m) * r);
      ctx.rotate(m + (s * Math.PI) / 2);
      ctx.fillText(c, 0, 0.5);
      ctx.restore();
      a += (s * ws[i]) / r;
    });
  };
  const centre = (ctx, h, al) => {
    if (al <= 0.02) return;
    ctx.globalAlpha = al;
    const { root, c0 } = h.geo;
    if (!root) {
      ecrire(ctx, [['Carole', 1]], -c0 * 0.49, 0, ENCRE);
      ecrire(ctx, [['Olivier', 1]], c0 * 0.49, 0, ENCRE);
      return;
    }
    const nom = shortName(P, root), f = firstName(P[root].n), large = c0 * 1.72;
    const tient = (ls) => ls.length <= 2 && ls.every((t) => widthOf(t, true) * NAME <= large);
    const ls = nameCuts(nom, (t) => widthOf(t, true)).filter((x) => x.length > 1 || !nom.includes(' ')).find(tient)
      || [[f.split('-')[0], nom.slice(f.length).trim()], [f], [f.split('-')[0]]].find((x) => x.every(Boolean) && tient(x)) || [f.split('-')[0]];
    const ph = photos && portraitDe(P[root]);
    if (ph) {
      disque(ctx, 0, -c0 * 0.42, c0 * 0.4, ph, ENCRE);
      ecrire(ctx, ls.map((t) => [t, 1]), 0, c0 * 0.02 + 4 + (ls.length * LH_NAME) / 2, ENCRE);
    } else ecrire(ctx, [...ls.map((t) => [t, 1]), ...(ls.length < 3 && years(P[root]) ? [[years(P[root]), 0]] : [])], 0, 0, ENCRE);
  };
  // cases : q = { it, a0, a1, r0, r1, al, fin } ; les fines sont remplies couleur par couleur, sans trait
  const cases = (ctx, l) => {
    const par = new Map();
    for (const q of l) {
      if (!q.fin || q.al <= 0.02) continue;
      const k = q.it.fill + '|' + Math.round(q.al * 12);
      if (!par.has(k)) par.set(k, []);
      par.get(k).push(q);
    }
    for (const [k, qs] of par) {
      ctx.globalAlpha = +k.split('|')[1] / 12;
      ctx.fillStyle = k.split('|')[0];
      ctx.beginPath();
      for (const q of qs) { const e = Math.min(0.45 / q.r1, (q.a1 - q.a0) * 0.12); secteur(ctx, q.a0 + e, q.a1 - e, q.r0, q.r1); }
      ctx.fill();
    }
    for (const q of l) {
      if (q.fin || q.al <= 0.02 || q.a1 - q.a0 < 1e-4) continue;
      ctx.globalAlpha = q.al * (q.it.kind === 3 ? 0.6 : 1);
      ctx.beginPath();
      secteur(ctx, q.a0, q.a1, q.r0, q.r1);
      ctx.fillStyle = q.it.fill;
      ctx.fill();
      if (q.it.g || q.it.kind) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.min(1.2, (q.r1 - q.r0) * 0.12, (q.a1 - q.a0) * q.r1 * 0.12); ctx.stroke(); }
      if (q.it.role && q.r0 > 20) {
        // bord du côté du centre : bleu pour un père, rose pour une mère
        const e = Math.min(4, (q.r1 - q.r0) * 0.25);
        ctx.beginPath();
        ctx.arc(0, 0, q.r0 + e / 2, q.a0 + 0.5 / q.r0, q.a1 - 0.5 / q.r0);
        ctx.strokeStyle = q.it.id ? ROLE[q.it.role].c : '#B4BFCD';
        ctx.lineWidth = e;
        ctx.stroke();
      }
    }
  };
  const contour = (ctx, q, c, large) => {
    ctx.globalAlpha = 1;
    ctx.beginPath();
    secteur(ctx, q.a0, q.a1, q.r0, q.r1);
    ctx.strokeStyle = c;
    ctx.lineWidth = large;
    ctx.stroke();
  };

  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d'), S = st.current;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(S.dpr, 0, 0, S.dpr, S.dpr * (S.w / 2 + S.x), S.dpr * (S.h / 2 + S.y));
    if (S.tr) { glisse(ctx, S.tr); ctx.globalAlpha = 1; return; }
    // une personne est choisie : son fil (vers le centre) et ses ancêtres restent en couleur
    const sel = selIt, sk = sel && socle(sel.key);
    const garder = (key, it) => !sel || it === sel || key.startsWith(sk) || sk.startsWith(key);
    // survol d'une case écrite : dans la bordure, seuls ses ancêtres restent en couleur
    const ph = !sel && hover && hover.it && hover.it.lu && hover.it.g ? socle(hover.it.key) : null;
    const fond = S.fondu == null ? 1 : S.fondu;
    const l = H.items.map((it) => ({ it, a0: it.a0, a1: it.a1, r0: it.r0, r1: it.r1, fin: !it.lu, al: fond * (garder(it.kind === 1 ? it.key : socle(it.key), it) ? (ph && !it.lu && !it.key.startsWith(ph) ? 0.25 : 1) : FADE) }));
    cases(ctx, l);
    H.bandes.forEach((b) => bande(ctx, b, fond * (garder(b.key, null) ? 1 : FADE)));
    centre(ctx, H, fond);
    l.forEach((q) => !q.fin && etiquette(ctx, q.it, q, q.al < 0.9 ? q.al + 0.12 : q.al));
    if (sel) {
      contour(ctx, sel, THREAD, 3);
      const pl = S.pulse;
      if (pl && pl.id === sel.id) {
        const k = (performance.now() - pl.t) / 1500;
        if (k >= 1) S.pulse = null;
        else {
          S.dirty = true;
          if (k > 0) {
            const r = (sel.r0 + sel.r1) / 2;
            ctx.beginPath();
            ctx.arc(Math.cos(sel.mid) * r, Math.sin(sel.mid) * r, 20 + 60 * k, 0, TAU);
            ctx.strokeStyle = `rgba(224,17,43,${1 - k})`;
            ctx.lineWidth = 4;
            ctx.stroke();
          }
        }
      }
    }
    if (hover && hover.it && hover.it !== sel && (hover.it.g || hover.it.kind)) contour(ctx, hover.it, ENCRE, hover.it.lu ? 2 : 1.5);
    ctx.globalAlpha = 1;
  };

  // ---- passage d'une roue à l'autre ----
  // A : la roue du dessous, où w est une case ; B : la roue de w. Chaque case de B part de la même case dans A.
  const preparer = (A, B, w) => {
    const b0 = socle(w.key), pris = new Set();
    const paires = B.items.map((it) => {
      const k = it.key === '' ? w.key : b0 + it.key, a = A.parCle.get(k);
      if (a) pris.add(k);
      return { it, a };
    });
    return { A, B, w, paires, outs: A.items.filter((it) => !pris.has(it.key)) };
  };
  const glisse = (ctx, tr) => {
    const { A, B, w, paires, outs } = tr.m, t = doux(borne(tr.t));
    const s0 = lerp(w.a0, LO, t), s1 = lerp(w.a1, HI, t);
    const F = (x) => (x <= w.a0 ? LO + ((x - LO) * (s0 - LO)) / (w.a0 - LO || 1) : x >= w.a1 ? HI - ((HI - x) * (HI - s1)) / (HI - w.a1 || 1) : s0 + ((x - w.a0) * (s1 - s0)) / (w.a1 - w.a0));
    const l = outs.map((it) => ({ it, a0: F(it.a0), a1: F(it.a1), r0: it.r0, r1: it.r1, fin: !it.lu, al: borne(1 - 1.7 * t), src: it }));
    const p = paires.map(({ it, a }) => (a
      ? { it, a, a0: lerp(a.a0, it.a0, t), a1: lerp(a.a1, it.a1, t), r0: lerp(a.r0, it.r0, t), r1: lerp(a.r1, it.r1, t), fin: !a.lu && !it.lu, al: 1 }
      : { it, a0: it.a0, a1: it.a1, r0: it.r0, r1: it.r1, fin: !it.lu, al: borne(2 * t - 1) }));
    cases(ctx, l);
    cases(ctx, p);
    // les noms passent de leur ancienne place à la nouvelle d'un coup, au milieu du voyage : il y en a toujours un d'écrit
    const avant = borne(1 - (t - 0.47) / 0.08), apres = borne((t - 0.49) / 0.08);
    A.bandes.forEach((b) => bande(ctx, b, borne(1 - 5 * t)));
    B.bandes.forEach((b) => bande(ctx, b, borne(5 * t - 4)));
    centre(ctx, A, borne(1 - 3 * t));
    centre(ctx, B, borne(3 * t - 2));
    l.forEach((q) => !q.fin && etiquette(ctx, q.it, q, Math.min(q.al, borne(1 - 2.6 * t))));
    p.forEach((q) => {
      if (q.fin) return;
      if (q.a && q.a.lu) etiquette(ctx, q.a, q, q.it.key === '' ? borne(1 - 3 * t) : avant);
      if (q.it.lu && q.it.key !== '') etiquette(ctx, q.it, q, q.a ? apres : borne(3 * t - 2));
    });
    // la personne visée reste entourée pendant le voyage
    const v = tr.vise && p.find((q) => (q.a && q.a.key === tr.vise) || false);
    if (v && t < 0.98) contour(ctx, v, ENCRE, 2);
  };

  const aParents = (id) => parentsDe(P, id).some(Boolean);
  const dire = (t) => { setMot(t); clearTimeout(st.current.motT); st.current.motT = setTimeout(() => setMot(''), 2600); };
  // préparer une montée vers la case w (ou une descente), à l'arrêt : la molette, le doigt ou une animation la font avancer
  const monter = (w, vise) => {
    if (!w || !w.id) return false;
    if (!aParents(w.id)) { dire(`Les parents ${deQui(firstName(P[w.id].n))} ne sont pas connus : la branche s'arrête ici.`); return false; }
    const abs = cle == null || w.kind === 1 ? null : cle + w.key;
    const B = habiller(geoDe(w.id), abs);
    st.current.tr = { m: preparer(H, B, w), t: 0, sens: 1, vise, fin: () => onRoot(w.id, abs) };
    return true;
  };
  const descendre = () => {
    if (!dessous) return false;
    const A = habiller(geoDe(dessous.id), dessous.cle);
    const w = A.parCle.get(dessous.key);
    if (!w) { onRoot(dessous.id, dessous.cle); return false; }
    st.current.tr = { m: preparer(A, H, w), t: 1, sens: -1, fin: () => onRoot(dessous.id, dessous.cle) };
    return true;
  };
  const finir = (ok, ms = 520) => {
    const tr = st.current.tr;
    if (!tr) return;
    const but = ok ? (tr.sens > 0 ? 1 : 0) : tr.sens > 0 ? 0 : 1;
    tr.auto = { de: tr.t, a: but, t0: performance.now(), ms: Math.max(160, ms * Math.abs(but - tr.t)), ok };
    st.current.dirty = true;
  };
  // une nouvelle roue arrive : si c'est la fin d'un voyage, rien à faire ; sinon on y va en glissant
  const avant = useRef(null);
  useEffect(() => {
    const S = st.current, prev = avant.current;
    avant.current = { H, cle };
    S.dirty = true;
    if (!prev || prev.H === H) return;
    const fini = S.tr && S.tr.fait;
    S.tr = null;
    setHover(null);
    if (fini || finesse || prev.H.geo.root === H.geo.root) return;
    let w = cle != null && prev.cle != null && cle.startsWith(prev.cle) ? prev.H.parCle.get(cle.slice(prev.cle.length)) : prev.H.ecrits.find((x) => x.id === H.geo.root && x.g + x.kind > 0);
    if (w && w.id === H.geo.root) S.tr = { m: preparer(prev.H, H, w), t: 0, sens: 1, fin: () => {} };
    else {
      w = cle != null && prev.cle != null && prev.cle.startsWith(cle) ? H.parCle.get(prev.cle.slice(cle.length)) : null;
      if (w) S.tr = { m: preparer(H, prev.H, w), t: 1, sens: -1, fin: () => {} };
    }
    if (S.tr) { S.tr.libre = true; finir(true, 700); } else S.fonduT = performance.now();
  }, [H]); // eslint-disable-line

  // ---- place dans l'écran ----
  const chezSoi = () => {
    const S = st.current, I = { top: 0, bottom: 0, left: 0, right: 0, ...inset }, R = geo.R + 3;
    // au centre de l'écran, décalé juste assez pour rester dans la place libre (panneau, fiche, barres)
    const mid = (size, a, b) => { const lo = a + R, hi = size - b - R; return (lo <= hi ? Math.min(hi, Math.max(lo, size / 2)) : (a + size - b) / 2) - size / 2; };
    return [mid(S.w, I.left, I.right), mid(S.h, I.top, I.bottom)];
  };
  const ins = inset ? [inset.top, inset.bottom, inset.left, inset.right].join() : '';
  useEffect(() => { const S = st.current; const [x, y] = chezSoi(); if (Math.hypot(x - S.x, y - S.y) > 1) S.va = { x0: S.x, y0: S.y, x, y, t0: performance.now() }; S.dirty = true; }, [ins, geo]); // eslint-disable-line
  useEffect(() => { st.current.dirty = true; }, [H, selIt, hover]);

  const fn = useRef({});
  useEffect(() => {
    let raf;
    const loop = () => {
      const S = st.current, now = performance.now();
      if (S.va) { const k = Math.min(1, (now - S.va.t0) / 380), e = doux(k); S.x = lerp(S.va.x0, S.va.x, e); S.y = lerp(S.va.y0, S.va.y, e); S.dirty = true; if (k >= 1) S.va = null; }
      if (S.fonduT) { const k = (now - S.fonduT) / 300; S.fondu = Math.min(1, 0.15 + k * 0.85); S.dirty = true; if (k >= 1) { S.fonduT = null; S.fondu = null; } }
      const tr = S.tr;
      if (tr && tr.auto) {
        const k = Math.min(1, (now - tr.auto.t0) / tr.auto.ms);
        tr.t = lerp(tr.auto.de, tr.auto.a, k);
        S.dirty = true;
        if (k >= 1) {
          const ok = tr.auto.ok;
          tr.auto = null;
          if (!ok || tr.libre) S.tr = null;
          else { tr.fait = true; S.repos = now; tr.fin(); }
        }
      } else if (tr && tr.fait && now - S.repos > 1500) { S.tr = null; S.dirty = true; } else if (tr && !tr.fait && !tr.doigt && now - tr.vu > 130) fn.current.finir(tr.sens > 0 ? tr.t > 0.22 : tr.t < 0.78, 420); // la molette s'est arrêtée
      if (S.dirty) { S.dirty = false; fn.current.draw(); }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);
  useEffect(() => {
    const el = wrapRef.current;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect(), S = st.current, c = canvasRef.current;
      S.w = r.width; S.h = r.height;
      S.dpr = finesse || Math.min(2, window.devicePixelRatio || 1); // finesse : points par pixel, pour l'impression
      c.width = Math.round(r.width * S.dpr); c.height = Math.round(r.height * S.dpr);
      c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
      [S.x, S.y] = fn.current.chezSoi();
      S.va = null;
      S.dirty = true;
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []); // eslint-disable-line

  // ---- gestes ----
  const polaire = (x, y) => {
    const S = st.current, dx = x - S.w / 2 - S.x, dy = y - S.h / 2 - S.y;
    let a = Math.atan2(dy, dx);
    if (a < LO) a += TAU;
    return [Math.hypot(dx, dy), a];
  };
  const toucher = (x, y) => {
    const [r, a] = polaire(x, y);
    return H.items.find((it) => it.id && r >= it.r0 && r < it.r1 && a >= it.a0 && a < it.a1) || null;
  };
  // la personne visée par un zoom à cet endroit : la case touchée, sinon la case écrite la plus proche au même angle
  const viser = (x, y) => {
    const it = toucher(x, y);
    if (it) return it;
    const [r, a] = polaire(x, y);
    return H.ecrits.filter((w) => w.id && w.g && a >= w.a0 && a < w.a1).sort((p, q) => Math.abs((p.r0 + p.r1) / 2 - r) - Math.abs((q.r0 + q.r1) / 2 - r))[0] || null;
  };
  // zoomer d'un cran : une génération vers la personne visée. La même visée est gardée d'un cran à l'autre.
  const viserCran = (x, y) => {
    const S = st.current, now = performance.now();
    const v = S.visee;
    let but = null;
    if (v && now - v.t < 2500 && Math.hypot(x - v.x, y - v.y) < 24 && cle != null && v.abs.startsWith(cle) && v.abs !== cle) but = v.abs.slice(cle.length);
    else {
      const it = viser(x, y);
      if (!it) return false;
      but = socle(it.key);
      if (!but) return false; // déjà au centre
    }
    S.visee = { abs: (cle || '') + but, x, y, t: now };
    return monter(H.parCle.get(but[0]), but);
  };
  const zoomer = (d, x, y) => {
    // d > 0 : vers les ancêtres. Une transition en cours avance ou recule.
    const S = st.current, now = performance.now();
    if (S.tr && (S.tr.auto || S.tr.fait)) return;
    if (!S.tr) {
      if (now - (S.repos || 0) < 260) return;
      if (d > 0 ? !viserCran(x, y) : !descendre()) return;
    }
    const tr = S.tr;
    if (S.visee) S.visee.t = now;
    tr.vu = now;
    tr.t = borne(tr.t + d);
    S.dirty = true;
    if ((tr.sens > 0 && tr.t >= 1) || (tr.sens < 0 && tr.t <= 0)) finir(true);
    else if ((tr.sens > 0 && tr.t <= 0 && d < 0) || (tr.sens < 0 && tr.t >= 1 && d > 0)) S.tr = null;
  };
  // aller directement chez quelqu'un de visible (double toucher)
  const aller = (it) => { if (st.current.tr) return; if (monter(it, null)) finir(true, 520 + 60 * it.g); };

  useImperativeHandle(ref, () => ({
    focus: (id) => { st.current.pulse = { id, t: performance.now() + (st.current.tr ? 650 : 150) }; st.current.dirty = true; return true; },
    has: (id) => geo.lus.has(id),
    descendre: () => { if (!st.current.tr && descendre()) finir(true); },
    // dessin fini, photos comprises, pour l'impression
    dessin: async () => {
      const S = st.current;
      Object.assign(S, { x: 0, y: 0, tr: null, va: null, fondu: null });
      draw();
      for (let n = 0; n < 80 && [...imgs.current.values()].some((im) => !im.complete && !im.ko); n++) await new Promise((r) => setTimeout(r, 100));
      draw();
      return canvasRef.current;
    },
  }), [H, dessous, selIt]); // eslint-disable-line

  fn.current = { draw, toucher, zoomer, aller, finir, chezSoi, onSelect, H };
  useEffect(() => {
    const c = canvasRef.current, F = () => fn.current, S = st.current;
    const doigts = new Map();
    let bouge = 0, dernier = null, pince = null, tap = null;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const ecart = () => { const [a, b] = [...doigts.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    const down = (e) => {
      c.setPointerCapture(e.pointerId);
      doigts.set(e.pointerId, pos(e));
      if (doigts.size === 1) bouge = 0;
      dernier = pos(e);
      if (doigts.size === 2) { pince = ecart(); bouge = 99; }
    };
    const move = (e) => {
      const p = pos(e);
      if (!doigts.size) {
        if (S.tr) return;
        const it = F().toucher(p[0], p[1]);
        setHover((h) => (it ? { it, x: p[0], y: p[1] } : h ? null : h));
        c.style.cursor = it ? 'pointer' : 'default';
        return;
      }
      doigts.set(e.pointerId, p);
      if (doigts.size === 2 && pince) {
        // écarter les doigts : monter ; les rapprocher : redescendre. Doubler l'écart fait une génération.
        const n = ecart(), d = Math.log2(n.d / Math.max(20, pince.d)) * 1.15;
        if (Math.abs(d) < 0.02) return;
        F().zoomer(d, n.x, n.y);
        if (S.tr) S.tr.doigt = true;
        pince = { ...n };
        return;
      }
      bouge += Math.abs(p[0] - dernier[0]) + Math.abs(p[1] - dernier[1]);
      dernier = p;
    };
    const up = (e) => {
      const p = pos(e);
      doigts.delete(e.pointerId);
      if (pince && doigts.size < 2) { pince = null; if (S.tr) { S.tr.doigt = false; S.tr.vu = 0; } }
      if (doigts.size || bouge > 8 || e.type === 'pointercancel') return;
      const it = F().toucher(p[0], p[1]), now = performance.now();
      setHover(null);
      // la roue a pu glisser entre les deux touchers (fiche qui s'ouvre) : on garde la première personne
      if (tap && now - tap.t < DBL && Math.hypot(p[0] - tap.x, p[1] - tap.y) < 16) {
        const w = F().H.items.find((x) => x.key === tap.key && x.id === tap.id);
        tap = null;
        if (w && w.key) { F().onSelect(null); F().aller(w); }
        return;
      }
      // « 5 frères et sœurs » : chez cette personne, sa fratrie est autour d'elle, avec les noms
      if (it && it.kind === 4) { tap = null; F().onSelect(null); F().aller(F().H.parCle.get(socle(it.key))); return; }
      tap = it ? { id: it.id, key: it.key, t: now, x: p[0], y: p[1] } : null;
      F().onSelect(it ? it.id : null, it ? it.key : null, it ? it.lu : true);
    };
    const wheel = (e) => {
      e.preventDefault();
      setHover(null);
      // un geste = une génération : la fin de course du pavé tactile, après l'arrivée, ne compte pas
      const p = pos(e), brut = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY, now = performance.now(), calme = now - (S.evt || 0) > 90;
      S.evt = now;
      if (!S.tr && !calme && (Math.abs(brut) < 10 || now - (S.repos || 0) < 700)) return;
      F().zoomer(Math.max(-0.5, Math.min(0.5, -brut / (e.ctrlKey ? 45 : 230))), p[0], p[1]);
    };
    const leave = () => setHover(null);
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

  const hp = hover && hover.it && P[hover.it.id];
  const lien = useMemo(() => (hp ? relation(model, hover.it.id).text : ''), [hp, model]); // eslint-disable-line
  const n = useMemo(() => (hp ? auDessus(model, hover.it.id).n : 0), [hp, model]); // eslint-disable-line
  return (
    <div ref={wrapRef} className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel" role="img" aria-label={geo.root ? `Roue des ancêtres ${deQui(P[geo.root].n)}` : 'Roue des ancêtres de Carole van Hille et Olivier Certain'} />
      {hp && (
        <div className="tip" style={{ left: Math.min(hover.x + 16, st.current.w - 300), ...(hover.y > st.current.h - 170 ? { bottom: st.current.h - hover.y + 14 } : { top: hover.y + 16 }) }}>
          <strong>{hover.it.kind === 4 ? `Frères et sœurs ${deQui(shortName(P, hover.it.id))}` : hp.n}</strong>
          {hover.it.kind !== 4 && years(hp) && <span className="tip-y">{years(hp, true)}</span>}
          {hover.it.kind !== 4 && lien && <span className="tip-r">{lien}</span>}
          <span className="tip-a">{hover.it.kind === 4 ? `${hover.it.sibs.map((x) => firstName(P[x].n)).join(', ')}. Touchez pour les voir.` : n ? `Zoomez ici pour voir ses ${n > 1 ? n.toLocaleString('fr-FR') + ' ancêtres' : 'parents'}` : 'Ses parents ne sont pas connus'}</span>
        </div>
      )}
      {mot && <p className="roue-mot" role="status">{mot}</p>}
    </div>
  );
});

export default Roue;
