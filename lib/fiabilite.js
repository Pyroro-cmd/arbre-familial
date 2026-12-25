// Indice de fiabilité d'une fiche (Roman, 25 décembre 2026). Rien n'est écrit dans la base : il se calcule avec ce que la fiche contient
// (« Archives et faits », sources, « Incertain ») et monte donc tout seul quand un acte est ajouté. Règle : docs/TECHNIQUE.md, « Indice de fiabilité ».
// Il juge ce qui est affiché (naissance, parents, mariage, décès), jamais ce qui manque : une date inconnue n'est pas une date fausse.

export const NIVEAUX = {
  4: { mot: 'bien prouvée', cls: 'sur' },
  3: { mot: 'en partie prouvée', cls: 'probable' },
  2: { mot: 'à confirmer', cls: 'confirmer' },
  1: { mot: 'douteuse', cls: 'averifier' },
};

// La phrase qui explique le niveau, pour quelqu'un qui n'a jamais fait de généalogie.
export function explique({ niveau, faits }) {
  if (niveau === 4) return "Ses grandes dates et ses parents viennent surtout d'actes que nous avons lus.";
  if (niveau === 3) return "Une partie vient d'actes, de relevés ou de papiers de famille. Le reste n'a pas encore de preuve directe.";
  if (niveau === 1) return "Des dates ou des liens de cette fiche sont impossibles ensemble : l'un d'eux est sans doute faux.";
  if (niveau === 0) return "Une personne proche, connue de la famille : pas besoin d'acte.";
  return faits.some((f) => f[1] > 1) ? "Peu de choses viennent d'actes ou de relevés. Le reste est repris d'arbres publiés sur internet."
    : "Tout est repris d'arbres publiés sur internet : nous n'avons encore lu aucun acte.";
}

const an = (s) => { const m = /\b(1[0-9]{3}|20[0-2][0-9]|[89][0-9]{2})\b/.exec(s || ''); return m ? +m[1] : null; };
// sans accents ni majuscules : « \b » ne connaît pas « é », et les vieux iPhone ne lisent pas (?<!…)
const nu = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const environ = (s) => /^\s*(v\.|vers|av\.|ap\.|avant|après|entre|environ)|^\d{4}-\d{4}/i.test(s || '');

