// Fabrique widget.js : le modèle, les dates exactes de l'arbre (public/data/people.json) et les faits (faits.json).
// À lancer depuis la racine du dépôt : node widget-du-jour/faire.mjs
// Écartés : naissances de personnes peut-être vivantes (nées après 1904 sans date de décès), mariages et décès après 1950.
import fs from 'fs';
import path from 'path';
import os from 'os';
import { pathToFileURL } from 'url';

const ici = path.dirname(new URL(import.meta.url).pathname), base = path.dirname(ici);
// les fichiers de lib/ sont écrits pour Next.js : on en fait une copie lisible par Node
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'widget-'));
for (const f of ['roue', 'names', 'texteRoue']) fs.writeFileSync(path.join(tmp, f + '.mjs'), fs.readFileSync(path.join(base, 'lib', f + '.js'), 'utf8').replace(/from '(?:@\/lib|\.)\/(\w+)'/g, "from './$1.mjs'"));
const { shortName } = await import(pathToFileURL(path.join(tmp, 'names.mjs')));
const { cleDe } = await import(pathToFileURL(path.join(tmp, 'roue.mjs')));
const lire = (f) => JSON.parse(fs.readFileSync(path.join(base, 'public/data', f), 'utf8'));
const P = lire('people.json'), recits = lire('notices.json');

const MOIS = ['janv', 'févr', 'mars', 'avr', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
const exacte = (s) => {
  const x = /^\s*(\d{1,2})(?:er)?\s+([a-zéûA-ZÉ]+)\.?\s+(\d{4})\s*(?:,\s*(.+))?/.exec(s || '');
  const m = x ? MOIS.findIndex((a) => x[2].toLowerCase().startsWith(a)) : -1;
  if (m < 0) return null;
  const lieu = (x[4] || '').replace(/\s*\(.*?\)/g, '').split(',')[0].replace(/\s+\d+er?$|\s+\d+e$/, '').trim();
  return { jour: String((m + 1) * 100 + +x[1]).padStart(4, '0'), an: +x[3], lieu: /^[A-ZÉÈÎ][^|]{2,26}$/.test(lieu) && !/^Les /.test(lieu) ? lieu : '' };
};
const dates = [];
for (const [id, p] of Object.entries(P)) {
  let cle = cleDe(P, id);
  const direct = !!cle;
  if (!cle) cle = (p.sib || []).map((x) => cleDe(P, x.id)).filter((k) => k && k.length >= 2 && k.length <= 5).sort((a, b) => a.length - b.length)[0];
  if (!cle || cle.length < 2) continue;
  const mettre = (quoi, x) => dates.push({ quoi, ...x, id, cle, direct, sx: p.sx === 'F' ? 'F' : 'M', nom: shortName(P, id) });
  const n = exacte(p.b), d = exacte(p.d);
  const long = shortName(P, id).length; // le petit format n'a que quatre lignes courtes
  if (long > (direct ? 33 : 28)) continue;
  if (n && (p.d || n.an < 1905)) mettre('N', n);
  if (d && d.an < 1950 && long <= 22) mettre('D', d);
  if (p.sx === 'M' && direct) for (const m of (p.sp || '').matchAll(/\((\d{1,2}(?:er)?\s+[a-zéû]+\.?\s+\d{4}[^)]*)\)/g)) { const x = exacte(m[1]); if (x && x.an < 1950) mettre('M', x); }
}
// le même jour : naissances et mariages d'abord, ancêtres directs d'abord, les plus proches d'abord
const rang = (x) => (x.quoi === 'D' ? 100 : 0) + (x.direct ? 0 : 50) + x.cle.length;
dates.sort((a, b) => a.jour.localeCompare(b.jour) || rang(a) - rang(b));
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const faits = JSON.parse(fs.readFileSync(path.join(ici, 'faits.json'), 'utf8')).map(([c, t, x, i]) => [c, t, x, slug(recits[i].t)]);
const propre = (l) => l.join('\n').replace(/[`\\]/g, "'").replace(/\$\{/g, '{');
const js = fs.readFileSync(path.join(ici, 'modele.js'), 'utf8')
  .replace('@DATES@', () => propre(dates.map((x) => [x.jour + x.quoi + x.an + x.sx + (x.direct ? 1 : 0), x.nom, x.lieu, x.cle, x.id].join('|'))))
  .replace('@FAITS@', () => propre(faits.map((f) => f.join('|'))));
fs.writeFileSync(path.join(ici, 'widget.js'), js);
fs.rmSync(tmp, { recursive: true });
console.log(`widget.js : ${dates.length} dates sur ${new Set(dates.map((x) => x.jour)).size} jours, ${faits.length} faits, ${Math.round(js.length / 1024)} ko`);
