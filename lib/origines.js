// Origines potentielles : pourcentages par région historique et histoire du peuplement.
// Partie sûre : les lieux de naissance des ancêtres (événements de l'arbre).
// Partie estimée : l'histoire de chaque région avant les archives (textes ci-dessous).
import { LIEUX } from './originesLieux';

// Le socle commun à toute l'Europe de l'Ouest (flèches en pointillé sur la carte).
export const SOCLE = [
  { de: [39.0, 32.8], vers: [46.6, 2.4], label: 'vers 6000 av. J.-C.',
    t: "Les premiers agriculteurs arrivent d'Anatolie (Turquie actuelle) et se mêlent aux chasseurs-cueilleurs déjà sur place." },
  { de: [47.5, 39.5], vers: [48.6, 5.5], label: 'vers 2500 av. J.-C.',
    t: "Des populations venues des steppes, au nord de la mer Noire, se répandent en Europe de l'Ouest. Une grande partie de l'ADN des Européens de l'Ouest vient de ces deux arrivées." },
];

// c : couleur ; centre : [lat, lon] ; fleches : arrivées estimées (de -> centre)
export const REGIONS = {
  flandre: {
    nom: 'Flandre', c: '#F3CB62', centre: [50.85, 3.05],
    fleches: [{ de: [51.85, 6.0], label: 'IVe-Ve s., Francs' }],
    couches: [
      ['Avant 57 av. J.-C.', 'Peuple belge des Ménapiens, entre la mer et l\'Escaut.'],
      ['IVe-Ve siècle', 'Les Francs, venus de la région du Rhin, s\'installent. Leur langue devient le flamand, au nord d\'une frontière des langues qui passe juste au nord de Lille.'],
      ['Moyen Âge', 'Comté de Flandre, riche de ses villes du drap (Bruges, Ypres).'],
      ['XIXe siècle', 'Beaucoup de Flamands de Belgique viennent travailler dans les usines de Roubaix, Tourcoing et Halluin.'],
    ],
  },
  artois: {
    nom: 'Artois et Hainaut', c: '#E9A56B', centre: [50.33, 3.2],
    fleches: [],
    couches: [
      ['Avant 57 av. J.-C.', 'Peuples belges des Atrébates (Arras) et des Nerviens (Hainaut).'],
      ['Ve siècle', 'Les Francs prennent le pouvoir, mais on continue d\'y parler une langue romane, le picard.'],
      ['Ensuite', 'Pays de villages et de mines, population longtemps stable.'],
    ],
  },
  normandie: {
    nom: 'Normandie', c: '#9FC0EC', centre: [49.55, 0.6],
    fleches: [{ de: [56.0, 9.5], label: 'IXe-Xe s., Vikings' }],
    couches: [
      ['Avant 56 av. J.-C.', 'Peuples gaulois, dont les Calètes dans le pays de Caux (autour du Havre).'],
      ['Ve siècle', 'Les Francs prennent le pouvoir ; des Saxons s\'installent aussi sur certaines côtes.'],
      ['911', 'Le roi de France cède la région à Rollon, chef viking. Des Danois et des Norvégiens s\'installent, surtout dans le pays de Caux et le Cotentin. Les noms en -tot (Vattetot, Criquetot) viennent de leur langue.'],
      ['Après 1517', 'Le Havre est fondé et attire les gens des villages voisins.'],
    ],
  },
  idf: {
    nom: 'Île-de-France', c: '#B9C3D6', centre: [48.9, 2.2],
    fleches: [{ de: [50.6, 3.39], label: 'fin Ve s., Francs de Clovis' }],
    couches: [
      ['Avant 52 av. J.-C.', 'Peuples gaulois des Parisii (Paris) et des Véliocasses (Vexin).'],
      ['Vers 508', 'Clovis, roi des Francs, fait de Paris sa capitale.'],
      ['Depuis', 'Cœur du royaume : Paris attire sans cesse des gens de toutes les provinces, donc un ancêtre né à Paris peut venir de loin.'],
    ],
  },
  beauce: {
    nom: 'Beauce et Orléanais', c: '#B8DA8C', centre: [48.45, 1.7],
    fleches: [],
    couches: [
      ['Avant 52 av. J.-C.', 'Peuple gaulois des Carnutes (Chartres, Orléans). Les druides de toute la Gaule s\'y réunissaient chaque année.'],
      ['Ve-VIe siècle', 'La région entre dans le royaume des Francs.'],
      ['Ensuite', 'Pays de grandes cultures de blé, avec des villages très stables : on se mariait entre voisins.'],
    ],
  },
  bretagne: {
    nom: 'Bretagne', c: '#C6B1EA', centre: [48.3, -3.0],
    fleches: [{ de: [50.5, -4.3], label: 'IVe-VIIe s., Bretons de l\'île' }],
    couches: [
      ['Avant 56 av. J.-C.', 'Peuples gaulois d\'Armorique (Osismes, Coriosolites…).'],
      ['56 av. J.-C.', 'Conquête romaine.'],
      ['IVe-VIIe siècle', 'Des Bretons de l\'île de Bretagne (pays de Galles, Cornouailles, Devon) traversent la Manche. Ils apportent la langue bretonne et donnent son nom à la région. Les noms en Plou-, Lan- (Lanrivain) ou Tré- datent de ce temps.'],
      ['Ensuite', 'Population très stable pendant plus de mille ans, puis départs vers les villes aux XIXe et XXe siècles.'],
    ],
  },
  bourgogne: {
    nom: 'Bourgogne', c: '#F2A6BE', centre: [47.1, 4.9],
    fleches: [{ de: [49.63, 8.36], label: 'Ve s., Burgondes' }],
    couches: [
      ['Avant 52 av. J.-C.', 'Peuple gaulois des Éduens (Bibracte, puis Autun).'],
      ['Ve siècle', 'Les Burgondes, peuple germanique venu des bords du Rhin, s\'installent et donnent leur nom à la Bourgogne.'],
      ['Moyen Âge', 'Duché de Bourgogne, vignes de la Côte (Beaune, Aloxe-Corton).'],
    ],
  },
  guyenne: {
    nom: 'Guyenne et Périgord', c: '#DCC29E', centre: [44.95, 0.2],
    fleches: [],
    couches: [
      ['Avant 56 av. J.-C.', 'Peuples gaulois des Pétrocores (Périgueux) et des Bituriges Vivisques (Bordeaux).'],
      ['Ve siècle', 'Royaume des Wisigoths, puis conquête par les Francs en 507.'],
      ['1154-1453', 'Région anglaise pendant trois siècles, jusqu\'à la fin de la guerre de Cent Ans.'],
    ],
  },
  dauphine: {
    nom: 'Briançonnais (Dauphiné)', c: '#8FD3C1', centre: [44.95, 6.55],
    fleches: [],
    couches: [
      ['Avant notre ère', 'Peuples celto-ligures des Alpes ; Briançon s\'appelait Brigantio.'],
      ['Ier siècle av. J.-C.', 'Royaume du roi Cottius, allié de Rome (les « Alpes cottiennes »).'],
      ['Ensuite', 'Vallées de montagne : les familles restent sur place pendant des siècles, et beaucoup d\'hommes partent l\'hiver travailler ailleurs.'],
    ],
  },
  levant: {
    nom: 'Smyrne (Levant)', c: '#7FD3DA', centre: [38.42, 27.14],
    fleches: [{ de: [43.3, 5.37], label: 'XVIIe-XVIIIe s., marchands' }],
    couches: [
      ['XVIIe-XVIIIe siècle', 'Smyrne (aujourd\'hui Izmir, en Turquie) est un grand port de l\'Empire ottoman, où vivent des familles de marchands européens, surtout français, souvent venus de Marseille.'],
      ['À vérifier', 'Une naissance à Smyrne indique donc plutôt une famille française installée là pour le commerce qu\'une origine turque.'],
    ],
  },
  autres: { nom: 'Autres lieux', c: '#D5DBE3', centre: null, fleches: [], couches: [] },
  inconnu: { nom: 'Lieu inconnu', c: '#EEF1F5', centre: null, fleches: [], couches: [] },
};
export const REGION_ORDER = ['flandre', 'artois', 'normandie', 'idf', 'beauce', 'bretagne', 'bourgogne', 'guyenne', 'dauphine', 'levant', 'autres', 'inconnu'];

