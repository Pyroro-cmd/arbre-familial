// « Ce jour-là » : naissances et décès de l'arbre à une date donnée (seulement quand le jour exact est connu).
import { relation, enClair } from './model';

const MOIS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
export const MOIS_LONGS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// « 23 déc. 1903, Capinghem » → { j: 23, m: 11, an: 1903, lieu: 'Capinghem' } ; « v. 1340 » ou « 1903 » → null
export function dateExacte(s) {
  const x = /^\s*(\d{1,2})(?:er)?\s+([a-zéûA-ZÉ]+)\.?\s+(\d{4})\s*(?:,\s*(.+))?/.exec(s || '');
  if (!x) return null;
  const m = MOIS.findIndex((a) => x[2].toLowerCase().startsWith(a));
  return m < 0 || +x[1] < 1 || +x[1] > 31 ? null : { j: +x[1], m, an: +x[3], lieu: (x[4] || '').trim() };
}

// Toutes les dates exactes de l'arbre, rangées par jour. Gardé une fois calculé.
const memo = new WeakMap();
function parJour(model) {
  if (memo.has(model)) return memo.get(model);
  const jours = {};
  for (const [id, p] of Object.entries(model.P)) {
    for (const [k, quoi] of [['b', 'naissance'], ['d', 'décès']]) {
      const x = dateExacte(p[k]);
      if (x) (jours[x.m + '-' + x.j] = jours[x.m + '-' + x.j] || []).push({ id, quoi, ...x });
    }
  }
  memo.set(model, jours);
  return jours;
}

// Le jour demandé s'il s'y est passé quelque chose, sinon le prochain. { date, jourMeme, faits }
export function ceJour(model, date = new Date()) {
  const jours = parJour(model);
  for (let n = 0; n < 366; n++) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate() + n);
    const l = jours[d.getMonth() + '-' + d.getDate()];
    if (!l) continue;
    // les ancêtres d'abord, du plus proche au plus lointain, puis les autres
    const rang = (x) => { const r = relation(model, x.id); return r.anc ? r.gen : 100 - x.an / 100; };
    return { date: d, jourMeme: n === 0, faits: [...l].sort((a, b) => rang(a) - rang(b)) };
  }
  return null;
}

export const jourEcrit = (d) => `${d.getDate() === 1 ? '1er' : d.getDate()} ${MOIS_LONGS[d.getMonth()]}`;

// « est né en 1903, il y a 123 ans, à Capinghem »
export function phrase(P, x, date) {
  const e = P[x.id].sx === 'F' ? 'e' : '';
  const ans = date.getFullYear() - x.an;
  const lieu = enClair(x.lieu.replace(/\s*\(.*?\)/g, '').split(',')[0].trim());
  return `est ${x.quoi === 'naissance' ? 'né' : 'décédé'}${e} en ${x.an}${ans > 0 ? `, il y a ${ans} an${ans > 1 ? 's' : ''}` : ''}${lieu && /^[A-ZÉÈÎ]/.test(lieu) ? `, ${/^Le /.test(lieu) ? 'au ' + lieu.slice(3) : /^Les /.test(lieu) ? 'aux ' + lieu.slice(4) : 'à ' + lieu}` : ''}`;
}
