'use client';
// La roue : Carole et Olivier au centre, tous leurs ancêtres autour. Géométrie dans lib/roue.js.
//
// C'est une image fixe, comme une carte (Roman, 23 décembre 2026) : on zoome vers le pointeur ou entre les deux doigts, on
// la déplace en la faisant glisser, et rien n'y change jamais de place. Dézoomer à fond ramène toujours à la même vue.
// Les noms sont dessinés dans leur case dès qu'ils font quelques pixels et grandissent avec le zoom jusqu'à leur
// taille normale ; après, la case se complète (photo) et le texte grandit encore un peu.
import { useEffect, useMemo, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, OR, NUIT } from '@/lib/colors';
import { shortName, prenom, nomEnCapitales } from '@/lib/names';
import { SILHOUETTES, genre } from '@/lib/silhouette';
import { NAME, SUB, LH_NAME, LH_SUB, EDGE, PAD, nameCuts, caser } from '@/lib/texteRoue';
import { TAU, GP, deQui } from '@/lib/roue';
import { portraitDe, vignette } from '@/lib/photos';
import { loupe, autoZoom } from '@/lib/loupe';
import { years, relation } from '@/lib/model';
import { dequoi } from '@/lib/parente';

// Parenté : bleu nuit = père, terre cuite = mère, partout (bord des cases, traits, mots, fil).
export const PERE = '#2E4552', MERE = '#C0512F';
const ROLE = { pere: { c: PERE, mot: 'père', vide: 'père inconnu' }, mere: { c: MERE, mot: 'mère', vide: 'mère inconnue' } };
const ENCRE = '#1B2A32', NOIR = '#8A979D';
// le contour d'une case choisie : sa propre couleur, un peu plus foncée (pas de contour noir : Roman, 24 décembre 2026)
const fonce = (f, q) => { const n = (f[0] === '#' ? [1, 3, 5].map((i) => parseInt(f.slice(i, i + 2), 16)) : f.match(/\d+/g).map(Number)), e = [27, 42, 50]; return `rgb(${e.map((v, i) => Math.round(n[i] + (v - n[i]) * q)).join()})`; };
const FADE = 0.3; // une personne est choisie : ce qui n'est ni son fil ni ses ancêtres s'efface
const DBL = 320; // deux touchers en moins de 320 ms : se rapprocher
const LISIBLE = 9; // taille des noms, en pixels, à partir de laquelle on les lit sans effort
const TRAIT = 1.9, MICRO = 4; // au-dessous de MICRO pixels, un nom est figuré par un trait ; au-dessous de TRAIT, rien
const lerp = (a, b, t) => a + (b - a) * t;
const doux = (t) => (t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2);
const formes = {};
const silhouette = (g) => formes[g] || (formes[g] = new Path2D(SILHOUETTES[g]));
const socle = (key) => key.split('/')[0]; // « pm/3 » (un frère) → « pm » (l'ancêtre dont il est le frère)