function km(a, b) {
  const r = Math.PI / 180, x = (b[1] - a[1]) * r * Math.cos(((a[0] + b[0]) / 2) * r), y = (b[0] - a[0]) * r;
  return 6371 * Math.sqrt(x * x + y * y);
}

export function regionOfPlace(name, places) {
  if (!name) return null;
  if (LIEUX[name]) return LIEUX[name];
  const ll = places[name];
  if (!ll) return null;
  let best = 'autres', d = 120;
  for (const k of REGION_ORDER) {
    const c = REGIONS[k].centre;
    if (c && km(ll, c) < d) { d = km(ll, c); best = k; }
  }
  return best;
}

// Région de chaque personne : son lieu de naissance, sinon son plus ancien lieu connu.
function personRegions(geo) {
  const best = {};
  for (const e of geo.ev) {
    const reg = regionOfPlace(e.pl, geo.places);
    if (!reg) continue;
    const rank = e.t === 'naissance' || e.t === 'baptême' ? 0 : 1;
    for (const id of e.ids) {
      const b = best[id];
      if (!b || rank < b.rank || (rank === b.rank && e.y < b.y)) best[id] = { reg, rank, y: e.y };
    }
  }
  const out = {};
  for (const id in best) out[id] = best[id].reg;
  return out;
}

// Répartition des origines de quelqu'un : chaque parent compte pour moitié, jusqu'aux plus
// anciens ancêtres connus, qui comptent selon le lieu où ils sont nés. Quand un parent est
// inconnu, ou un ancêtre sans lieu, on suppose qu'il venait de la même région que son enfant
// (on se mariait le plus souvent entre voisins) : c'est la part « supposée ».
export function makeOrigins(model) {
  const { P } = model;
  const reg = personRegions(model.raw.geo);
  const memo = {};
  const parents = (id) => (P[id]?.par || []).map((x) => x.id).filter((x) => P[x]).slice(0, 2);
  const calc = (id, near, path) => {
    const key = id + '|' + near;
    if (memo[key]) return memo[key];
    const own = reg[id] || near;
    const guess = !reg[id];
    const res = { parts: {}, suppose: 0 };
    const add = (k, w, s) => { res.parts[k] = (res.parts[k] || 0) + w; if (s) res.suppose += w; };
    const ps = parents(id).filter((p) => !path.has(p));
    if (!ps.length) add(own, 1, guess && own !== 'inconnu');
    else {
      path.add(id);
      for (const p of ps) {
        const o = calc(p, own, path);
        for (const k in o.parts) add(k, o.parts[k] / 2, false);
        res.suppose += o.suppose / 2;
      }
      path.delete(id);
      if (ps.length === 1) add(own, 0.5, own !== 'inconnu');
    }
    memo[key] = res;
    return res;
  };
  return (ids) => {
    const res = { parts: {}, suppose: 0 };
    for (const id of ids) {
      const o = calc(id, 'inconnu', new Set());
      for (const k in o.parts) res.parts[k] = (res.parts[k] || 0) + o.parts[k] / ids.length;
      res.suppose += o.suppose / ids.length;
    }
    return res;
  };
}
