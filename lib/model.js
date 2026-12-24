// Index des données et calculs de parenté.
import { computeLineages } from './lineages';
import { MARQUANTS } from './recits';
import { buildWheel } from './wheelLayout';
import { construireRoue, suivre, cleDe, GP } from './roue';
import { prenom, shortName } from './names';

export const ROOTS = ['carole', 'olivier'];

export function norm(s) {
  return (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[-'’«»().,;:]/g, ' ')
    .toLowerCase()
    .replace(/œ/g, 'oe').replace(/æ/g, 'ae')
    .replace(/\s+/g, ' ')
    .trim();
}

// Date écrite en toutes lettres : « v. 1340 » → « vers 1340 », « 3 févr. 1800 » → « 3 février 1800 ».
const ABR = { 'v.': 'vers', 'av.': 'avant', 'ap.': 'après', 'janv.': 'janvier', 'févr.': 'février', 'avr.': 'avril', 'juil.': 'juillet', 'sept.': 'septembre', 'oct.': 'octobre', 'nov.': 'novembre', 'déc.': 'décembre', 'arr.': 'arrondissement' };
export function enClair(s) {
  return (s || '').replace(/(^|[\s(-])(v\.|av\.|ap\.|janv\.|févr\.|avr\.|juil\.|sept\.|oct\.|nov\.|déc\.|arr\.)(?=[\s)]|$)/g, (_, a, m) => a + ABR[m]);
}

// Dates d'une personne : courtes sur la roue (« v. 1340-1399 »), en toutes lettres ailleurs (clair).
export function years(p, clair = false) {
  if (!p) return '';
  const y = (s) => {
    const m = (s || '').match(/(v\.|ap\.|av\.)?\s?(\d{3,4})/);
    if (!m) return '';
    return (m[1] ? (clair ? ABR[m[1]] : m[1]) + ' ' : '') + m[2];
  };
  const b = y(p.b), d = y(p.d);
  if (b && d) return clair && /\s/.test(b + d) ? `${b} - ${d}` : `${b}-${d}`;
  if (b) return (p.sx === 'F' ? 'née ' : 'né ') + b;
  if (d) return 'mort' + (p.sx === 'F' ? 'e ' : ' ') + d;
  return '';
}

export function firstYear(s) {
  const m = (s || '').match(/(\d{4})/);
  return m ? +m[1] : null;
}

export function buildModel(raw) {
  const { people, wheels } = raw;
  const P = people;
  // branche de chaque personne (d'après la roue complète, case non renvoyée)
  const branchOf = {};
  for (const w of wheels.full.w) {
    const [id, , , , , kind, br] = w;
    if (kind !== 2 && !branchOf[id]) branchOf[id] = br;
  }
  branchOf.carole = 'c';
  branchOf.olivier = 'o';
  // personnes ajoutées depuis le calcul de wheels.json : la branche de leur chemin (ancêtres), sinon celle d'un proche
  for (const id of Object.keys(P)) {
    const k = !branchOf[id] && cleDe(P, id);
    if (k) branchOf[id] = GP[k.slice(0, 3)] || k[0];
  }
  for (let encore = true; encore;) {
    encore = false;
    for (const [id, p] of Object.entries(P)) {
      if (branchOf[id]) continue;
      const x = [...p.sib, ...p.ch, ...p.par, ...p.spl].find((y) => branchOf[y.id]);
      if (x) { branchOf[id] = branchOf[x.id]; encore = true; }
    }
  }
  // anecdotes et récits liés
  const noticesBy = {};
  (raw.notices || []).forEach((n, i) => (n.ids || []).forEach((id) => (noticesBy[id] = noticesBy[id] || []).push(i)));
  // le plus personnel d'abord : celui qui parle du moins de monde, puis l'un des plus marquants
  // (`sujet` : les personnes dont le récit raconte la vie elle-même ; pour elles, il passe devant tous les autres)
  const perso = (i, id) => raw.notices[i].ids.length - (MARQUANTS.has(raw.notices[i].t) ? 0.5 : 0) - ((raw.notices[i].sujet || []).includes(id) ? 100 : 0);
  for (const id in noticesBy) noticesBy[id].sort((a, b) => perso(a, id) - perso(b, id));
  // index de recherche
  const search = Object.entries(P).map(([id, p]) => ({ id, k: norm(p.n), x: norm([p.job, p.b, p.d].join(' ')) })); // les notes et les textes : lib/recherche.js
  const geoCache = {};
  // disposition de l'ancienne roue : ne sert plus qu'à calculer les lignées (lib/lineages.js)
  const lineage = computeLineages(P, buildWheel(P, wheels.full, { siblings: true }));
  // Roue à afficher : celle de Carole et Olivier (root nul) ou celle d'une personne (lib/roue.js), gardée une fois calculée.
  const roueDe = ({ root = null, avail = 340, rond = 0, fratries = false, bord = true, lireMax = 3 } = {}) => {
    const one = root && P[root] ? root : null;
    const k = ['roue', one, avail, rond, fratries, bord, lireMax].join('|');
    return geoCache[k] || (geoCache[k] = construireRoue(P, { root: one, avail, rond, fratries, bord, lireMax }));
  };
  return { roueDe, P, branchOf, noticesBy, search, raw, lineage };
}

// Les personnes dont le nom, un lieu ou le métier contient ces mots. D'abord ceux dont un nom commence ainsi, puis les lieux et
// métiers, puis les mots au milieu d'un nom (« maire » : les maires avant les Lemaire) ; à égalité, le plus proche de la famille.
export function searchPeople(model, q, max = 60) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return [];
  const out = [];
  for (const s of model.search) {
    if (!words.every((w) => s.k.includes(w) || s.x.includes(w))) continue;
    const k = ' ' + s.k, x = ' ' + s.x, p = model.P[s.id];
    const rang = words.every((w) => k.includes(' ' + w)) ? 0 : words.every((w) => k.includes(' ' + w) || x.includes(' ' + w)) ? 1 : 2;
    out.push([rang * 1000 + (p.anc ? 0 : 1) * 100 + (p.gen || 0), s.id]);
  }
  return out.sort((a, b) => a[0] - b[0]).slice(0, max).map((x) => x[1]);
}

// Chemin le plus court (parents / enfants) entre une personne et Carole ou Olivier.
export function pathToRoot(model, from, roots = ROOTS) {
  const P = model.P;
  if (!P[from]) return null;
  if (roots.includes(from)) return [from];
  const prev = { [from]: null };
  const q = [from];
  while (q.length) {
    const id = q.shift();
    const p = P[id];
    if (!p) continue;
    const next = [...p.ch.map((x) => x.id), ...p.par.map((x) => x.id)];
    for (const n of next) {
      if (n in prev || !P[n]) continue;
      prev[n] = id;
      if (roots.includes(n)) {
        const path = [n];
        let c = id;
        while (c) { path.push(c); c = prev[c]; }
        return path.reverse();
      }
      q.push(n);
    }
  }
  return null;
}

// Le fil : de Carole ou Olivier jusqu'à la personne, avec le lien de chacun au précédent
// (« sa mère », « son père », « son frère »…). [{ id, lien, role }], role : 'pere' ou 'mere'.
// cle : le chemin exact quand on le connaît (« cpm », voir lib/roue.js), sinon le plus court.
export function filDe(model, id, cle = null) {
  const P = model.P;
  const path = cle ? suivre(P, cle) : (pathToRoot(model, id) || []).slice().reverse();
  const out = [];
  const f = (x) => P[x].sx === 'F';
  const isPar = (a, b) => (P[a].par || []).some((x) => x.id === b);
  for (let i = 0; i < path.length; i++) {
    const cur = path[i], prev = path[i - 1], next = path[i + 1];
    if (!prev) { out.push({ id: cur, lien: '' }); continue; }
    if (isPar(prev, cur)) {
      // parent puis autre enfant de ce parent : un frère ou une sœur, on saute le parent
      if (next && !isPar(cur, next) && isPar(next, cur)) { out.push({ id: next, lien: f(next) ? 'sa sœur' : 'son frère' }); i++; continue; }
      out.push({ id: cur, lien: f(cur) ? 'sa mère' : 'son père', role: f(cur) ? 'mere' : 'pere' });
    } else out.push({ id: cur, lien: f(cur) ? 'sa fille' : 'son fils' });
  }
  return out.map((x) => ({ ...x, court: prenom(P, x.id), nom: shortName(P, x.id) }));
}

// Ancêtres connus au-dessus d'une personne : combien, et jusqu'à combien de générations.
export function auDessus(model, id) {
  const P = model.P;
  const seen = new Set();
  // générations : la lignée la plus longue (un même ancêtre peut revenir à plusieurs niveaux)
  let row = new Set([id]), gens = 0;
  while (row.size && gens < 60) {
    const next = new Set();
    for (const x of row) for (const y of (P[x] && P[x].par) || []) if (P[y.id]) { seen.add(y.id); next.add(y.id); }
    if (next.size) gens++;
    row = next;
  }
  return { n: seen.size, gens };
}

function ancestorWord(g, sx) {
  const f = sx === 'F';
  if (g === 1) return f ? 'mère' : 'père';
  if (g === 2) return f ? 'grand-mère' : 'grand-père';
  if (g === 3) return f ? 'arrière-grand-mère' : 'arrière-grand-père';
  if (g === 4) return f ? 'arrière-arrière-grand-mère' : 'arrière-arrière-grand-père';
  return 'ancêtre';
}
function uncleWord(g, sx) {
  const f = sx === 'F';
  if (g === 0) return f ? 'sœur' : 'frère';
  if (g === 1) return f ? 'tante' : 'oncle';
  if (g === 2) return f ? 'grand-tante' : 'grand-oncle';
  if (g === 3) return f ? 'arrière-grand-tante' : 'arrière-grand-oncle';
  return null;
}
const de = (n) => (/^[aeiouyéèêàâîôûAEIOUYÉ]/.test(n) ? "d'" : 'de ') + n;

// Phrase de parenté lisible, et nom de l'ancêtre de rattachement.
export function relation(model, id) {
  const P = model.P;
  const p = P[id];
  if (!p) return { text: '' };
  if (id === 'carole') return { text: 'Épouse d\'Olivier Certain' };
  if (id === 'olivier') return { text: 'Époux de Carole van Hille' };
  const path = pathToRoot(model, id);
  if (!path) {
    const sp = p.spl[0];
    if (sp) return { text: (p.sx === 'F' ? 'Épouse ' : 'Époux ') + de(sp.n), via: sp.id };
    return { text: '' };
  }
  const root = path[path.length - 1];
  const rn = root === 'carole' ? 'Carole' : 'Olivier';
  // u : montées vers les parents, d : descentes vers les enfants
  let u = 0, d = 0, i = 0;
  const isPar = (a, b) => P[a].par.some((x) => x.id === b);
  const isCh = (a, b) => P[a].ch.some((x) => x.id === b);
  while (i < path.length - 1 && isPar(path[i], path[i + 1])) { u++; i++; }
  while (i < path.length - 1 && isCh(path[i], path[i + 1])) { d++; i++; }
  const rest = i < path.length - 1;
  if (!rest && u === 0) return { text: `${capital(ancestorWord(d, p.sx))} ${de(rn)}${d > 4 ? `, ${d} générations avant ${root === 'carole' ? 'elle' : 'lui'}` : ''}`, gen: d, root, anc: true };
  if (!rest && u === 1 && d >= 1) {
    const g = d - 1;
    const a = path[2];
    const w = uncleWord(g, p.sx);
    if (g === 0) return { text: `${capital(w)} ${de(rn)}`, root };
    if (w) return { text: `${capital(w)} ${de(rn)}`, via: a, root };
    return { text: `${p.sx === 'F' ? 'Sœur' : 'Frère'} ${de(P[a].n)}, ${ancestorWord(g, P[a].sx)} ${de(rn)}`, via: a, root };
  }
  if (!rest && d === 0) {
    const w = u === 1 ? (p.sx === 'F' ? 'Fille' : 'Fils') : u === 2 ? (p.sx === 'F' ? 'Petite-fille' : 'Petit-fils') : 'Descendant';
    return { text: `${w} ${de(rn)}`, root };
  }
  const near = path[u];
  return { text: `Parent par ${P[near] ? P[near].n : ''}`, via: near, root };
}

export function capital(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }

// Régime et chef de l'État à une date (frise).
export function contextAt(frise, y) {
  if (!frise || !y) return null;
  const f = (arr) => (arr || []).find(([s, e]) => y + 0.5 >= s && y + 0.5 < (e || 9999));
  const h = f(frise.heads), r = f(frise.regimes), fl = f(frise.fl);
  return { head: h ? h[2] : null, regime: r ? r[2] : null, flandre: fl ? fl[2] : null };
}

// Qui gouverne, dit simplement : « sous Louis XV », « sous le président Doumergue », « sous le Directoire ».
const SOUS = {
  Convention: 'sous la Convention', Directoire: 'sous le Directoire', 'Consulat (Bonaparte)': 'sous le Consulat', 'Gouv. provisoire': 'sous le Gouvernement provisoire',
  'L.-N. Bonaparte': 'sous le président Louis-Napoléon Bonaparte', 'Défense nationale': 'sous le gouvernement de la Défense nationale', 'F. Faure': 'sous le président Félix Faure',
  Pétain: 'sous le régime de Vichy', 'de Gaulle (GPRF)': 'sous le gouvernement de Gaulle', Gouin: 'sous le gouvernement Gouin', Bidault: 'sous le gouvernement Bidault', Blum: 'sous le gouvernement Blum',
  'Ducs de Bourgogne': 'sous les ducs de Bourgogne', Habsbourg: 'sous les Habsbourg', "Succession d'Espagne": "en pleine guerre de Succession d'Espagne",
  'Révolution brabançonne, guerres': 'en pleine révolution brabançonne', 'Annexion française': 'annexée à la France', 'Royaume uni des Pays-Bas': 'dans le royaume uni des Pays-Bas',
};
const PRESIDENTS = new Set(['Thiers', 'Mac Mahon', 'Grévy', 'Carnot', 'Casimir-Perier', 'Loubet', 'Fallières', 'Poincaré', 'Deschanel', 'Millerand', 'Doumergue', 'Doumer', 'Lebrun', 'Auriol', 'Coty', 'de Gaulle', 'Pompidou', "Giscard d'Estaing", 'Mitterrand', 'Chirac', 'Sarkozy', 'Hollande', 'Macron']);
export function sous(h) { return h ? SOUS[h] || (PRESIDENTS.has(h) ? 'sous le président ' : 'sous ') + h : ''; }
// « France sous Louis XV, Flandre sous Charles VI » ; la Flandre seulement quand elle concerne la famille
export function epoque(ctx, flandre = true) {
  if (!ctx) return '';
  return [ctx.head && `France ${sous(ctx.head)}`, flandre && ctx.flandre && `Flandre ${sous(ctx.flandre)}`].filter(Boolean).join(', ');
}

// Sépare prénoms et nom de famille : « Antoine Émile Rabourdin » -> Antoine Émile / RABOURDIN.
const PARTICLES = new Set(['de', 'van', 'le', 'la', 'du', 'des', 'der', 'den', 'ten', 'ter', 'vander', "d'", 'di', 'da', 'von']);
const ROMAN = /^(I{1,3}|IV|V|VI{0,3})$/;
export function splitName(n) {
  let s = String(n || '').trim();
  const dit = s.search(/\s(dit|dite)\s/);
  if (dit > 0) s = s.slice(0, dit);
  const t = s.split(/\s+/).filter(Boolean);
  if (t.length < 2) return { given: s, first: s, sur: '' };
  let i = t.length - 1;
  if (ROMAN.test(t[i]) && i > 1) i -= 1;
  let start = i;
  while (start > 1 && PARTICLES.has(t[start - 1].toLowerCase())) start -= 1;
  const sur = t.slice(start).map((w) => (PARTICLES.has(w.toLowerCase()) ? w.toLowerCase() : w.toUpperCase())).join(' ');
  const givenT = t.slice(0, start);
  const given = givenT.join(' ');
  const first = givenT[0] && givenT[0].startsWith('«') ? given : (givenT[0] || '');
  return { given, first, sur };
}
