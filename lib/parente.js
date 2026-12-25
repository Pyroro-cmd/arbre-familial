// De qui parle une anecdote ? Sur la fiche de Monique, « Du maréchal-ferrant au constructeur agricole » parle de son grand-père, pas d'elle
// (Roman, 25 décembre 2026). Chaque anecdote donne dans `sujet` les personnes dont elle parle vraiment ; les autres y sont seulement citées.
// `qui` = { personne : texte }, quand le personnage principal n'est pas dans l'arbre.
import { shortName } from './names';

const ids = (l) => (l || []).map((x) => x.id);
// ce que b est pour a : [rang, homme, femme, pluriel mixte, pluriel hommes, pluriel femmes] ; null si le lien n'est pas proche
export function lien(P, a, b) {
  if (!P[a] || !P[b]) return null;
  const par = (x) => ids(P[x] && P[x].par).filter((i) => P[i]), ch = (x) => ids(P[x] && P[x].ch).filter((i) => P[i]), ep = (x) => ids(P[x] && P[x].spl).filter((i) => P[i]);
  const freres = (x) => [...new Set([...ids(P[x] && P[x].sib), ...par(x).flatMap(ch)])].filter((i) => P[i] && i !== x), de = (l, f) => l.flatMap(f);
  const pa = par(a), en = ch(a), gp = de(pa, par), pe = de(en, ch);
  const L = [
    [ep(a), 'mari', 'femme'], [pa, 'père', 'mère', 'parents'], [en, 'fils', 'fille', 'enfants', 'fils', 'filles'], [freres(a), 'frère', 'sœur', 'frères et sœurs', 'frères', 'sœurs'],
    [gp, 'grand-père', 'grand-mère', 'grands-parents', 'grands-pères', 'grands-mères'], [pe, 'petit-fils', 'petite-fille', 'petits-enfants', 'petits-fils', 'petites-filles'],
    [de(ep(a), par), 'beau-père', 'belle-mère', 'beaux-parents'], [de(en, ep), 'gendre', 'belle-fille'], [de(pa, freres), 'oncle', 'tante', 'oncles et tantes', 'oncles', 'tantes'],
    [de(freres(a), ch), 'neveu', 'nièce', 'neveux et nièces', 'neveux', 'nièces'], [de(gp, par), 'arrière-grand-père', 'arrière-grand-mère', 'arrière-grands-parents'],
    [de(pe, ch), 'arrière-petit-fils', 'arrière-petite-fille', 'arrière-petits-enfants', 'arrière-petits-fils', 'arrière-petites-filles'], [de(de(pa, freres), ch), 'cousin', 'cousine', 'cousins', 'cousins', 'cousines'],
    [[...de(ep(a), freres), ...de(freres(a), ep)], 'beau-frère', 'belle-sœur'],
  ];
  const i = L.findIndex(([l]) => l.includes(b));
  return i < 0 ? null : [i, ...L[i].slice(1)];
}

// « sur elle », « sur son grand-père, Guillaume Pennehouat », ou « où elle est citée ». court : sans le nom, pour un petit bouton.
export function dequoi(P, id, notice, court = false) {
  const F = P[id].sx === 'F', cite = F ? 'où elle est citée' : 'où il est cité', S = (notice.sujet || []).filter((x) => P[x]);
  if (notice.qui && notice.qui[id]) return 'sur ' + (court ? notice.qui[id].split(', ')[0] : notice.qui[id]);
  if (S.includes(id)) return F ? 'sur elle' : 'sur lui';
  const l = S.map((x) => ({ x, l: lien(P, id, x), f: P[x].sx === 'F' })).filter((x) => x.l).sort((a, b) => a.l[0] - b.l[0]);
  if (!l.length) return S.length === 1 ? 'sur ' + shortName(P, S[0]) : cite;
  const g = l.filter((x) => x.l[0] === l[0].l[0]), mixte = g.some((x) => x.f) && g.some((x) => !x.f), pluriel = mixte ? g[0].l[3] : g[0].l[g[0].f ? 5 : 4];
  if (g.length > 1 && pluriel) return 'sur ses ' + pluriel;
  const mot = l[0].l[l[0].f ? 2 : 1];
  return `sur ${l[0].f && !/^[aeiouéè]/.test(mot) ? 'sa' : 'son'} ${mot}${court ? '' : ', ' + shortName(P, l[0].x)}`;
}
