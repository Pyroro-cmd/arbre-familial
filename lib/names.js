// Noms courts : premier prénom + nom de famille, sans les prénoms du milieu
// (« Monique Marie Hélène Pennehouat » devient « Monique Pennehouat »). Un surnom entre
// guillemets (« Guitte ») est gardé.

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
  let out = t[0];
  if (t[1] && t[1].startsWith('«')) {
    for (let i = 1; i < t.length; i++) {
      out += ' ' + t[i];
      if (t[i].endsWith('»')) break;
    }
  }
  return out;
}

export function shortName(P, id) {
  const p = P && P[id];
  if (!p) return '';
  const s = surname(P, id);
  const f = firstName(p.n);
  if (!s || f === p.n) return p.n;
  return f + ' ' + s;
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
