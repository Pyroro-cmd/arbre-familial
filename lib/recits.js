// Classement des récits : date clé de chaque récit et sélection des plus marquants.
// Les clés sont les titres, pour rester valables si l'ordre des récits change.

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
