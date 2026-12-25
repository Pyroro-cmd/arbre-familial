// Classement des récits : date clé de chaque récit, sélection des plus marquants, et images.
// Les clés sont les titres, pour rester valables si l'ordre des récits change.

import { galerie, docUrl } from './photos';
import { shortName } from './names';
import { PERSONNALITES, imgPerso } from './personnalites';

// Année à laquelle placer un récit dans la chronologie, quand il n'a pas d'année sur la carte.
const KEY = {
  'Le plus ancien : un bourgeois de Lille, « roi de l\'Épinette »': 1350,
  'Les centenaires de Beaune': 1800,
  'Angélique, fermière et épistolière': 1790,
  'Épouser sa cousine pour garder la terre': 1790,
  'Pierre Philippe van Hille, l\'homme des offices': 1770,
  'Trente-huit ans bourgmestre de Poperinge': 1840,
  'Wibaux-Florin : un nom d\'usine né d\'un mariage': 1830,
  'Un notaire de Tourcoing et ses descendants': 1850,
  'Dix-huit enfants et deux mariages': 1750,
  'Les Rabourdin avant 1600 : prudence': 1525,
  'Deux mariages croisés : Rabourdin et Certain': 1920,
  'L\'homme qui sauva l\'évêque de Gibraltar': 1876,
  'Latombe Fils & Certain, rue Étienne-Marcel': 1900,
  'Cousins sans le savoir ? Certain et Jollivet': 1850,
  'Acheter un remplaçant': 1850,
  'La tête de sainte Honorine': 1890,
  '1911, 1918, 1934 : tuberculose et grippe': 1918,
  'Une dynastie de chirurgiens à Beaune': 1750,
  'Le phylloxéra en Côte-d\'Or': 1880,
  'L\'anatomie en couleurs': 1745,
  'Une dynastie d\'artistes': 1765,
  'Dagoty, porcelainier de l\'Impératrice': 1805,
  'Des Montmorency dans l\'arbre ?': 1525,
  'Deux frères guillotinés sous la Terreur': 1794,
  'Pierre Besnier, pilote de reconnaissance': 1916,
  'La génération du feu : vingt-deux hommes, cinq parcours connus': 1916,
  'Un colonel saint-cyrien': 1914,
  'Morts de 1915 et 1917 : des causes inconnues': 1916,
  'Palo, commandant du plus gros pétrolier du monde': 1978,
};

// Les histoires les plus frappantes, à lire en premier.
export const MARQUANTS = new Set([
  'Le plus ancien : un bourgeois de Lille, « roi de l\'Épinette »',
  'Smyrne, vers 1690',
  'L\'anatomie en couleurs',
  'Angélique, fermière et épistolière',
  'Le député paysan de Linselles',
  'Deux frères guillotinés sous la Terreur',
  'Dagoty, porcelainier de l\'Impératrice',
  'De Florence à Bordeaux : le miniaturiste',
  'Trente-huit ans bourgmestre de Poperinge',
  'L\'homme qui sauva l\'évêque de Gibraltar',
  'L\'asile, puis l\'exil vers Paris',
  'Émile Rabourdin, maire d\'Orléans',
  '« La Druidique », une liqueur de Dreux',
  'La tête de sainte Honorine',
  'Pierre Wibaux, le cousin cow-boy',
  'Dixmude, rasée en 1914',
  'Mort pour la France en Argonne',
  'Pierre Besnier, pilote de reconnaissance',
  '1944 : Le Havre détruit',
  'Un démocrate-chrétien à Versailles',
  'Un commando marine tué en Algérie',
  'Palo, commandant du plus gros pétrolier du monde',
  'Un ancêtre commun avec Charles de Gaulle ?',
]);

// Date clé : l'année de la carte, sinon la table ci-dessus, sinon le milieu de la période.
// Les récits qui couvrent plus de deux siècles sans date précise vont dans « Sur plusieurs siècles ».
export function keyYear(n) {
  if (n.m && n.m.y) return n.m.y;
  if (KEY[n.t]) return KEY[n.t];
  const a = n.a || 0, b = n.b || a;
  if (b - a > 200) return null;
  return Math.round((a + b) / 2);
}

