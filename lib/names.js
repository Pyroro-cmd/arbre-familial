// Noms courts : prénom + nom de famille, sans les prénoms du milieu (« Monique Marie Hélène Pennehouat » devient
// « Monique Pennehouat »). Règles de Roman (23 décembre 2026), pour distinguer les personnes :
// - un prénom double s'écrit en entier (« Marie Honorine », « Jean Baptiste », « Anne Marie ») ;
// - deux personnes qui auraient le même nom court prennent leur prénom suivant (« Joseph Désiré Certain » et son fils
//   « Joseph Henri Certain ») ou leur surnom (« Pierre l'Aîné »).
// Un surnom entre guillemets (« Guitte ») est gardé.

const PART = new Set(['van', 'de', 'des', 'du', 'le', 'la', 'von', 'ten', 'ter', 'der', 'den', 'di', 'da', 'del', 'vander', 'vanden', 'dit']);
const isPart = (w) => PART.has(w.toLowerCase()) || /^d['’]/i.test(w);
const isCaps = (w) => w.length > 1 && w === w.toUpperCase() && /[A-ZÀ-Ý]/.test(w);
const tok = (s) => (s || '').replace(/\s*\([^)]*\)\s*/g, ' ').trim().split(/\s+/).filter(Boolean);

// début du nom dans une suite de mots : à la première particule ou au premier mot en capitales,
// sinon le dernier mot seulement
function startOf(t, from = 0) {
  for (let j = Math.max(from, 0); j < t.length - 1; j++) if (isPart(t[j]) || isCaps(t[j])) return j;
  return t.length - 1;
}

const cache = new WeakMap();
export function surname(P, id) {
  const p = P && P[id];
  if (!p) return '';
  let m = cache.get(P);
  if (!m) cache.set(P, (m = new Map()));
  if (m.has(id)) return m.get(id);
  const t = tok(p.n);
  let s = '';
  if (t.length >= 2) {
    const fa = (p.par || []).map((x) => P[x.id]).find((q) => q && q.sx === 'M');
    let k = 0;
    if (fa) {
      const f = tok(fa.n);
      while (k < t.length - 1 && k < f.length - 1 && t[t.length - 1 - k] === f[f.length - 1 - k]) k++;
    }
    const j = k ? t.length - k + (startOf(t.slice(t.length - k))) : startOf(t, 1);
    s = t.slice(j).join(' ');
  }
  m.set(id, s);
  return s;
}

// Prénom d'usage, quand la famille et les archives n'emploient pas le premier prénom.
const USUEL = { 'Antoine Émile Rabourdin': 'Émile' };

// premier prénom (avec son surnom éventuel)
export function firstName(n) {
  if (USUEL[n]) return USUEL[n];
  const t = tok(n);
  if (!t.length) return '';
  let out = t[0].replace(/,$/, '');
  if (t[1] && t[1].startsWith('«')) {
    for (let i = 1; i < t.length; i++) {
      out += ' ' + t[i];
      if (t[i] !== '«' && /[»«]$/.test(t[i])) break; // « Guitte » en trois morceaux, ou «Jacques« en un seul
    }
  }
  return out;
}

