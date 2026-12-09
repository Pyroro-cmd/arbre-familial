// Index léger des personnes pour les pages photos : recherche par nom, et rapprochement
// d'un nom de fichier (« Emile Rabourdin 1831.jpg ») avec une fiche.
import { norm, years } from './model';

export function buildIndex(P) {
  return Object.entries(P).map(([id, p]) => ({
    id, n: p.n, y: years(p), k: norm(p.n), b: (String(p.b || '').match(/\d{4}/) || [''])[0], anc: !!p.anc, gen: p.gen || 0,
  }));
}

export function findPeople(index, q, max = 8) {
  const words = norm(q).split(' ').filter((w) => w && !/^\d+$/.test(w));
  const yearsIn = (q.match(/\b(1[0-9]{3}|20[0-2][0-9])\b/g) || []);
  if (!words.length) return [];
  const hits = index.filter((s) => words.every((w) => s.k.includes(w)));
  const score = (s) => (yearsIn.includes(s.b) ? -100 : 0) + (s.anc ? 0 : 10) + s.gen / 100 + (s.k.split(' ').length - words.length);
  return hits.sort((a, b) => score(a) - score(b)).slice(0, max);
}

// nom de fichier -> texte de recherche
export function fileQuery(name) {
  return name.replace(/\.[a-z0-9]+$/i, '').replace(/[_\-.]+/g, ' ').replace(/\b(img|dsc|photo|portrait|scan)\b/gi, ' ').trim();
}