export function century(y) {
  const c = Math.floor((y - 1) / 100) + 1;
  const R = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
  return `${R[c] || c}e siècle`;
}

// Images d'un récit, choisies toutes seules : les portraits de ses personnages (trois au plus), sinon un de leurs
// documents, sinon la vue du lieu dont parle le texte (titre d'abord, puis le lieu le plus cité).
// Seulement ceux dont l'anecdote parle vraiment (`sujet`, lib/parente.js) : pas la photo de Gérard sur la mort de son frère (Roman, 25 décembre 2026).
// [{ id, im, legende }] (id : la fiche à ouvrir, absent pour un lieu), vide si rien ne convient.
export function imagesDuRecit(n, P, vues) {
  const ids = (n.ids || []).filter((id) => P[id]);
  const tout = [...new Set([...ids, ...(n.sujet || [])])].filter((id) => P[id]).flatMap((id) => galerie(P[id]).map((im) => ({ id, im })));
  const acteurs = n.sujet || n.qui ? (n.sujet || []).filter((id) => P[id]) : ids, siens = tout.filter((x) => acteurs.includes(x.id));
  const visages = acteurs.map((id) => tout.find((x) => x.id === id && (x.im.k === 'photo' || x.im.k === 'portrait') && x.im.conf >= 50)).filter(Boolean)
    .filter((x, i, l) => l.findIndex((y) => y.im.src === x.im.src) === i);
  // d'abord les personnalités dont parle le récit (lib/personnalites.js), qui n'ont pas de fiche
  const connues = PERSONNALITES.filter((p) => p.img && p.n && n.t.startsWith(p.n)).flatMap((p) => p.img.map((x) => ({
    im: { k: 'portrait', src: imgPerso(x.f), v: x.v, entiere: !x.v, s: x.c, u: x.u }, legende: p.nom, note: x.t })));
  // images données avec le récit lui-même (`img` : [{ f, t, c, u }], fichier du dossier public, légende, crédit, page d'origine)
  const propres = (n.img || []).map((x) => ({ im: { k: 'portrait', src: x.f, entiere: true, s: x.c, u: x.u }, legende: x.t }));
  if (propres.length) return [...visages.slice(0, 2).map((x) => ({ ...x, legende: shortName(P, x.id) })), ...propres].slice(0, 4);
  if (visages.length || connues.length) return [...connues, ...visages.slice(0, 3).map((x) => ({ ...x, legende: shortName(P, x.id) }))].slice(0, 4);
  const doc = siens.find((x) => (x.im.k === 'document' || x.im.k === 'signature') && x.im.conf >= 80);
  if (doc) return [{ ...doc, legende: doc.im.t }];
  const texte = n.x.join(' ');
  let best = null, top = 0;
  for (const [nom, im] of vues) {
    // le nom entier du lieu ; « Croix de guerre » n'est pas la ville de Croix
    const mots = (COURANT[nom] || nom).replace(/[.*+?^${}()[\]\\]/g, '\\$&');
    const re = new RegExp(`(^|[\\s'’(«])(${mots})(?![\\p{L}]| de guerre| du | de la )`, 'gu');
    const vecu = tout.some((x) => x.im.k === 'lieu' && (x.im.t || '').startsWith(nom));
    const cite = (texte.match(re) || []).length;
    const k = (n.t.match(re) || []).length * 100 + cite + (vecu && cite ? 1.5 : 0);
    if (k > top) { top = k; best = { im, legende: nom }; }
  }
  return top >= 3 ? [best] : []; // seulement cité en passant : pas d'image
}

// Façon dont les récits nomment ces lieux, quand elle n'est pas le nom entier.
const COURANT = { 'Le Havre': 'Le Havre|au Havre|du Havre', 'Conflans-Sainte-Honorine': 'Conflans' };

// Vues de villes et de villages déjà présentes dans les fiches : nom du lieu -> image.
export function vuesDesLieux(P) {
  const m = new Map();
  for (const id of Object.keys(P)) for (const im of P[id].imgs || []) {
    const nom = im.k === 'lieu' && (im.t || '').split(',')[0].trim();
    if (nom && nom.length > 2 && !m.has(nom)) m.set(nom, { k: 'lieu', src: docUrl(im.path), s: im.s, l: im.l, u: im.u });
  }
  return m;
}