// Prénoms qui vont avec le suivant : « Marie Rose », « Jean François ».
const DOUBLE = new Set(['Marie', 'Jean', 'Anne']);
const PRENOM = /^[A-ZÀ-Ý][a-zà-ÿœ'’-]{2,}/;

// Prénoms d'une personne, un par un, avant le nom de famille : { base, plus }. base : le prénom d'usage ; plus : ce que l'on
// peut ajouter pour la distinguer d'une autre, dans l'ordre (« (Henri) » compris ; « dit le Jeune », « l'Aîné » d'un bloc).
function prenoms(P, id) {
  const n = P[id].n, s = surname(P, id), f = firstName(n);
  const fin = s ? n.lastIndexOf(s) : n.length;
  const mots = n.slice(0, fin > 0 ? fin : n.length).replace(/[()]/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (USUEL[n]) return { base: f, plus: [] };
  const plus = [];
  for (let i = f.split(' ').length; i < mots.length; i++) {
    if (/^ou$/i.test(mots[i])) break; // « Nicaise ou Nicolas » : on garde le premier
    if (!PRENOM.test(mots[i]) || isPart(mots[i]) || /^l['’]/i.test(mots[i])) {
      const bloc = [];
      while (i < mots.length) { bloc.push(mots[i]); if (/^(dit|dite|le|la)$/i.test(mots[i]) || (bloc.length === 1 && isPart(mots[i]))) { i++; continue; } break; }
      plus.push(bloc.join(' '));
    } else plus.push(mots[i]);
  }
  let base = f;
  if (DOUBLE.has(f) && plus.length && PRENOM.test(plus[0]) && !plus[0].includes(' ')) base += ' ' + plus.shift();
  return { base, plus };
}

const noms = new WeakMap(); // pour chaque arbre : id → [prénom, nom court]
function tous(P) {
  if (noms.has(P)) return noms.get(P);
  const m = new Map(), pareils = new Map(), nom = (x) => (x.s ? x.f + ' ' + x.s : x.f);
  for (const id of Object.keys(P)) {
    const { base, plus } = prenoms(P, id), x = { proche: P[id].anc && P[id].gen <= 2, f: base, s: surname(P, id), plus, an: +((P[id].b || P[id].d || '').match(/\d{4}/) || [0])[0] };
    if (!x.s) { x.f = base; x.plus = []; }
    m.set(id, x);
  }
  // deux tours : le deuxième sert à ceux qui se ressemblent encore (« Jean Pierre Louis », « Jean Pierre Paul »)
  for (let t = 0; t < 2; t++) {
    pareils.clear();
    for (const x of m.values()) { const k = nom(x); if (!pareils.has(k)) pareils.set(k, []); pareils.get(k).push(x); }
    for (const l of pareils.values()) {
      if (l.length < 2 || new Set(l.map((x) => x.plus.join(' '))).size < 2) continue;
      // seulement ceux que l'on peut confondre (nés à moins d'un siècle d'écart) ; parents et grands-parents gardent leur nom connu
      const voisins = l.filter((x) => x.plus.length && !x.proche && l.some((y) => y !== x && (!x.an || !y.an || Math.abs(x.an - y.an) < 100)));
      for (const x of voisins) x.f += ' ' + x.plus.shift();
    }
  }
  const lie = (t) => t.replace(/« /g, '«\u00A0').replace(/ »/g, '\u00A0»'); // un surnom ne se coupe pas en fin de ligne
  const out = new Map([...m].map(([id, x]) => [id, [lie(x.f), lie(x.s ? nom(x) : P[id].n)]]));
  noms.set(P, out);
  return out;
}

// prénom qui distingue la personne (« Joseph Désiré »)
export function prenom(P, id) {
  const x = P && P[id] && tous(P).get(id);
  return x ? x[0] : '';
}
export function shortName(P, id) {
  const x = P && P[id] && tous(P).get(id);
  return x ? x[1] : '';
}

// Sur la roue et les branches : [prénom, NOM DE FAMILLE en capitales] (Roman, 25 décembre 2026)
export function nomEnCapitales(P, id) {
  const f = prenom(P, id), n = shortName(P, id);
  return [f, n.startsWith(f) ? n.slice(f.length).trim().toLocaleUpperCase('fr') : ''];
}

// Lignes d'une case de la roue : nom court, dates et fonction ; jamais l'époux ou l'épouse.
// Si l'étiquette d'origine ne donnait que les prénoms (frères et sœurs), on garde le seul prénom.
const SPOUSE = /^(ép\.|x\s|épouse|époux)/;
export function cleanLines(P, id, lines) {
  const p = P && P[id];
  if (!lines || !lines.length || !p) return lines;
  let i = 0;
  let name = '';
  while (i < lines.length && (i === 0 || lines[i][1])) name += (i ? ' ' : '') + lines[i++][0];
  const ref = name.startsWith('↺ ');
  if (ref) name = name.slice(2);
  const s = surname(P, id);
  const norm = (x) => x.toLowerCase().replace(/\s+/g, ' ').trim();
  const full = s && norm(name).endsWith(norm(s));
  const nm = full ? shortName(P, id) : firstName(name) || name;
  const rest = [];
  for (; i < lines.length; i++) {
    if (SPOUSE.test(lines[i][0])) break; // l'époux et tout ce qui le suit
    rest.push(lines[i]);
  }
  return [[(ref ? '↺ ' : '') + nm, 1], ...rest];
}

// Le métier dans une phrase : « Industriel, Filateur de coton » -> « industriel, filateur de coton ».
export const metierEcrit = (t) => (t || '').split(', ').map((x) => (/^\p{Lu}[\p{Ll}'’]/u.test(x) ? x[0].toLowerCase() + x.slice(1) : x)).join(', ').replace(/« /g, '«\u00A0').replace(/ »/g, '\u00A0»');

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
  if (d) return 'décédé' + (p.sx === 'F' ? 'e ' : ' ') + d;
  return '';
}