const Roue = forwardRef(function Roue({ model, geo, cle = '', colorMode, photos = true, continu = false, selected, onSelect, onVue, onRecit, fontFamily, inset, finesse = 0 }, ref) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const st = useRef({ w: 800, h: 600, dpr: 1, s: 1, x: 0, y: 0, dirty: true, anim: null, pulse: null, chezSoi: true, bouge: 0, u: 1 }); // u : zoom continu, ce que la personne ajoute au zoom automatique
  const [hover, setHover] = useState(null);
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

  // Versions du texte d'une case, de la plus complète (rang 0) à la plus courte : le prénom, le NOM en capitales, et les dates dessous
  // (Roman, 25 décembre 2026 : plus de « père de », « mère de » ; les traits et les couleurs le disent déjà).
  const NOM = 3; // rang du nom entier seul
  // coupé d'abord entre le prénom et le nom ; sinon là où c'est le plus étroit
  const coupes = ([f, nom]) => { const l = nameCuts(nom ? f + ' ' + nom : f, (t) => widthOf(t, true)); return nom && f.includes(' ') + nom.includes(' ') ? [l[0], [f, nom], ...l.slice(1)] : l; };
  const versions = (it) => {
    const out = [];
    const put = (nom, subs, rang) => coupes(nom).forEach((nm) => {
      const ls = [...nm.map((t) => [t, 1]), ...subs.filter(Boolean)];
      out.push({ ls, rang, bw: Math.max(...ls.map(([t, b]) => widthOf(t, !!b) * (b ? NAME : SUB))), bh: nm.length * LH_NAME + (ls.length - nm.length) * LH_SUB });
    });
    const nom = nomEnCapitales(P, it.id), f = nom[0], dates = years(it.p) && [years(it.p), 0], simple = f.split(' ')[0].split('-')[0];
    if (it.kind === 1) { if (it.g > 1) put(nom, [dates], 0); put([f], [dates], 1); if (dates) put([f], [], NOM); put([simple], [], 5); return out; }
    if (it.kind === 2) put(nom, [['suite ailleurs dans la roue', 0]], 0);
    put(nom, [dates], 0);
    if (dates) put(nom, [], NOM);
    if (simple !== f && nom[1]) put([simple, nom[1]], [], 4);
    put([f], [], 5);
    return out;
  };

  const ligneeDe = (id) => (model.lineage && id ? model.lineage.of(id) : null);
  // Cases prêtes à dessiner, et groupes : les cases d'un même cercle (ancêtres d'un côté, frères et sœurs de l'autre)
  // s'écrivent toutes de la même façon.
  const H = useMemo(() => {
    const groupes = new Map();
    const items = geo.cases.map((c) => {
      const p = c.id ? P[c.id] : null, long = cle == null ? null : cle + socle(c.key);
      const br = long == null ? model.branchOf[geo.root] || 'c' : GP[long.slice(0, 3)] || (long[0] === 'o' ? 'o' : 'c');
      const col = c.g === 0 && !c.kind ? { fill: NUIT, ink: '#FFFFFF' } : c.kind === 3 ? { fill: '#E4EAEC', ink: '#5A6B74' } : wedgeColor(colorMode, { kind: c.kind === 1 ? 1 : 0, ring: long == null ? c.g + 2 : long.length - 1, br, mere: c.role === 'mere' && c.g > (geo.root ? 0 : 1) }, p, ligneeDe(c.id));
      const it = { ...c, p, fill: c.kind === 2 ? '#EDF1F3' : col.fill, ink: col.ink, photo: photos && p && !c.kind ? portraitDe(p) : null, demi: Math.min((c.a1 - c.a0) / 2, Math.PI * 0.46), rm: (c.r0 + c.r1) / 2 };
      if (c.g + c.kind > 0) {
        const k = c.g + '|' + (c.kind === 1 ? 1 : 0);
        if (!groupes.has(k)) groupes.set(k, { l: [], g: c.g, frere: c.kind === 1, r0: c.r0, r1: c.r1, paliers: new Map() });
        it.gr = groupes.get(k);
        it.gr.l.push(it);
      }
      return it;
    });
    const parCle = new Map(items.map((x) => [x.key, x]));
    for (const it of items) { // familles : l'enfant et ses deux parents
      if (it.kind === 1 || it.kind === 3) continue;
      const b = it.key, pere = parCle.get(b + 'p'), mere = parCle.get(b + 'm');
      if ((pere && pere.id) || (mere && mere.id)) it.parents = [pere && pere.id ? pere : null, mere && mere.id ? mere : null];
    }
    const autour = Math.max(0, ...items.filter((x) => x.g === 0 && x.kind === 1).map((x) => x.r1));
    // place vraiment dessinée (la roue ne remplit pas tout son cercle) : elle est centrée là-dessus
    const B = { x0: 0, x1: 0, y0: 0, y1: 0 };
    for (const it of items) for (const a of [it.a0, it.mid, it.a1]) { const x = Math.cos(a) * it.r1, y = Math.sin(a) * it.r1; B.x0 = Math.min(B.x0, x); B.x1 = Math.max(B.x1, x); B.y0 = Math.min(B.y0, y); B.y1 = Math.max(B.y1, y); }
    return { B, items, parCle, autour, groupes: [...groupes.values()], familles: items.filter((x) => x.parents) };
  }, [geo, cle, colorMode, photos, model, widthOf]); // eslint-disable-line

  const vs = (it) => it.vs || (it.vs = it.id ? versions(it) : [{ ls: [[ROLE[it.role].vide, 0]], rang: NOM, bw: widthOf(ROLE[it.role].vide, false) * SUB, bh: LH_SUB }]);
  // place d'un texte (et d'une photo de diamètre d) dans une case, à l'échelle s ; null s'il ne tient pas
  const tient = (it, s, mode, v, d) => { const c = caser(mode, it.r0 * s + (it.kind === 1 ? PAD : EDGE), it.demi, v.bw, v.bh, d); return c.r1 <= it.r1 * s - PAD + 0.5 ? c : null; };
  // façon d'écrire d'un groupe à l'échelle s : sens du texte, photo, contenu ; null si les noms ne tiennent pas encore
  const facon = (gr, s) => {
    if (gr.r1 * s - gr.r0 * s < LH_NAME) return null;
    const vrais = gr.vrais || (gr.vrais = (() => { const l = gr.l.filter((x) => x.id && x.kind !== 2); return l.length > 40 ? l.filter((_, i) => i % Math.ceil(l.length / 40) === 0) : l.length ? l : gr.l; })());
    const ds = photos && !gr.frere ? [46, 38, 30, 24].filter((d) => d <= (gr.r1 - gr.r0) * s - EDGE - PAD) : [];
    let best = null;
    for (const mode of ['cote', 'dessous', 'bout']) for (const d of [...ds, 0]) {
      if (mode === 'dessous' && !d) continue;
      const rk = vrais.map((it) => { const v = vs(it).find((x) => tient(it, s, mode, x, d)); return v ? v.rang : 9; }).sort((a, b) => a - b);
      const r = rk[Math.min(rk.length - 1, Math.floor(rk.length * 0.86))];
      if (r > NOM) continue; // le nom entier d'abord
      const note = (d ? 5 + d / 12 : 0) + (NOM - r) * 4 + (mode === 'bout' ? 0 : 1.5);
      if (!best || note > best.note) best = { mode, d, rang: r, note };
    }
    return best;
  };
  // échelle à partir de laquelle les noms d'un groupe tiennent à leur taille normale, avec leurs dates
  const seuil = (gr) => {
    if (gr.seuil) return gr.seuil;
    let s = 0.6;
    for (let f = facon(gr, s); s < 200 && !(f && f.rang < NOM); f = facon(gr, s)) s *= 1.06;
    return (gr.seuil = s);
  };
  const placer = (it, s, mode, v, d, c) => {
    const plus = (it.r1 * s - PAD - c.r1) / 2, bout = mode === 'bout', m = it.mid;
    return { v, mode, rc: c.rt + plus, d, rd: d ? c.rd + (mode === 'dessous' ? plus * 0.7 : plus) : 0, rot: bout ? (Math.cos(m) < -0.0001 ? m + Math.PI : m) : Math.sin(m) > 0.0001 ? m - Math.PI / 2 : m + Math.PI / 2 };
  };
  // Une vraie photo se montre dès que possible, même si les cases voisines n'ont pas la place d'un rond : le nom reste entier,
  // écrit un peu plus petit s'il le faut (q = de combien).
  const avecPhoto = (it, s, f) => {
    for (const q of [1, 1.12, 1.25, 1.4]) for (const d of [46, 38, 32]) for (const mode of ['dessous', 'cote', 'bout']) for (const v of vs(it)) {
      if (v.rang < f.rang || v.rang > NOM) continue;
      const c = tient(it, s * q, mode, v, d);
      if (c) return { ...placer(it, s * q, mode, v, d, c), q };
    }
    return null;
  };
  const poser = (it, s, f, secours) => {
    // le nom entier passe avant la photo : « Joseph Désiré Certain » sans photo plutôt que « Joseph Certain » avec
    for (const [d, max] of f.d ? [[f.d, NOM], [0, NOM], [f.d, 9], [0, 9]] : [[0, 9]]) for (const v of vs(it)) {
      if (v.rang < f.rang || v.rang > max) continue;
      const c = tient(it, s, f.mode, v, d);
      if (c) return placer(it, s, f.mode, v, d, c);
    }
    // case plus étroite que ses voisines : le texte le plus court, dans le sens où il tient
    if (!secours) for (const mode of ['bout', 'cote']) { const p = poser(it, s, { mode, d: 0, rang: 0 }, true); if (p) return p; }
    return null;
  };
  // texte d'une case à l'échelle s : { l, k } ; k < 1 = le même texte dessiné plus petit, dans une case encore trop petite
  const texte = (it, s) => {
    const gr = it.gr, s1 = seuil(gr), petit = s < s1;
    // dans une grande case, le texte grandit aussi (jusqu'à 1,4 fois) : g
    const cran = petit ? 'p' : Math.floor(Math.log(s / s1) / 0.08), sn = petit ? s1 : s1 * Math.exp(cran * 0.08), g = Math.max(1, Math.min(1.4, Math.sqrt(sn / s1) / 1.08)), sc = sn / g;
    let pal = gr.paliers.get(cran);
    if (!pal) { pal = { f: facon(gr, sc), lays: new Map() }; gr.paliers.set(cran, pal); if (gr.paliers.size > 14) gr.paliers.delete([...gr.paliers.keys()].find((x) => x !== 'p' && x !== cran)); }
    if (!pal.f) return null;
    if (!pal.lays.has(it)) {
      const l = poser(it, sc, pal.f);
      pal.lays.set(it, (it.photo && !(l && l.d) && avecPhoto(it, sc, pal.f)) || l);
    }
    const l = pal.lays.get(it), q = (l && l.q) || 1;
    return l && { l, k: (petit ? s / s1 : g) / q, z: (petit ? s / s1 : s / sc) / q };
  };
  const taille = (it, s) => (it.gr ? NAME * Math.min(1, s / seuil(it.gr)) : NAME); // taille du nom à l'écran

  // photos déjà chargées ; quand une photo arrive, la roue se redessine
  const imgs = useRef(new Map());
  const image = (url) => {
    let im = imgs.current.get(url);
    if (!im) {
      im = new Image();
      // pour imprimer, l'image doit pouvoir être relue ; l'adresse change pour ne pas reprendre la copie du navigateur
      if (finesse) im.crossOrigin = 'anonymous';
      im.onload = () => { st.current.dirty = true; };
      im.onerror = () => { im.ko = true; st.current.dirty = true; };
      im.src = finesse ? url + (url.includes('?') ? '&' : '?') + 'impression' : url;
      imgs.current.set(url, im);
    }
    return im.complete && im.naturalWidth ? im : null;
  };

  // le portrait en petit (déjà cadré) ; à défaut, et pour imprimer, l'image entière et la place du visage
  const visage = (photo) => {
    if (!photo) return {};
    if (!finesse) { const u = vignette(photo, 96), im = image(u); if (im) return { im }; if (!imgs.current.get(u).ko) return {}; }
    return { im: image(photo.src), v: photo.v };
  };

  // la même photo dans un ton doux : une peinture, une photo grise et une photo jaunie vont alors ensemble quand elles sont minuscules
  const douces = useRef(new Map());
  const douce = (im) => {
    let c = douces.current.get(im);
    if (c) return c;
    c = document.createElement('canvas');
    c.width = c.height = 96;
    const g = c.getContext('2d'), m = Math.min(im.naturalWidth, im.naturalHeight), couche = (mode, al, f) => { g.globalCompositeOperation = mode; g.globalAlpha = al; g.fillStyle = f; g.fillRect(0, 0, 96, 96); };
    g.drawImage(im, (im.naturalWidth - m) / 2, (im.naturalHeight - m) / 2, m, m, 0, 0, 96, 96);
    couche('saturation', 0.75, '#808080');
    couche('color', 0.5, '#C9A37E');
    couche('soft-light', 1, '#E8E0D8');
    douces.current.set(im, c);
    return c;
  };

  const selIt = useMemo(() => {
    if (!selected) return null;
    const { id, key } = selected;
    const k = key != null && H.parCle.get(key);
    return (k && k.id === id && k) || H.items.find((x) => x.id === id && x.kind !== 2) || H.items.find((x) => x.id === id) || null;
  }, [H, selected]);

  // ---- dessin ----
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
  // rond de profil, toujours droit (un visage se lit debout) ; sans portrait, une silhouette d'homme, de femme ou d'enfant
  const disque = (ctx, x, y, rad, photo, ink, p) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,0.62)';
    ctx.fill();
    const { im, v } = visage(photo);
    ctx.save();
    ctx.clip();
    if (im) {
      const k = v ? rad / (v.r * im.naturalWidth) : Math.max((2 * rad) / im.naturalWidth, (2 * rad) / im.naturalHeight);
      const iw = im.naturalWidth * k, ih = im.naturalHeight * k;
      ctx.drawImage(im, v ? -v.x * iw : -iw / 2, v ? -v.y * ih : -rad - (ih - 2 * rad) * 0.2, iw, ih);
    } else {
      ctx.fillStyle = ink;
      ctx.globalAlpha *= 0.34;
      ctx.scale(rad / 20, rad / 20);
      ctx.translate(-20, -20);
      ctx.fill(silhouette(genre(p)));
    }
    ctx.restore();
    if (im) { ctx.beginPath(); ctx.arc(0, 0, rad, 0, TAU); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke(); }
    ctx.restore();
  };
  const centre = (ctx, c0) => {
    const { root } = geo;
    if (!root) {
      const k = Math.min(1, (c0 - 5) / (Math.max(widthOf('Carole', true), widthOf('Olivier', true)) * NAME));
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-0.75, -c0, 1.5, c0 * 2); // Carole d'un côté, Olivier de l'autre
      ctx.save();
      ctx.scale(k, k);
      ecrire(ctx, [['Carole', 1]], (-c0 * 0.5) / k, 0, '#FFFFFF');
      ecrire(ctx, [['Olivier', 1]], (c0 * 0.5) / k, 0, '#FFFFFF');
      ctx.restore();
      return;
    }
    const nom = shortName(P, root), f = prenom(P, root), large = c0 * 1.72;
    const tient = (ls) => ls.length <= 2 && ls.every((t) => widthOf(t, true) * NAME <= large);
    const ls = nameCuts(nom, (t) => widthOf(t, true)).filter((x) => x.length > 1 || !nom.includes(' ')).find(tient)
      || [[f.split('-')[0], nom.slice(f.length).trim()], [f], [f.split('-')[0]]].find((x) => x.every(Boolean) && tient(x)) || [f.split('-')[0]];
    const ph = photos && portraitDe(P[root]);
    if (ph) {
      disque(ctx, 0, -c0 * 0.42, c0 * 0.4, ph, ENCRE);
      ecrire(ctx, ls.map((t) => [t, 1]), 0, c0 * 0.02 + 4 + (ls.length * LH_NAME) / 2, '#FFFFFF');
    } else ecrire(ctx, [...ls.map((t) => [t, 1]), ...(ls.length < 3 && years(P[root]) ? [[years(P[root]), 0]] : [])], 0, 0, '#FFFFFF');
  };
  // contour d'une case, à l'échelle s : coins arrondis et un vide entre voisines ; une case étroite est tracée avec des droites
  const tracer = (ctx, it, s) => {
    const r0 = it.r0 * s, r1 = it.r1 * s, large = (it.a1 - it.a0) * r1, ep = r1 - r0;
    if (r0 > 6 && ep > 9 && (it.a1 - it.a0) * r0 > 11 && it.a1 - it.a0 < TAU - 0.01) {
      const q = Math.min(10, ep * 0.2, (it.a1 - it.a0) * r0 * 0.24), g = Math.min(1.5, (it.a1 - it.a0) * r0 * 0.03);
      const pt = (r, a) => [Math.cos(a) * r, Math.sin(a) * r], d = (r) => it.a0 + g / r, f = (r) => it.a1 - g / r;
      ctx.moveTo(...pt(r1, d(r1) + q / r1));
      ctx.arc(0, 0, r1, d(r1) + q / r1, f(r1) - q / r1);
      ctx.quadraticCurveTo(...pt(r1, f(r1)), ...pt(r1 - q, f(r1 - q)));
      ctx.lineTo(...pt(r0 + q, f(r0 + q)));
      ctx.quadraticCurveTo(...pt(r0, f(r0)), ...pt(r0, f(r0) - q / r0));
      ctx.arc(0, 0, r0, f(r0) - q / r0, d(r0) + q / r0, true);
      ctx.quadraticCurveTo(...pt(r0, d(r0)), ...pt(r0 + q, d(r0 + q)));
      ctx.lineTo(...pt(r1 - q, d(r1 - q)));
      ctx.quadraticCurveTo(...pt(r1, d(r1)), ...pt(r1, d(r1) + q / r1));
      ctx.closePath();
      return;
    }
    if (large < 40 || large * large < r1 * 1.2) {
      const c0 = Math.cos(it.a0), s0 = Math.sin(it.a0), c1 = Math.cos(it.a1), s1 = Math.sin(it.a1);
      ctx.moveTo(c0 * r1, s0 * r1); ctx.lineTo(c1 * r1, s1 * r1); ctx.lineTo(c1 * r0, s1 * r0); ctx.lineTo(c0 * r0, s0 * r0);
    } else {
      if (r0 > 0.5) ctx.moveTo(Math.cos(it.a0) * r1, Math.sin(it.a0) * r1); else if (it.a1 - it.a0 < TAU - 0.01) ctx.moveTo(0, 0);
      ctx.arc(0, 0, r1, it.a0, it.a1);
      if (r0 > 0.5) ctx.arc(0, 0, r0, it.a1, it.a0, true);
    }
    ctx.closePath();
  };
  // Traits d'une famille : de l'enfant vers son père (bleu nuit) et vers sa mère (terre cuite), en équerre dans l'espace entre les deux cercles.
  const famille = (ctx, it, s, gros) => {
    // les frères et sœurs de Carole et d'Olivier forment un cercle autour d'eux : ils partagent les mêmes parents, le trait part de ce cercle
    const r0 = (it.g === 0 ? H.autour || it.r1 : it.r1) * s, r1 = (it.parents[0] || it.parents[1]).r0 * s, m = lerp(r0, r1, [0.5, 0.78, 0.24][it.etage || 0]), a = it.mid; // etage : deux familles voisines qui se croisent ne se confondent pas
    const pt = (t, r) => [Math.cos(t) * r, Math.sin(t) * r];
    it.parents.forEach((p, i) => {
      if (!p) return;
      ctx.beginPath();
      ctx.moveTo(...pt(a, r0));
      ctx.lineTo(...pt(a, m));
      if (Math.abs(p.mid - a) * m > 0.4) ctx.arc(0, 0, m, a, p.mid, p.mid < a);
      ctx.lineTo(...pt(p.mid, r1));
      ctx.strokeStyle = i ? MERE : PERE;
      ctx.lineWidth = gros;
      ctx.stroke();
    });
    if (it.parents[0] && it.parents[1]) { ctx.beginPath(); ctx.moveTo(...pt(a, r0)); ctx.lineTo(...pt(a, m)); ctx.strokeStyle = NOIR; ctx.lineWidth = gros; ctx.stroke(); }
  };

  // place du « i » (rayon b) : le premier coin de la case où il ne cache ni le nom ni la photo, au besoin à cheval sur le bord,
  // au besoin un peu plus petit ; sinon l'endroit où il en cache le moins
  const coin = (it, s, b0, T) => {
    const e = it.ecrit, o = it.rond;
    let mieux = null;
    for (const q of [1, 0.8, 0.65]) {
      const b = b0 * q, R1 = it.r1 * s, R0 = it.r0 * s;
      for (const [r, cote] of [[R1 - b * 1.25, 1], [R1 - b * 1.25, 0], [R1, 1], [R1, 0], [R0 + b * 1.6, 1], [R0 + b * 1.6, 0]]) {
        const a = cote ? it.a1 - (b * 1.25) / r : it.a0 + (b * 1.25) / r, t = T && T((Math.cos(a) * r) / s, (Math.sin(a) * r) / s), x = T ? t.x : Math.cos(a) * r, y = T ? t.y : Math.sin(a) * r;
        let libre = Infinity;
        if (e) {
          const u = (x - e.x) * Math.cos(e.rot) + (y - e.y) * Math.sin(e.rot), v = (y - e.y) * Math.cos(e.rot) - (x - e.x) * Math.sin(e.rot);
          libre = Math.hypot(Math.max(0, Math.abs(u) - e.w), Math.max(0, Math.abs(v) - e.h)) - b;
        }
        if (o) libre = Math.min(libre, Math.hypot(x - o.x, y - o.y) - o.r - b);
        if (libre >= 0.5) return { x, y, b };
        if (!mieux || libre > mieux.libre) mieux = { x, y, b, libre };
      }
    }
    return mieux;
  };

  const lettreI = (ctx, x, y, b) => {
    ctx.beginPath();
    ctx.arc(x, y, b, 0, TAU);
    ctx.fillStyle = NUIT;
    ctx.fill();
    ctx.fillStyle = OR;
    ctx.font = `800 ${b * 1.55}px ${fontFamily}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('i', x, y + b * 0.54);
  };
  const medaille = (ctx, im, x, y, r, al, vrai) => {
    ctx.save();
    ctx.globalAlpha = al;
    ctx.translate(x, y);
    ctx.beginPath(); ctx.arc(0, 0, r + Math.min(1.6, r * 0.16), 0, TAU); ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
    if (vrai < 1) ctx.drawImage(douce(im), -r, -r, 2 * r, 2 * r);
    if (vrai) { ctx.globalAlpha = al * vrai; const c = Math.min(im.naturalWidth, im.naturalHeight); ctx.drawImage(im, (im.naturalWidth - c) / 2, (im.naturalHeight - c) / 2, c, c, -r, -r, 2 * r, 2 * r); }
    ctx.restore();
  };

  // ---- zoom continu (lib/loupe.js) : les mêmes cases, vues à travers la loupe ----
  const milieu = () => { const S = st.current, I = libre(); return { x: (S.w + I.left - I.right) / 2, y: (S.h + I.top - I.bottom) / 2, A: Math.max(60, (S.w - I.left - I.right) / 2 - 3), B: Math.max(60, (S.h - I.top - I.bottom) / 2 - 3) }; };
  const verre = () => { const S = st.current, m = milieu(); return { m, ...loupe({ s: S.s, fx: (m.x - S.w / 2 - S.x) / S.s, fy: (m.y - S.h / 2 - S.y) / S.s, A: m.A, B: m.B }) }; };
  const drawLoupe = () => {
    const c = canvasRef.current, ctx = c.getContext('2d'), S = st.current, { m, T, dir } = verre(), P_ = (r, a) => T(Math.cos(a) * r, Math.sin(a) * r);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(S.dpr, 0, 0, S.dpr, S.dpr * m.x, S.dpr * m.y);
    const sel = selIt, sk = sel ? socle(sel.key) : null, garde = (it) => !sel || it === sel || (it.kind !== 1 && (it.key.startsWith(sk) || sk.startsWith(it.key)));
    // chaque case : sa place et sa taille à l'écran (h du centre vers le bord, l en travers) ; s : le zoom équivalent pour son texte
    const vus = [];
    for (const it of H.items) {
      const t = P_(it.rm, it.mid), [ex, ey] = dir(t, Math.cos(it.mid), Math.sin(it.mid)), [tx, ty] = dir(t, -Math.sin(it.mid), Math.cos(it.mid)), h1 = Math.hypot(ex, ey), l1 = Math.hypot(tx, ty);
      const h = h1 * (it.r1 - it.r0), l = l1 * Math.min(it.a1 - it.a0, 2) * it.rm;
      if (h * l > 0.5) vus.push({ it, t, h, l, h1, l1, s: Math.min(h1, l1) });
    }
    const chemin = ({ it, h, l, h1, l1 }) => {
      const nl = it.a1 - it.a0 > 3 ? 60 : Math.max(1, Math.min(12, Math.ceil(l / 16))), nh = Math.max(1, Math.min(4, Math.ceil(h / 40))), rond = h > 9 && l > 11 && it.r0 > 0.5;
      const q = rond ? Math.min(10, h * 0.2, l * 0.2) : 0, qa = q / (l1 * it.rm), qr = q / h1, va = (r, a) => { const p = P_(r, a); ctx.lineTo(p.x, p.y); }, coude = (r, a, r2, a2) => { const p = P_(r, a), z = P_(r2, a2); ctx.quadraticCurveTo(p.x, p.y, z.x, z.y); };
      const p0 = P_(it.r1, it.a0 + qa);
      ctx.moveTo(p0.x, p0.y);
      for (let k = 1; k <= nl; k++) va(it.r1, it.a0 + qa + ((it.a1 - it.a0 - 2 * qa) * k) / nl);
      if (it.r0 < 0.5) { if (it.a1 - it.a0 < TAU - 0.01) va(0, 0); ctx.closePath(); return; }
      if (rond) coude(it.r1, it.a1, it.r1 - qr, it.a1);
      for (let k = 1; k <= nh; k++) va(it.r1 - qr - ((it.r1 - it.r0 - 2 * qr) * k) / nh, it.a1);
      if (rond) coude(it.r0, it.a1, it.r0, it.a1 - qa);
      for (let k = 1; k <= nl; k++) va(it.r0, it.a1 - qa - ((it.a1 - it.a0 - 2 * qa) * k) / nl);
      if (rond) coude(it.r0, it.a0, it.r0 + qr, it.a0);
      for (let k = 1; k <= nh; k++) va(it.r0 + qr + ((it.r1 - it.r0 - 2 * qr) * k) / nh, it.a0);
      if (rond) coude(it.r1, it.a0, it.r1, it.a0 + qa);
      ctx.closePath();
    };
    const vsel = sel && vus.find((v) => v.it === sel);
    if (vsel) { ctx.save(); ctx.shadowColor = 'rgba(27, 42, 50, 0.45)'; ctx.shadowBlur = 16 * S.dpr; ctx.shadowOffsetY = 3 * S.dpr; ctx.fillStyle = sel.fill; ctx.beginPath(); chemin(vsel); ctx.fill(); ctx.restore(); }
    const par = new Map();
    for (const v of vus) { const k = v.it.fill + (garde(v.it) ? '|1' : '|' + FADE); if (!par.has(k)) par.set(k, []); par.get(k).push(v); }
    for (const [k, l] of par) { const [f, al] = k.split('|'); ctx.globalAlpha = +al; ctx.fillStyle = f; ctx.beginPath(); for (const v of l) chemin(v); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (const v of vus) {
      const { it, h, l } = v;
      if ((!it.g && !it.kind) || l < 5 || h < 5) continue;
      ctx.globalAlpha = garde(it) ? 1 : FADE;
      if (it.kind === 2) { ctx.beginPath(); chemin(v); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#8A979D'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); }
      else if (l < 11 || h < 9) { ctx.beginPath(); chemin(v); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 0.6; ctx.stroke(); }
      if (it.role && it.id && l > 7) {
        const e = Math.min(4, h * 0.12, l * 0.16), da = Math.min(l * 0.22, 30) / (v.l1 * it.r0), r = it.r0 + e / 2 / v.h1;
        ctx.beginPath();
        for (let k = -2; k <= 2; k++) { const p = P_(r, it.mid + (da * k) / 2); ctx[k === -2 ? 'moveTo' : 'lineTo'](p.x, p.y); }
        ctx.strokeStyle = ROLE[it.role].c; ctx.lineWidth = e; ctx.stroke();
      }
    }
    // traits de parenté
    const trait = (l, coul, gros) => { ctx.beginPath(); l.forEach(([r, a], k) => { const p = P_(r, a); ctx[k ? 'lineTo' : 'moveTo'](p.x, p.y); }); ctx.strokeStyle = coul; ctx.lineWidth = gros; ctx.stroke(); };
    const lies = (it, gros, seul = -1) => {
      const r0 = it.g === 0 ? H.autour || it.r1 : it.r1, r1 = (it.parents[0] || it.parents[1]).r0, md = lerp(r0, r1, [0.5, 0.78, 0.24][it.etage || 0]), a = it.mid;
      it.parents.forEach((p, i) => {
        if (!p || (seul >= 0 && i !== seul)) return;
        const n = Math.max(2, Math.min(40, Math.ceil(Math.abs(p.mid - a) * 24)));
        trait([[r0, a], ...Array.from({ length: n + 1 }, (_, k) => [md, lerp(a, p.mid, k / n)]), [r1, p.mid]], i ? MERE : PERE, gros);
      });
      if (seul < 0 && it.parents[0] && it.parents[1]) trait([[r0, a], [md, a]], NOIR, gros);
    };
    ctx.lineJoin = 'round';
    const ou = new Map(vus.map((v) => [v.it, v]));
    for (const it of H.familles) {
      const p = it.parents[0] || it.parents[1], v = ou.get(p) || ou.get(it), jeu = v && (p.r0 - (it.g === 0 && H.autour ? H.autour : it.r1)) * v.h1;
      if (!v || jeu < 1.6 || v.l < 3) continue;
      ctx.globalAlpha = garde(it) && garde(p) ? 1 : FADE;
      lies(it, Math.max(0.6, Math.min(2.4, jeu * 0.16)));
    }
    ctx.globalAlpha = 1;
    { const t = T(0, 0), z = Math.min(t.fr, t.ft) * S.s; if (geo.c0 * z > 7) { ctx.save(); ctx.translate(t.x, t.y); centre(ctx, geo.c0 * z); ctx.restore(); } }
    // textes : au bord, le nom écrit plus petit ; au milieu, la photo en plus, et le texte grandit
    for (const v of vus) {
      const { it } = v;
      it.ecrit = it.rond = null;
      if (!it.gr || v.h < 5 || v.l < 5) continue;
      const s1 = seuil(it.gr), sq = v.s < s1 ? v.s : s1 * Math.exp(Math.floor(Math.log(v.s / s1) / 0.24) * 0.24), t = texte(it, sq);
      if (!t) continue;
      const { l } = t, al = garde(it) ? 1 : FADE + 0.12, rb = (l.rc * t.z) / sq, dc = Math.cos(l.rot), ds = Math.sin(l.rot);
      let k = Math.min(1.7, t.k * (v.s / sq));
      // les deux bouts de la ligne, vus à travers la loupe : le texte suit la case et rapetisse s'il y tient moins bien qu'au milieu
      const demi = (l.v.bw * k) / 2 / Math.hypot(...dir(v.t, dc, ds)), bx = Math.cos(it.mid) * rb, by = Math.sin(it.mid) * rb, pa = T(bx - dc * demi, by - ds * demi), pb = T(bx + dc * demi, by + ds * demi);
      const large = Math.hypot(pb.x - pa.x, pb.y - pa.y);
      k *= Math.min(1, large / Math.max(1, l.v.bw * k), ((l.mode === 'bout' ? v.l : v.h) * 0.96) / ((l.v.bh + (l.mode === 'dessous' ? l.d : 0)) * k));
      if (NAME * k < 5) continue;
      const rot = Math.atan2(pb.y - pa.y, pb.x - pa.x), c0 = { x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 };
      ctx.globalAlpha = al;
      if (l.d && NAME * k >= MICRO) {
        const p = P_((l.rd * t.z) / sq, it.mid), o = l.mode === 'cote' ? (-(l.v.bw + 4) / 2) * k : 0;
        it.rond = { x: p.x + Math.cos(rot) * o, y: p.y + Math.sin(rot) * o, r: (l.d / 2) * k };
        disque(ctx, it.rond.x, it.rond.y, it.rond.r, it.photo, it.ink, it.p);
      }
      const dx = l.d && l.mode === 'cote' ? (l.d + 4) / 2 : 0;
      it.ecrit = { x: c0.x + Math.cos(rot) * dx * k, y: c0.y + Math.sin(rot) * dx * k, rot, w: (l.v.bw * k) / 2, h: (l.v.bh * k) / 2 };
      ctx.save();
      ctx.translate(c0.x, c0.y); ctx.rotate(rot); ctx.scale(k, k);
      ecrire(ctx, l.v.ls, dx, 0, it.ink);
      ctx.restore();
    }
    S.infos = [];
    for (const v of vus) {
      const { it } = v, b0 = Math.min(9, v.h * 0.2, v.l * 0.16);
      if (!it.id || !it.g || it.kind > 1 || !model.noticesBy[it.id] || b0 < 6) continue;
      const { x, y, b } = coin(it, v.s, b0, T);
      ctx.globalAlpha = garde(it) ? 1 : FADE;
      lettreI(ctx, x, y, b);
      S.infos.push({ x: x + m.x, y: y + m.y, b, it });
    }
    S.medailles = [];
    if (photos) for (const v of vus) {
      const { it } = v;
      if (!it.photo || !it.g || it.rond || it.ecrit) continue;
      const { im } = visage(it.photo), r = Math.max(4, Math.min(24, v.h * 0.42, v.l * 0.46));
      if (!im || S.medailles.some((q) => Math.hypot(q.x - v.t.x, q.y - v.t.y) < q.r + r + 1)) continue;
      medaille(ctx, im, v.t.x, v.t.y, r, garde(it) ? 1 : FADE + 0.1, Math.max(0, Math.min(1, (r - 9) / 6)));
      S.medailles.push({ x: v.t.x, y: v.t.y, r, it });
    }
    ctx.globalAlpha = 1;
    const fil = sel || (hover && hover.it);
    if (fil && fil.g) {
      const k = socle(fil.key);
      ctx.lineCap = 'round';
      for (const it of H.familles) if (k.startsWith(it.key) && it.key !== k) { const i = { p: 0, m: 1 }[k[it.key.length]]; if (i !== undefined && it.parents[i]) lies(it, 3, i); }
      ctx.lineCap = 'butt';
    }
    const contour = (v, coul, large) => { ctx.beginPath(); chemin(v); ctx.strokeStyle = coul; ctx.lineWidth = large; ctx.stroke(); };
    if (vsel && sel.g) contour(vsel, fonce(sel.fill, 0.34), 1.5);
    if (hover && hover.it && hover.it !== sel && hover.it.g) { const v = ou.get(hover.it); if (v) contour(v, fonce(hover.it.fill, 0.3), 1.4); }
  };

  const draw = () => {
    const c = canvasRef.current;
    if (!c) return;
    if (continu) { drawLoupe(); return; }
    const ctx = c.getContext('2d'), S = st.current, { s, w: W, h: Ht, dpr } = S;
    const ox = W / 2 + S.x, oy = Ht / 2 + S.y, now = performance.now();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.setTransform(dpr, 0, 0, dpr, dpr * ox, dpr * oy);
    const vis = (it) => {
      const r = it.rm * s, pad = Math.max(it.r1 - it.r0, (it.a1 - it.a0) * it.r1) * s, x = Math.cos(it.mid) * r + ox, y = Math.sin(it.mid) * r + oy;
      return x + pad > 0 && x - pad < W && y + pad > 0 && y - pad < Ht;
    };
    const vus = H.items.filter(vis);
    // une personne est choisie, ou survolée : son fil jusqu'au centre et ses ancêtres
    const sel = selIt, sk = sel ? socle(sel.key) : null;
    const garde = (it) => !sel || it === sel || (it.kind !== 1 && (it.key.startsWith(sk) || sk.startsWith(it.key)));
    // la case choisie est un peu soulevée : une ombre douce sous elle
    if (sel && vis(sel)) {
      ctx.save();
      ctx.shadowColor = 'rgba(27, 42, 50, 0.45)'; ctx.shadowBlur = 16 * dpr; ctx.shadowOffsetY = 3 * dpr;
      ctx.fillStyle = sel.fill;
      ctx.beginPath(); tracer(ctx, sel, s); ctx.fill();
      ctx.restore();
    }
    // cases, couleur par couleur
    const par = new Map();
    for (const it of vus) { const k = it.fill + (garde(it) ? '|1' : '|' + FADE); if (!par.has(k)) par.set(k, []); par.get(k).push(it); }
    for (const [k, l] of par) {
      const [f, al] = k.split('|');
      ctx.globalAlpha = +al;
      ctx.fillStyle = f;
      ctx.beginPath();
      for (const it of l) tracer(ctx, it, s);
      ctx.fill();
    }
    // son contour, sous le « i », la photo et les traits
    const contour = (it, c1, large) => { ctx.beginPath(); tracer(ctx, it, s); ctx.strokeStyle = c1; ctx.lineWidth = large; ctx.stroke(); };
    ctx.globalAlpha = 1;
    if (sel && sel.g) contour(sel, fonce(sel.fill, 0.34), 1.5);
    // séparations blanches et petite prise où arrive le trait : bleu nuit pour un père, terre cuite pour une mère
    for (const it of vus) {
      if (!it.g && !it.kind) continue;
      const large = (it.a1 - it.a0) * it.r0 * s, epais = (it.r1 - it.r0) * s;
      if (large < 7 || epais < 7) continue;
      ctx.globalAlpha = garde(it) ? 1 : FADE;
      if (it.kind === 2) { ctx.beginPath(); tracer(ctx, it, s); ctx.setLineDash([5, 4]); ctx.strokeStyle = '#8A979D'; ctx.lineWidth = 1.2; ctx.stroke(); ctx.setLineDash([]); }
      else if (large < 12 || epais < 10) { ctx.beginPath(); tracer(ctx, it, s); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.min(1.2, large * 0.05); ctx.stroke(); }
      if (it.role && it.id) {
        const e = Math.min(4, epais * 0.12, large * 0.16), m = Math.min(large * 0.22, 30) / (it.r0 * s);
        ctx.beginPath();
        ctx.arc(0, 0, it.r0 * s + e / 2, it.mid - m, it.mid + m);
        ctx.strokeStyle = ROLE[it.role].c;
        ctx.lineWidth = e;
        ctx.stroke();
      }
    }
    // traits de parenté, dès que les cases sont assez grandes pour les suivre
    ctx.lineJoin = 'round';
    for (const it of H.familles) {
      const p = it.parents[0] || it.parents[1], jeu = (p.r0 - (it.g === 0 && H.autour ? H.autour : it.r1)) * s, large = (p.a1 - p.a0) * p.r0 * s;
      if (jeu < 2.6 || large < 3.5 || !(vis(it) || (it.parents[0] && vis(it.parents[0])) || (it.parents[1] && vis(it.parents[1])))) continue;
      ctx.globalAlpha = garde(it) && garde(p) ? 1 : FADE;
      famille(ctx, it, s, Math.max(0.8, Math.min(2.4, jeu * 0.16)));
    }
    ctx.globalAlpha = sel && sk ? (sk[0] === 'c' || sk[0] === 'o' || geo.root ? 1 : FADE) : 1;
    if (geo.c0 * s < 400) centre(ctx, geo.c0 * s);
    // Une grande case dont le nom est sorti de l'écran le ramène dans la partie que l'on voit, comme un nom de pays sur une
    // carte. Tant que l'on bouge, les noms restent accrochés à leur case ; ils ne glissent qu'après, lentement, et seulement
    // s'ils ne se voient plus.
    const I = libre(), xa = I.left - ox, xb = W - I.right - ox, ya = I.top - oy, yb = Ht - I.bottom - oy;
    const calme = now - S.bouge > 160 && !S.anim, pas = 1 - Math.exp(-Math.min(60, now - (S.image || now)) / 260), RIEN = { r: 0, a: 0 };
    S.image = now;
    const suit = (it, l, z, k) => {
      const ep = (it.r1 - it.r0) * s, large = (it.a1 - it.a0) * it.rm * s;
      if (ep < 190 && large < 190) { it.dep = null; return RIEN; }
      const rt = l.d ? (l.rc + l.rd) / 2 * z : l.rc * z, demiT = ((l.v.bw + (l.d && l.mode !== 'dessous' ? l.d + 4 : 0)) / 2) * k + 12, demiR = (l.v.bh / 2 + l.d / 2) * k + 8, [mr, ma] = l.mode === 'bout' ? [demiT, demiR] : [demiR, demiT];
      const d = it.dep || (it.dep = { r: 0, a: 0, va: 0, vr: 0 });
      const vu = (r, a, m) => { const x = Math.cos(it.mid + a) * r, y = Math.sin(it.mid + a) * r; return x > xa + m && x < xb - m && y > ya + m && y < yb - m; };
      if (calme && (ep < 0.45 * Math.min(xb - xa, yb - ya) || large < 0.7 * (xb - xa)) && vu(rt, 0, 34)) d.vr = d.va = 0; // la case entière se voit : retour à sa place
      else if (calme && !vu(rt + d.r * s, d.a, 34)) {
        // il ne se voit plus : sa place d'origine si elle se voit, sinon la partie visible de la case
        let r = rt, a = 0;
        if (!vu(rt, 0, 34)) {
          const x = Math.max(xa + 90, Math.min(xb - 90, Math.cos(it.mid) * rt)), y = Math.max(ya + 90, Math.min(yb - 90, Math.sin(it.mid) * rt));
          r = Math.hypot(x, y); a = Math.atan2(y, x) - it.mid;
          a -= TAU * Math.round(a / TAU);
        }
        const R0 = Math.min(rt, it.r0 * s + mr), R1 = Math.max(rt, it.r1 * s - mr);
        r = Math.max(R0, Math.min(R1, r));
        const da = Math.max(0, it.demi - ma / r);
        d.vr = (r - rt) / s; d.va = Math.max(-da, Math.min(da, a));
      }
      if (calme && (Math.abs(d.vr - d.r) * s > 0.4 || Math.abs(d.va - d.a) * rt > 0.4)) { d.r += (d.vr - d.r) * pas; d.a += (d.va - d.a) * pas; S.dirty = true; }
      return { r: d.r * s, a: d.a };
    };
    // textes
    for (const it of vus) {
      it.ecrit = it.rond = null;
      if (!it.gr) continue;
      const t = texte(it, s);
      if (!t) continue;
      const { l, k, z } = t, f = NAME * k, dep = suit(it, l, z, k);
      if (f < TRAIT) continue;
      const al = garde(it) ? 1 : FADE + 0.12, rc = l.rc * z + dep.r, m = it.mid + dep.a, rot = l.rot + dep.a;
      ctx.globalAlpha = al;
      if (l.d && f >= MICRO) {
        const rd = l.rd * z + dep.r, o = l.mode === 'cote' ? (-(l.v.bw + 4) / 2) * k : 0;
        it.rond = { x: Math.cos(m) * rd + Math.cos(rot) * o, y: Math.sin(m) * rd + Math.sin(rot) * o, r: (l.d / 2) * k };
        disque(ctx, it.rond.x, it.rond.y, it.rond.r, it.photo, it.ink, it.p);
      }
      ctx.save();
      ctx.translate(Math.cos(m) * rc, Math.sin(m) * rc);
      ctx.rotate(rot);
      if (k !== 1) ctx.scale(k, k);
      const dx = l.d && l.mode === 'cote' ? (l.d + 4) / 2 : 0;
      it.ecrit = { x: Math.cos(m) * rc + Math.cos(rot) * dx * k, y: Math.sin(m) * rc + Math.sin(rot) * dx * k, rot, w: (l.v.bw * k) / 2, h: (l.v.bh * k) / 2 };
      if (f >= MICRO) ecrire(ctx, l.v.ls, dx, 0, it.ink);
      else if (it.photo && !finesse && visage(it.photo).im) it.ecrit = null; // sa petite photo suffit
      else {
        // trop petit pour être lu : un trait à la place du nom, qui annonce qu'il est là
        ctx.globalAlpha = al * 0.3;
        ctx.fillStyle = it.ink;
        const n = l.v.ls.length;
        l.v.ls.forEach(([x, b], i) => { const lg = widthOf(x, !!b) * (b ? NAME : SUB); ctx.fillRect(dx - lg / 2, (i - n / 2) * LH_NAME + 4, lg, 6); });
      }
      ctx.restore();
    }
    // le « i » doré des personnes qui ont un récit : dans le coin de la case, dès qu'elle est assez grande
    S.infos = [];
    if (onRecit) for (const it of vus) {
      if (!it.id || !it.g || it.kind > 1 || !model.noticesBy[it.id]) continue;
      const b0 = Math.min(8.5, (it.r1 - it.r0) * s * 0.2, (it.a1 - it.a0) * it.r1 * s * 0.16);
      if (b0 < 5) continue; // trop petit pour une lettre : rien ; il apparaît en zoomant
      const { x, y, b } = coin(it, s, b0);
      ctx.globalAlpha = garde(it) ? 1 : FADE;
      lettreI(ctx, x, y, b);
      S.infos.push({ x: x + ox, y: y + oy, b, it });
    }
    ctx.globalAlpha = 1;
    // Petites photos (Roman, 24 décembre 2026) : une vraie photo se voit dès l'ouverture, même quand la case est minuscule. Elle tient dans sa
    // case, à sa place, et grandit avec elle ; toutes ont le même ton doux, et retrouvent leurs couleurs en grandissant.
    S.medailles = [];
    if (photos && !finesse) {
      ctx.imageSmoothingQuality = 'high';
      for (const it of vus.filter((x) => x.photo && x.g && !x.rond).sort((a, b) => a.g - b.g)) {
        const { im } = visage(it.photo);
        if (!im) continue;
        const e = it.ecrit, ep = (it.r1 - it.r0) * s, rc = it.rm * s, r = Math.max(5, Math.min(e ? 13 : 24, ep * 0.42, (it.a1 - it.a0) * rc * 0.46));
        const libre_ = (x, y) => !S.medailles.some((m) => Math.hypot(m.x - x, m.y - y) < m.r + r + 1) && !S.infos.some((q) => Math.hypot(q.x - ox - x, q.y - oy - y) < q.b + r)
          && (!e || Math.hypot(Math.max(0, Math.abs((x - e.x) * Math.cos(e.rot) + (y - e.y) * Math.sin(e.rot)) - e.w), Math.max(0, Math.abs((y - e.y) * Math.cos(e.rot) - (x - e.x) * Math.sin(e.rot)) - e.h)) > r);
        // au milieu de la case ; si son nom y est écrit, à un bout, quand il reste de la place
        const p = (e ? [it.a0 + (r + 4) / rc, it.a1 - (r + 4) / rc] : [it.mid]).map((a) => [Math.cos(a) * rc, Math.sin(a) * rc]).find(([x, y]) => libre_(x, y));
        if (!p) continue;
        const al = garde(it) ? 1 : FADE + 0.1, [x, y] = p, vrai = Math.max(0, Math.min(1, (r - 9) / 6));
        medaille(ctx, im, x, y, r, al, vrai);
        S.medailles.push({ x, y, r, it });
      }
      ctx.globalAlpha = 1;
    }
    // le fil : du centre jusqu'à la personne choisie ou survolée, en traits épais
    const fil = sel || (hover && hover.it);
    if (fil && fil.g) {
      const k = socle(fil.key);
      ctx.lineCap = 'round';
      for (const it of H.familles) {
        if (!k.startsWith(it.key) || it.key === k) continue;
        const lettre = k[it.key.length], i = lettre === 'p' ? 0 : lettre === 'm' ? 1 : -1;
        if (i < 0 || !it.parents[i]) continue;
        famille(ctx, { ...it, parents: i ? [null, it.parents[1]] : [it.parents[0], null] }, s, Math.max(2.2, Math.min(5, (it.parents[i].r0 - it.r1) * s * 0.4)));
      }
      ctx.lineCap = 'butt';
    }
    if (sel) {
      const pl = S.pulse;
      if (pl && pl.id === sel.id) {
        const k = (performance.now() - pl.t) / 1500;
        if (k >= 1) S.pulse = null;
        else {
          S.dirty = true;
          if (k > 0) { ctx.beginPath(); ctx.arc(Math.cos(sel.mid) * sel.rm * s, Math.sin(sel.mid) * sel.rm * s, 20 + 60 * k, 0, TAU); ctx.strokeStyle = `rgba(27,42,50,${0.4 * (1 - k)})`; ctx.lineWidth = 2; ctx.stroke(); }
        }
      }
    }
    if (hover && hover.it && hover.it !== sel && (hover.it.g || hover.it.kind)) contour(hover.it, fonce(hover.it.fill, 0.3), 1.4);
  };

  // ---- vue : échelle s (1 = la roue entière) et décalage x, y du centre de la roue par rapport au centre de l'écran ----
  const libre = () => ({ top: 0, bottom: 0, left: 0, right: 0, ...inset });
  const depart = () => {
    if (continu) return vueDe(0, 0, 1);
    const S = st.current, I = libre(), { x0, x1, y0, y1 } = H.B;
    // au milieu de la page à droite de la colonne ; décalé juste assez quand une fiche ou une barre prend de la place
    const mid = (size, a, b, m0, m1) => { const lo = a - m0 + 4, hi = size - b - m1 - 4; return (lo <= hi ? Math.min(hi, Math.max(lo, (a + size - m0 - m1) / 2)) : (lo + hi) / 2) - size / 2; };
    return { s: 1, x: mid(S.w, I.left, I.right, x0, x1), y: mid(S.h, I.top, I.bottom, y0, y1) };
  };
  const SMAX = useMemo(() => Math.min(160, Math.max(12, ...H.groupes.filter((g) => g.l.length > 3).map((g) => seuil(g))) * 1.9), [H]); // eslint-disable-line
  // zoom continu : le milieu de l'écran, en pixels de la roue, décide du zoom ; u : ce que la personne y ajoute avec deux doigts
  const auto = useMemo(() => (continu ? autoZoom([[0, 1.6], ...H.groupes.filter((g) => !g.frere).map((g) => [(g.r0 + g.r1) / 2, Math.min(SMAX, Math.max(1.6, seuil(g) * 1.7))])]) : null), [H, SMAX, continu]); // eslint-disable-line
  const vueDe = (fx, fy, u) => { const S = st.current, m = milieu(), r = Math.hypot(fx, fy), q = r > geo.R ? geo.R / r : 1, s = Math.max(1, auto(Math.min(r, geo.R)) * u); return { s, u, x: m.x - S.w / 2 - fx * q * s, y: m.y - S.h / 2 - fy * q * s }; };
  const foyer = (v) => { const S = st.current, m = milieu(); return [(m.x - S.w / 2 - v.x) / v.s, (m.y - S.h / 2 - v.y) / v.s]; };
  // la roue ne quitte jamais l'écran ; en dézoomant, on revient peu à peu à la vue de départ
  const borner = (v) => {
    if (continu) return vueDe(...foyer(v), v.u || st.current.u);
    const d = depart(), s = Math.max(1, Math.min(SMAX, v.s));
    // le point sous le pointeur ne bouge pas en zoomant ; en dézoomant, la roue revient d'elle-même à sa place
    const I = libre(), k = Math.min(1, s - 1), cx = lerp(d.x, (I.left - I.right) / 2, k), cy = lerp(d.y, (I.top - I.bottom) / 2, k);
    const r = Math.hypot(v.x - cx, v.y - cy), max = geo.R * (s < 2 ? 2 * (s - 1) : s), q = r > max ? max / r : 1;
    return { s, x: cx + (v.x - cx) * q, y: cy + (v.y - cy) * q };
  };
  const chez = (v) => (continu ? Math.hypot(...foyer(v)) < 1 && Math.abs(v.u - 1) < 0.02 : v.s < 1.001);
  const mettre = (v) => { const S = st.current; Object.assign(S, borner(v), { anim: null, dirty: true, bouge: performance.now() }); S.chezSoi = chez(S); };
  const aller = (v, ms = 700) => { const S = st.current, b = borner(v); S.anim = { de: { s: S.s, x: S.x, y: S.y }, a: b, t0: performance.now(), ms, ...(continu ? route(S, b) : {}) }; S.chezSoi = chez(b); S.elan = null; };
  // zoom continu : on va d'un endroit à l'autre à vitesse égale pour l'œil, en ligne droite dans la roue
  const route = (de, a) => {
    const [x0, y0] = foyer(de), [x1, y1] = foyer(a), N = 60, l = Math.hypot(x1 - x0, y1 - y0) / N, cumul = [0];
    for (let i = 1; i <= N; i++) cumul.push(cumul[i - 1] + l * auto(Math.hypot(lerp(x0, x1, (i - 0.5) / N), lerp(y0, y1, (i - 0.5) / N))) + 0.01);
    return { ms: Math.max(320, Math.min(1100, 260 + cumul[N] * 0.4)), en: (e) => { const but = e * cumul[N], i = Math.max(1, cumul.findIndex((x) => x >= but - 1e-9)), k = (i - 1 + (but - cumul[i - 1]) / (cumul[i] - cumul[i - 1])) / N; return vueDe(lerp(x0, x1, k), lerp(y0, y1, k), lerp(de.u, a.u, e)); } };
  };
  // zoomer d'un facteur f autour d'un point de l'écran, qui reste sous le pointeur. La limite (SMAX) est la même partout : jamais un
  // endroit où le zoom se bloque plus tôt qu'ailleurs (Roman, 25 décembre 2026)
  const vers = (px, py, f) => {
    if (continu) { const { s, x, y, u } = st.current; return { s, x, y, u: Math.max(0.4, Math.min(4, u * f)) }; }
    const S = st.current, s = Math.max(1, Math.min(SMAX, S.s * f)), k = s / S.s, ox = px - S.w / 2, oy = py - S.h / 2;
    return { s, x: ox - (ox - S.x) * k, y: oy - (oy - S.y) * k };
  };
  // amener une case au milieu de la place libre, assez près pour la lire
  const montrer = (it, { pres = 1, force = false } = {}) => {
    const S = st.current, I = libre();
    if (!it) return false;
    const s = Math.min(SMAX, Math.max(force ? 0 : S.s, it.gr ? seuil(it.gr) * pres : 1, 1));
    const px = (v) => [S.w / 2 + v.x + Math.cos(it.mid) * it.rm * v.s, S.h / 2 + v.y + Math.sin(it.mid) * it.rm * v.s];
    const [x, y] = px(S), dans = x > I.left + 40 && x < S.w - I.right - 40 && y > I.top + 30 && y < S.h - I.bottom - 30;
    if (!continu && !force && dans && taille(it, S.s) >= LISIBLE) return true; // on la lit déjà : on ne bouge pas
    aller({ s, x: (I.left - I.right) / 2 - Math.cos(it.mid) * it.rm * s, y: (I.top - I.bottom) / 2 - Math.sin(it.mid) * it.rm * s }, 900);
    return true;
  };
  // cadrer une personne et ses ancêtres : autant de générations que l'on peut en lire d'un coup, au moins ses parents
  const cadrer = (it) => {
    if (continu) { const r = it.r1 + (it.r1 - it.r0) * 0.4; return aller({ s: 1, u: 0.8, x: -Math.cos(it.mid) * r + milieu().x - st.current.w / 2, y: -Math.sin(it.mid) * r + milieu().y - st.current.h / 2 }); }
    const k = socle(it.key), tous = H.items.filter((x) => x.kind !== 1 && x.id && x.key.startsWith(k));
    if (k.length < 2 && !geo.root) return aller(depart());
    for (let n = Math.min(6, Math.max(...tous.map((x) => x.g)) - it.g); n > 1; n--) {
      const v = boite(tous.filter((x) => x.g <= it.g + n)), loin = tous.find((x) => x.g === it.g + n);
      if (loin && taille(loin, v.s) >= 7) return aller(v, 900);
    }
    const v = boite(tous.filter((x) => x.g <= it.g + 1));
    return aller(v, 900);
  };
  // vue qui fait tenir ces cases dans la place libre
  const boite = (l) => {
    const S = st.current, I = libre();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const q of l) for (const a of [q.a0, q.mid, q.a1]) for (const r of [q.r0, q.r1]) { const x = Math.cos(a) * r, y = Math.sin(a) * r; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const W = S.w - I.left - I.right - 40, Ht = S.h - I.top - I.bottom - 40, s = Math.max(1, Math.min(SMAX, W / (x1 - x0), Ht / (y1 - y0), 1.6 * Math.max(...l.map((q) => (q.gr ? seuil(q.gr) : 1)))));
    return { s, x: (I.left - I.right) / 2 - ((x0 + x1) / 2) * s, y: (I.top - I.bottom) / 2 - ((y0 + y1) / 2) * s };
  };

  const ins = inset ? [inset.top, inset.bottom, inset.left, inset.right].join() : '';
  useEffect(() => { if (st.current.chezSoi) aller(depart(), 380); st.current.dirty = true; }, [ins, geo]); // eslint-disable-line
  useEffect(() => { st.current.dirty = true; }, [H, selIt, hover]);
  const avant = useRef(continu);
  useEffect(() => { if (avant.current === continu) return; avant.current = continu; const S = st.current; S.anim = null; mettre(S.chezSoi ? depart() : { s: S.s, x: S.x, y: S.y, u: 1 }); }, [continu]); // eslint-disable-line

  // ce que l'on regarde : la case la plus proche du milieu de la place libre (pour « Vous êtes ici » et la petite carte)
  const regarder = () => {
    const S = st.current, I = libre(), px = (I.left + S.w - I.right) / 2 - S.w / 2 - S.x, py = (I.top + S.h - I.bottom) / 2 - S.h / 2 - S.y;
    let best = null, bd = Infinity;
    if (S.s > 1.25 && !(continu && S.chezSoi)) for (const it of H.items) {
      if (!it.id || !it.g || it.kind) continue;
      const d = Math.hypot(Math.cos(it.mid) * it.rm * S.s - px, Math.sin(it.mid) * it.rm * S.s - py);
      if (d < bd) { bd = d; best = it; }
    }
    return { s: continu ? (S.chezSoi ? 1 : 2) : S.s, it: best, lu: !!best && taille(best, S.s) >= 6, cadre: { x: -(S.w / 2 + S.x - I.left) / S.s / geo.R, y: -(S.h / 2 + S.y - I.top) / S.s / geo.R, w: (S.w - I.left - I.right) / S.s / geo.R, h: (S.h - I.top - I.bottom) / S.s / geo.R } };
  };

  const fn = useRef({});
  useEffect(() => {
    let raf;
    const loop = () => {
      const S = st.current, now = performance.now();
      if (S.anim) {
        const { de, a, t0, ms } = S.anim, k = Math.min(1, (now - t0) / ms), e = doux(k);
        // zoom régulier, et le point visé avance en ligne droite dans le dessin
        if (S.anim.en) Object.assign(S, S.anim.en(e)); else {
        const s = Math.exp(lerp(Math.log(de.s), Math.log(a.s), e)), q = Math.abs(a.s - de.s) < 1e-3 ? e : (1 / de.s - 1 / s) / (1 / de.s - 1 / a.s);
        S.s = s;
        S.x = lerp(de.x / de.s, a.x / a.s, q) * s;
        S.y = lerp(de.y / de.s, a.y / a.s, q) * s;
        }
        S.dirty = true;
        if (k >= 1) { Object.assign(S, a); S.anim = null; }
      }
      if (S.elan) { // le doigt est parti vite : la roue continue un peu et ralentit
        const dt = Math.min(40, now - S.elan.t), f = Math.exp(-dt / 260);
        fn.current.mettre({ s: S.s, x: S.x + S.elan.x * dt, y: S.y + S.elan.y * dt });
        S.elan = Math.hypot(S.elan.x, S.elan.y) * f < 0.03 ? null : { x: S.elan.x * f, y: S.elan.y * f, t: now };
      }
      if (S.bouge && now - S.bouge > 170) { S.bouge = 0; S.dirty = true; } // le mouvement est fini : les noms peuvent se replacer
      if (S.dirty) { S.dirty = false; fn.current.draw(); S.vu = false; } else S.image = 0;
      if (!S.vu && now - (S.dit || 0) > 60) { S.vu = true; S.dit = now; if (fn.current.onVue) fn.current.onVue(fn.current.regarder()); }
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
      S.dpr = finesse || Math.min(r.width < 760 ? 3 : 2, window.devicePixelRatio || 1); // finesse : points par pixel, pour l'impression ; 3 sur téléphone : les petites photos restent nettes
      c.width = Math.round(r.width * S.dpr); c.height = Math.round(r.height * S.dpr);
      c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
      fn.current.mettre(S.chezSoi ? fn.current.depart() : S.anim ? S.anim.a : S);
      S.pret = true;
      if (S.attente) { const f = S.attente; S.attente = null; f(); }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []); // eslint-disable-line

  // ---- gestes ----
  // le « i » sous le doigt ou sous la souris (un peu plus large que son dessin)
  const recitSous = (x, y, doigt) => {
    let best = null, bd = Infinity;
    for (const i of st.current.infos || []) { const d = Math.hypot(i.x - x, i.y - y); if (d < i.b + (doigt ? 5 : 3) && d < bd) { bd = d; best = i.it; } }
    return best;
  };
  const toucher = (x, y) => {
    const S = st.current, dx = x - S.w / 2 - S.x, dy = y - S.h / 2 - S.y;
    const L = continu && verre(), b = L && L.inverse(x - L.m.x, y - L.m.y);
    if (L && !b) return null;
    const r = b ? Math.hypot(...b) : Math.hypot(dx, dy) / S.s;
    let a = b ? Math.atan2(b[1], b[0]) : Math.atan2(dy, dx);
    if (a < Math.PI / 2) a += TAU;
    // d'abord un visage : il dépasse de sa case
    const vx = L ? x - L.m.x : dx, vy = L ? y - L.m.y : dy, md = (S.medailles || []).find((m) => Math.hypot(m.x - vx, m.y - vy) < Math.max(m.r + 2, 9));
    if (md) return md.it;
    // une case très fine se touche à quelques pixels près
    const jeu = Math.min(3, 0.5 * S.s) / S.s / Math.max(1, r);
    let best = null, bd = Infinity;
    for (const it of H.items) if (it.id && r >= it.r0 && r < it.r1 && a >= it.a0 - jeu && a < it.a1 + jeu) { const d = Math.max(0, it.a0 - a, a - it.a1); if (d < bd) { bd = d; best = it; } }
    return best;
  };

  // demandé avant que la roue connaisse sa taille (lien ouvert sur une personne) : fait dès qu'elle la connaît
  const quandPret = (f) => { if (st.current.pret) f(); else st.current.attente = f; };
  useImperativeHandle(ref, () => ({
    zoom: (f) => aller(vers(st.current.w / 2 + (libre().left - libre().right) / 2, st.current.h / 2, f), 380),
    home: () => aller(depart()),
    has: (id) => H.items.some((x) => x.id === id),
    // montrer une personne : key = sa case exacte, quand elle en a plusieurs
    focus: (id, key) => {
      const k = key != null && H.parCle.get(key), it = (k && k.id === id && k) || H.items.find((x) => x.id === id && x.kind !== 2) || H.items.find((x) => x.id === id);
      if (!it) return false;
      quandPret(() => fn.current.montrer(it, { pres: 1.12 }));
      st.current.pulse = { id, t: performance.now() + 700 };
      return true;
    },
    // la place libre a changé (fiche élargie) : garder la personne choisie à l'écran, sauf si l'on voit toute la roue
    garder: (id, key) => { if (st.current.chezSoi) return; const it = (key != null && H.parCle.get(key)) || H.items.find((x) => x.id === id && x.kind !== 2); if (it) quandPret(() => fn.current.montrer(it, { pres: 1.12 })); },
    cadrer: (id, key) => { const it = (key != null && H.parCle.get(key)) || H.items.find((x) => x.id === id && !x.kind) || H.items.find((x) => x.id === id); if (it) quandPret(() => fn.current.cadrer(it)); return !!it; },
    // aller à un endroit de la petite carte : u, v = place en rayons de la roue
    aLEndroit: (u, v) => { const S = st.current, I = libre(), s = Math.max(S.s, 3); aller({ s, x: (I.left - I.right) / 2 - u * geo.R * s, y: (I.top - I.bottom) / 2 - v * geo.R * s }, 450); },
    // dessin fini, photos comprises, pour l'impression
    dessin: async () => {
      Object.assign(st.current, depart(), { anim: null });
      draw();
      for (let n = 0; n < 80 && [...imgs.current.values()].some((im) => !im.complete && !im.ko); n++) await new Promise((r) => setTimeout(r, 100));
      draw();
      return canvasRef.current;
    },
  }), [H, ins, SMAX]); // eslint-disable-line

  // case touchée : si on ne peut pas encore lire son nom, on s'en approche
  const approcher = (it) => { if (it && it.gr && (continu || taille(it, st.current.s) < LISIBLE)) montrer(it, { pres: 1.12 }); };
  // deux touchers : s'approcher de cet endroit ; zoom continu : l'amener au milieu
  const rejoindre = (x, y) => { const L = continu && verre(), b = L && L.inverse(x - L.m.x, y - L.m.y); aller(b ? { ...st.current, x: L.m.x - st.current.w / 2 - b[0] * st.current.s, y: L.m.y - st.current.h / 2 - b[1] * st.current.s } : vers(x, y, 2.2), 560); };
  fn.current = { montrer, cadrer, draw, recitSous, onRecit, toucher, vers, mettre, aller, depart, regarder, approcher, rejoindre, continu, onSelect, onVue };
  useEffect(() => {
    const c = canvasRef.current, F = () => fn.current, S = st.current;
    const doigts = new Map();
    let bouge = 0, dernier = null, pince = null, tap = null, vite = null;
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const ecart = () => { const [a, b] = [...doigts.values()]; return { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    const down = (e) => {
      c.setPointerCapture(e.pointerId);
      if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); // referme le clavier
      doigts.set(e.pointerId, pos(e));
      if (doigts.size === 1) bouge = 0;
      dernier = pos(e);
      S.anim = S.elan = vite = null;
      if (doigts.size === 2) { pince = ecart(); bouge = 99; }
    };
    const move = (e) => {
      const p = pos(e);
      if (!doigts.size) {
        const info = F().recitSous(p[0], p[1]), it = info || F().toucher(p[0], p[1]);
        setHover((h) => (it ? (h && h.it === it && h.info === !!info && Math.hypot(h.x - p[0], h.y - p[1]) < 3 ? h : { it, info: !!info, x: p[0], y: p[1] }) : h ? null : h));
        c.style.cursor = it ? 'pointer' : 'grab';
        return;
      }
      doigts.set(e.pointerId, p);
      if (doigts.size === 2 && pince) {
        // deux doigts : zoomer et déplacer en même temps ; ce qui est sous les doigts y reste
        const n = ecart(), v = F().vers(pince.x, pince.y, n.d / pince.d);
        F().mettre({ ...v, x: v.x + n.x - pince.x, y: v.y + n.y - pince.y });
        pince = n;
        return;
      }
      const dx = p[0] - dernier[0], dy = p[1] - dernier[1];
      bouge += Math.abs(dx) + Math.abs(dy);
      dernier = p;
      if (bouge < 7) return;
      F().mettre({ s: S.s, x: S.x + dx, y: S.y + dy });
      const quand = performance.now(), dt = Math.max(8, quand - (vite ? vite.t : quand - 16));
      vite = { t: quand, x: 0.6 * (dx / dt) + 0.4 * (vite ? vite.x : 0), y: 0.6 * (dy / dt) + 0.4 * (vite ? vite.y : 0) };
      setHover(null);
      c.style.cursor = 'grabbing';
    };
    const up = (e) => {
      const p = pos(e);
      doigts.delete(e.pointerId);
      if (doigts.size < 2) pince = null;
      if (doigts.size === 1) { dernier = [...doigts.values()][0]; vite = null; }
      if (F().continu && !doigts.size && vite && performance.now() - vite.t < 60 && Math.hypot(vite.x, vite.y) > 0.25) S.elan = { x: Math.max(-2.5, Math.min(2.5, vite.x)), y: Math.max(-2.5, Math.min(2.5, vite.y)), t: performance.now() };
      if (doigts.size || bouge > 8 || e.type === 'pointercancel') return;
      const now = performance.now();
      setHover(null);
      if (tap && now - tap.t < DBL && Math.hypot(p[0] - tap.x, p[1] - tap.y) < 20) {
        // deux touchers : se rapprocher de cet endroit
        clearTimeout(tap.plus);
        F().rejoindre(tap.x, tap.y);
        tap = null;
        return;
      }
      const info = F().recitSous(p[0], p[1], e.pointerType !== 'mouse');
      if (info) { tap = null; F().onRecit(info.id, info.key); return; }
      const it = F().toucher(p[0], p[1]);
      tap = { t: now, x: p[0], y: p[1] };
      F().onSelect(it ? it.id : null, it ? it.key : null);
      if (it) tap.plus = setTimeout(() => F().approcher(it), DBL + 10); // la fiche s'est ouverte : on connaît la place libre
    };
    const wheel = (e) => {
      e.preventDefault();
      const p = pos(e), d = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      F().mettre(F().vers(p[0], p[1], Math.exp(-Math.max(-160, Math.min(160, d)) * (e.ctrlKey ? 0.008 : 0.0018))));
      setHover(null);
    };
    const leave = () => setHover(null);
    // au clavier : + et − pour zoomer, les flèches pour se déplacer, 0 pour tout voir
    const touche = (e) => {
      const m = S.w / 2, n = S.h / 2, P1 = 90;
      const f = { '+': () => F().aller(F().vers(m, n, 1.7), 280), '=': () => F().aller(F().vers(m, n, 1.7), 280), '-': () => F().aller(F().vers(m, n, 1 / 1.7), 280), 0: () => F().aller(F().depart()),
        ArrowLeft: () => F().aller({ ...S, x: S.x + P1 }, 160), ArrowRight: () => F().aller({ ...S, x: S.x - P1 }, 160), ArrowUp: () => F().aller({ ...S, y: S.y + P1 }, 160), ArrowDown: () => F().aller({ ...S, y: S.y - P1 }, 160) }[e.key];
      if (!f || e.metaKey || e.ctrlKey) return;
      e.preventDefault();
      f();
    };
    c.addEventListener('keydown', touche);
    // sans cela, le téléphone envoie un second toucher à ce qui vient d'apparaître sous le doigt (la fiche, une photo du récit) ;
    // jamais retiré : un récit ouvert enlève la roue avant même que le doigt soit levé
    const fin = (e) => { if (e.cancelable) e.preventDefault(); };
    c.addEventListener('touchend', fin, { passive: false });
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
      c.removeEventListener('keydown', touche);
    };
  }, []);

  const hp = hover && hover.it && P[hover.it.id];
  const info = useMemo(() => {
    if (!hp) return null;
    const it = hover.it, e = it.role && it.enfant && P[it.enfant];
    return { lien: relation(model, it.id).text, de: e ? `${it.role === 'pere' ? 'Père' : 'Mère'} ${deQui(shortName(P, it.enfant))}` : '' };
  }, [hp, model]); // eslint-disable-line
  return (
    <div ref={wrapRef} className="wheel-wrap">
      <canvas ref={canvasRef} className="wheel" tabIndex={onRecit ? 0 : -1} role="img" aria-label={geo.root ? `Roue des ancêtres ${deQui(P[geo.root].n)}` : 'Roue des ancêtres de Carole van Hille et Olivier Certain'} />
      {hp && (
        <div className="tip" style={{ left: Math.min(hover.x + 16, st.current.w - 300), ...(hover.y > st.current.h - 170 ? { bottom: st.current.h - hover.y + 14 } : { top: hover.y + 16 }) }}>
          <strong>{shortName(P, hover.it.id)}</strong>
          {years(hp) && <span className="tip-y">{years(hp, true)}</span>}
          {info.de && <span className="tip-r">{info.de}</span>}
          {info.lien && <span className="tip-y">{info.lien}</span>}
          {onRecit && model.noticesBy[hover.it.id] && <span className={'tip-i' + (hover.info ? ' on' : '')}><i className="info-i">i</i><span>{hover.info ? 'Lire l\'anecdote' : 'Une anecdote'} {dequoi(P, hover.it.id, model.raw.notices[model.noticesBy[hover.it.id][0]])} : {model.raw.notices[model.noticesBy[hover.it.id][0]].t}</span></span>}
          {hover.it.kind === 2 && <span className="tip-a">Déjà dessiné ailleurs dans la roue, avec ses ancêtres.</span>}
        </div>
      )}
    </div>
  );
});

export default Roue;
