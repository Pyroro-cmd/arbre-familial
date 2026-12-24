// Recherche dans tout le site : les personnes (nom, lieux, métier), les récits, et les textes des fiches
// (« Archives et faits », notes, « À savoir », distinctions). Un mot comme « incendie » ou « notaire » donne des réponses.
import { norm, searchPeople } from './model';

// Le même texte sans accents ni majuscules, et la place de chaque lettre dans l'original (pour surligner le mot trouvé).
function plan(s) {
  let k = '';
  const pos = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i].normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace('œ', 'oe').replace('æ', 'ae');
    for (const x of c) {
      const y = /[a-z0-9]/.test(x) ? x : ' ';
      if (y === ' ' && (!k || k.endsWith(' '))) continue;
      k += y;
      pos.push(i);
    }
  }
  return { k, pos };
}

// Le début du mot suffit, et le pluriel compte : « incendies » trouve « incendie ».
const racine = (w) => (w.length > 4 && /[sx]$/.test(w) ? w.slice(0, -1) : w);
const VIDES = new Set(['de', 'du', 'des', 'la', 'le', 'les', 'un', 'une', 'en', 'et', 'au', 'aux', 'a', 'd', 'l']);
const mots = (q) => {
  const l = norm(q).replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean);
  const pleins = l.filter((w) => !VIDES.has(w));
  return (pleins.length ? pleins : l).map(racine);
};
const cle = (s) => ' ' + norm(s).replace(/[^a-z0-9]+/g, ' ');

// Tous les textes, préparés une seule fois, à la première recherche.
const index = new WeakMap();
function textes(model) {
  if (index.has(model)) return index.get(model);
  const fiches = [];
  for (const [id, p] of Object.entries(model.P)) {
    const nom = cle(p.n);
    const poser = (t, pos) => { if (t) fiches.push({ id, pos, t, nom, k: cle(t) }); };
    (p.arc || []).forEach((a, i) => poser(a.t, i));
    poser(p.an, 'savoir');
    poser(p.note, 'note');
    (p.dec || []).forEach(([t]) => poser(t, 'distinctions'));
  }
  const recits = (model.raw.notices || []).map((n, i) => ({ i, t: n.t, titre: cle(n.t), x: n.x, k: cle(n.t + ' ' + n.x.join(' ')) }));
  const r = { fiches, recits };
  index.set(model, r);
  return r;
}

// Le passage qui contient les mots cherchés, en morceaux : [{ t, m }], m = mot trouvé.
function extrait(texte, w, autour = 60) {
  const { k, pos } = plan(texte);
  const trouves = [];
  for (const x of w) {
    const j = (' ' + k).indexOf(' ' + x);
    if (j < 0) continue;
    let f = j + x.length;
    while (f < k.length && k[f] !== ' ') f++; // jusqu'à la fin du mot
    trouves.push([pos[j], pos[f - 1] + 1]);
  }
  if (!trouves.length) return [{ t: texte.length > 2 * autour ? texte.slice(0, 2 * autour).replace(/\s+\S*$/, '') + '…' : texte }];
  trouves.sort((a, b) => a[0] - b[0]);
  let a = Math.max(0, trouves[0][0] - autour), b = Math.min(texte.length, trouves[0][1] + autour + 20);
  if (a) a = texte.indexOf(' ', a) + 1;
  if (b < texte.length) b = Math.max(texte.lastIndexOf(' ', b), trouves[0][1]);
  const out = [];
  let i = a;
  for (const [d, f] of trouves) {
    if (d < i || f > b) continue;
    if (d > i) out.push({ t: texte.slice(i, d) });
    out.push({ t: texte.slice(d, f), m: true });
    i = f;
  }
  if (i < b) out.push({ t: texte.slice(i, b) });
  if (a) out[0] = { ...out[0], t: '…' + out[0].t };
  if (b < texte.length) out.push({ t: '…' });
  return out;
}

// { personnes: [id], recits: [{ i, t, x }], faits: [{ id, pos, x, aussi }] } ; aussi = nombre d'autres fiches qui ont le même texte
export function chercher(model, q, max = 40) {
  const w = mots(q);
  if (norm(q).length < 2 || !w.length) return { personnes: [], recits: [], faits: [], nFaits: 0 };
  const personnes = searchPeople(model, q, 200);
  if (w.join('').length < 3) return { personnes, recits: [], faits: [], nFaits: 0 };
  const { fiches, recits } = textes(model);
  const a = (k, x) => k.includes(' ' + x);
  const R = recits.filter((r) => w.every((x) => a(r.k, x)))
    .sort((r, s) => (w.every((x) => a(s.titre, x)) ? 1 : 0) - (w.every((x) => a(r.titre, x)) ? 1 : 0))
    .map((r) => ({ i: r.i, t: r.t, x: extrait(r.x.find((t) => w.every((x) => a(cle(t), x))) || r.x.find((t) => w.some((x) => a(cle(t), x))) || r.x[0], w) }));
  // un acte est souvent copié sur plusieurs fiches (les époux, leurs parents) : une seule réponse, chez le plus proche de la famille
  const proche = (id) => { const p = model.P[id]; return (p.anc ? 0 : 100) + (p.gen || 0); };
  const vus = new Map();
  for (const f of fiches) {
    // les mots peuvent être partagés entre le nom et le texte (« Piat accident »), mais il en faut un dans le texte
    if (!w.every((x) => a(f.k, x) || a(f.nom, x)) || !w.some((x) => a(f.k, x) && !a(f.nom, x))) continue;
    const o = vus.get(f.t);
    if (!o) vus.set(f.t, { f, aussi: 0 });
    else { o.aussi++; if (proche(f.id) < proche(o.f.id)) o.f = f; }
  }
  const tous = [...vus.values()].sort((x, y) => proche(x.f.id) - proche(y.f.id));
  const faits = tous.slice(0, max).map(({ f, aussi }) => ({ id: f.id, pos: f.pos, x: extrait(f.t, w), aussi }));
  return { personnes, recits: R, faits, nFaits: tous.length };
}