// Ce que vaut une source : 3 = l'acte ; 2 = un relevé, un index, la presse, un livre, un papier de famille ; 1 = un arbre en ligne.
export function valeurSource(texte = '', url = '') {
  const t = texte || '';
  if (/^Déduction|^État des recherches/i.test(t)) return 1;
  if (/^Son acte/i.test(t)) return 3;
  if (/relev[ée]|index|table (des|du|alphab|décennale)|^Acte de la famille|GGHSM|CHGW|Geniwal|INSEE/i.test(t) && !/^Geneanet/i.test(t)) return 2;
  if (/gw\.geneanet|geneastar|familysearch/i.test(url) || /^Geneanet|^man8rove|^Geni\b|^Ancestry|^MyHeritage|^Geneamania|^Généalogie Garrigue|^Familles du fichier|\barbre (de|d'|en ligne)/i.test(t)) return 1;
  if (/archives|état civil|registre|paroiss|acte n°|léonore|mémoire des hommes/i.test(t) && !/famili|album|commerciales|parlementaires/i.test(t)) return 3;
  return 2;
}

// un doute fort porte sur la fiche telle qu'elle est ; « le relevé de 1996 disait… ce qui est impossible » est un doute réglé
const DOUTE_FORT = /dates (incohérentes|impossibles)|c'est impossible|très douteu|se contredisent/i;
const DOUTE = /peut-être|à prouver|à vérifier|probable|douteu|\bdoute|sans doute/i;
const ARBRE_SEUL = /non vérifiée? sur (actes?|l'acte)|d'après un arbre en ligne|connue seulement par des arbres/i;

// { niveau, faits: [[nom, valeur, mots]], doute, famille }
export function fiabilite(p, P = {}) {
  const arc = p.arc || [], src = p.src || [], unc = p.unc || '';
  if (!p.d && !arc.length && ((p.gen || 0) <= 1 || an(p.b) >= 1925)) return { niveau: 0, famille: true, faits: [], doute: false };
  const nb = an(p.b), nd = an(p.d);
  const preuves = arc.filter((a) => a.k !== 'verifier' && (a.conf == null || a.conf >= 50))
    .map((a) => ({ t: nu(a.t), y: an(a.d), v: Math.min(valeurSource(a.s, a.u), a.conf != null && a.conf < 80 ? 2 : 3) }));
  const max = (l) => l.reduce((m, x) => Math.max(m, x.v), 0);
  const deSource = src.reduce((m, [t, u]) => Math.max(m, /présiden/i.test(t) ? 0 : valeurSource(t, u)), 0);
  // sans élément daté, la source citée vaut pour toute la fiche, jamais plus qu'un relevé ; sans source, les autres actes de la fiche
  const lus = max(preuves) >= 3;
  const reste = ARBRE_SEUL.test(unc) ? 1 : Math.max(1, Math.min(2, src.length ? deSource : max(preuves)));
  const enfants = (p.ch || []).map((c) => P[c.id] && an(P[c.id].b)).filter(Boolean);
  const finMariage = enfants.length ? Math.min(...enfants) + 1 : nb ? nb + 45 : null;
  const anSp = [...String(p.sp || '').matchAll(/\b1[0-9]{3}\b/g)].map((m) => +m[0]);
  const prenom = (n) => nu(n).split(/[^a-z]+/)[0];
  const desParents = (p.par || []).map((x) => prenom(x.n)).filter(Boolean);

  const naissance = preuves.filter((x) => nb && !environ(p.b) && x.y != null && Math.abs(x.y - nb) <= 1 && /naissance|bapteme|baptis|\bnait\b|\bnee?\b/.test(x.t));
  const deces = preuves.filter((x) => nd && x.y != null && Math.abs(x.y - nd) <= 1 && /\bmort|meurt|dece|enterr|inhum|sepulture|succession/.test(x.t));
  // son propre mariage : à l'année écrite sur la fiche, sinon avant son premier enfant et avec son prénom (pas celui d'un frère ou d'un enfant)
  const moi = nu(p.n).replace(/\(.*?\)/g, ' ').split(/[^a-z]+/).slice(0, -1).filter((x) => x.length > 2);
  const cEstMoi = (t) => /^marie(e|s)? /.test(t) || moi.some((x) => new RegExp('\\b' + x + '\\b').test(t.split(/temoin|en presence|presents? :|\bfreres?\b/)[0]));
  const mariage = preuves.filter((x) => x.y != null && /mariage|\bepouse|\bmarie(e|s|r|nt)?\b(?= [a-z]+ (avec|a )| a | avec )|se marie/.test(x.t) && (anSp.includes(x.y)
    || (cEstMoi(x.t) && finMariage != null && x.y <= finMariage && (!nb || x.y >= nb + 13))
    || (cEstMoi(x.t) && finMariage == null && !new RegExp('(fils|fille|enfant)[^.;]{0,90}\\b' + prenom(p.n)).test(x.t))));
  // un acte de naissance nomme les parents ; un mariage ou un décès, seulement si leur prénom est dans le texte
  const parents = [...naissance, ...[...mariage, ...deces].filter((x) => /\b(fils|fille|enfant|parents|pere|mere)\b/.test(x.t) && desParents.some((n) => new RegExp('\\b' + n + '\\b').test(x.t)))];

  const mots = (v, sorte) => (v >= 3 ? 'acte lu' : v < 2 ? 'arbre en ligne' : sorte === 'calcul' ? "calcul d'après des actes" : sorte === 'actes' ? "d'après d'autres actes" : 'relevé ou source citée');
  // un fait sans preuve à sa date : calculé à partir des actes (« vers », « avant »), nommé dans d'autres actes, ou pris dans les sources
  const sinon = (env, couple) => (lus && env ? [2, 'calcul'] : lus && (couple || !src.length) ? [2, 'actes'] : [reste, '']);
  const faits = [];
  const ajoute = (nom, l, repli, poids) => { const v = max(l), [w, sorte] = v ? [v, ''] : repli; faits.push([nom, w, mots(w, sorte), poids]); };
  if (p.b && (nb || p.b.length > 2)) ajoute('Naissance', naissance, sinon(environ(p.b)), 1);
  if ((p.par || []).length) {
    const seul = p.par.length === 1 && P[p.par[0].id], nom = seul ? (seul.sx === 'F' ? 'Sa mère' : 'Son père') : 'Parents';
    ajoute(nom, parents, sinon(false), 2);
    const x = faits[faits.length - 1]; // jusqu'aux grands-parents de Carole et d'Olivier, la famille les a connus
    if ((p.gen || 0) <= 2 && x[1] < 3) { x[1] = 3; x[2] = 'connus de la famille'; }
  }
  if (p.sp || (p.spl || []).length) ajoute('Mariage', mariage, sinon(false, true), 1);
  if (p.d) ajoute('Décès', deces, sinon(environ(p.d)), 1);

  const doute = DOUTE_FORT.test(unc);
  const reserve = !doute && DOUTE.test(unc.replace(ARBRE_SEUL, ''));
  const poids = faits.reduce((s, f) => s + f[3], 0);
  const score = poids ? faits.reduce((s, f) => s + f[1] * f[3], 0) / (3 * poids) : Math.max(max(preuves), reste) / 3;
  let niveau = score >= 0.85 ? 4 : score >= 0.55 ? 3 : 2;
  if (reserve) niveau = Math.min(niveau, 3);
  if (doute) niveau = 1;
  return { niveau, faits, doute: doute || reserve, famille: false };
}
