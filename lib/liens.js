// Ce qu'il y a au bout d'un lien d'« Archives et faits » (demande de Roman, 25 décembre 2026) : le site, la sorte de document,
// s'il faut un compte, et l'image à montrer. Images préparées par la fonction Supabase « apercus » (docs/TECHNIQUE.md, « Aperçu des liens »).
import { DOCS } from './photos';
import nord from './apercus-nord.json';

const NORD = new Set(nord);

// Nom de fichier d'un aperçu, calculé d'après l'adresse (cyrb53, en base 36). La même fonction est dans supabase/functions/apercus.
export function cleLien(s) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

// [site, son nom après « sur » ou « aux », la sorte de document, ce qu'il faut pour l'ouvrir]
const SITES = [
  ['agatha.arch.be', "aux Archives de l'État en Belgique", 'registre', 'compte gratuit'],
  ['www.archivesdepartementales76.net', 'aux Archives de la Seine-Maritime', 'registre'],
  ['archivesdepartementales.lenord.fr', 'aux Archives du Nord', 'registre'],
  ['archives.cotedor.fr', 'aux Archives de la Côte-d’Or', 'registre'],
  ['www.filae.com/search', 'sur Filae', 'liste', 'abonnement'],
  ['www.filae.com', 'sur Filae', 'registre', 'abonnement'],
  ['gw.geneanet.org', 'sur Geneanet', 'arbre'],
  ['geneanet.org/fonds', 'dans la bibliothèque de Geneanet', 'livre', 'abonnement'],
  ['geneanet.org', 'sur Geneanet', 'arbre'],
  ['geneastar.org', 'sur Geneastar', 'arbre'],
  ['ancestry.com', 'sur Ancestry', 'arbre', 'abonnement'],
  ['sallevirtuelle.cotesdarmor.fr', "aux Archives des Côtes-d'Armor", 'registre'],
  ['archives28.fr', "aux Archives d'Eure-et-Loir", 'registre'],
  ['archives.finistere.fr', 'aux Archives du Finistère', 'registre'],
  ['archives-loiret.fr', 'aux Archives du Loiret', 'registre'],
  ['archives.bordeaux-metropole.fr', 'aux Archives de Bordeaux', 'registre'],
  ['archives.paris.fr', 'aux Archives de Paris', 'registre'],
  ['archives.yonne.fr', "aux Archives de l'Yonne", 'registre'],
  ['archives.haute-saone.fr', 'aux Archives de la Haute-Saône', 'registre'],
  ['archives.haute-marne.fr', 'aux Archives de la Haute-Marne', 'registre'],
  ['archives.valdoise.fr', "aux Archives du Val-d'Oise", 'registre'],
  ['archives.yvelines.fr', 'aux Archives des Yvelines', 'registre'],
  ['archives.marne.fr', 'aux Archives de la Marne', 'registre'],
  ['archives.morbihan.fr', 'aux Archives du Morbihan', 'registre'],
  ['archives-nationales.culture.gouv.fr', 'aux Archives nationales', 'registre'],
  ['francearchives.gouv.fr/fr/basedenoms', 'dans les recensements de FranceArchives', 'liste'],
  ['archives.inpi.fr', "aux archives de l'INPI", 'registre'],
  ['memoiredeshommes', 'sur Mémoire des hommes', 'registre'],
  ['grandeguerre.icrc.org', 'aux archives de la Croix-Rouge', 'registre'],
  ['civils19141918.canalblog.com', 'sur le blog des civils du Valenciennois', 'liste'],
  ['cahiers-lituaniens.org', 'dans les Cahiers lituaniens', 'livre'],
  ['bn-r.fr/presse', 'à la médiathèque de Roubaix', 'journal'],
  ['bn-r.fr', 'à la médiathèque de Roubaix', 'livre'],
  ['nutrisco-patrimoine.lehavre.fr', 'aux bibliothèques du Havre', 'journal'],
  ['historischekranten.be', 'sur Historische Kranten', 'journal'],
  ['westhoekverbeeldt.be', 'sur Westhoek verbeeldt', 'tableau'],
  ['lillonum.univ-lille.fr', "à l'université de Lille", 'livre'],
  ['gallica.bnf.fr', 'sur Gallica', 'livre'],
  ['catalogue.bnf.fr', 'à la Bibliothèque nationale', 'livre'],
  ['books.openedition.org', 'sur OpenEdition', 'livre'],
  ['journals.openedition.org', 'sur OpenEdition', 'livre'],
  ['dbnl.org', 'à la bibliothèque DBNL', 'livre'],
  ['wikipedia.org', 'sur Wikipédia', 'page'],
  ['wikimedia.org', 'sur Wikimedia Commons', 'tableau'],
  ['gghsm.forumpro.fr', 'sur le forum des généalogistes du Havre', 'liste'],
  ['deces.matchid.io', 'dans le fichier des décès', 'liste'],
  ['metmuseum.org', 'au Metropolitan Museum', 'tableau'],
  ['artsandculture.google.com', 'sur Google Arts et Culture', 'tableau'],
  ['coronariauctions.com', 'sur le site de la vente', 'tableau'],
  ['drouot.com', 'sur le site de la vente', 'tableau'],
  ['proantic.com', 'sur le site de la vente', 'tableau'],
  ['tansey-miniatures.com', 'à la collection Tansey', 'tableau'],
  ['wellcomecollection.org', 'à la Wellcome Collection', 'tableau'],
];

// images : les clés des aperçus rangés chez nous (Set).
const OUVERTE = /archivesdepartementales76|finistere|bordeaux-metropole|archives\.paris\.fr/; // licence ouverte Etalab 2.0
export function lienDe(u, images) {
  let a;
  try { a = new URL(u); } catch (e) { return null; }
  if (!/^https?:$/.test(a.protocol)) return null;
  const x = SITES.find(([s]) => (a.hostname + a.pathname).includes(s));
  const lien = { ou: x ? x[1] : 'sur ' + a.hostname.replace(/^www\./, ''), sorte: x ? x[2] : 'page', acces: (x && x[3]) || '', licence: OUVERTE.test(a.hostname) ? 'licence ouverte Etalab 2.0' : '' };
  const cle = images && images.size ? cleLien(u) : '';
  // Wikipédia et Commons : toucher l'image ouvre leur page, qui nomme l'auteur ; pas de copie en grand chez nous
  if (cle && images.has(cle) && /\.(wikipedia|wikimedia)\.org$/.test(a.hostname)) return { ...lien, petite: `${DOCS}apercus/${cle}-p.jpg` };
  if (cle && images.has(cle)) return { ...lien, petite: `${DOCS}apercus/${cle}-p.jpg`, grande: `${DOCS}apercus/${cle}-g.jpg` };
  // Archives du Nord : leur site refuse les demandes automatiques et l'affichage depuis un autre site ; pages capturées une à une dans le
  // navigateur (conditions acceptées par Nils le 24 décembre 2026, source citée). Les autres gardent le dessin.
  if (a.hostname === 'archivesdepartementales.lenord.fr' && NORD.has(cleLien(u))) { const g = `/images/apercus/${cleLien(u)}.jpg`; return { ...lien, petite: g, grande: g }; }
  return lien;
}
