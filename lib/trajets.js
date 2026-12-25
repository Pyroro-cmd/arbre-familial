// Ce que dit la petite carte ouverte en touchant une flèche de « Trajets ».
// Une flèche est de deux sortes : « gen » (du lieu d'un parent au lieu de naissance de son enfant)
// ou « vie » (deux étapes d'une même vie). Le texte dit toujours qui était où.

const VOYELLE = /^[AEIOUYÀÂÉÈÊÎÔÛ]/i;
export const de = (l) => (/^Le /.test(l) ? 'du ' + l.slice(3) : /^Les /.test(l) ? 'des ' + l.slice(4) : VOYELLE.test(l) ? "d'" + l : 'de ' + l);
export const a = (l) => (/^Le /.test(l) ? 'au ' + l.slice(3) : /^Les /.test(l) ? 'aux ' + l.slice(4) : 'à ' + l);

// distance à vol d'oiseau, arrondie
export function distance([la1, lo1], [la2, lo2]) {
  const r = Math.PI / 180, h = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  const km = 12742 * Math.asin(Math.sqrt(h));
  return km < 10 ? Math.max(1, Math.round(km)) : km < 100 ? Math.round(km / 5) * 5 : Math.round(km / 10) * 10;
}

const annee = (b) => +((b || '').match(/\b1\d{3}\b|\b20\d{2}\b/) || [0])[0];
// « en 1799 », « vers 1799 », « avant 1799 » : on garde le doute de la fiche quand l'année en vient
const quand = (y, b) => {
  const t = annee(b) === y ? b : '';
  return (/(^|\s)(av\.|avant)/i.test(t) ? 'avant ' : /(^|\s)(ap\.|après)/i.test(t) ? 'après ' : /(^|\s)(v\.|vers|env)/i.test(t) ? 'vers ' : 'en ') + y;
};

// gens : [{ id, y, y0, k, par }] ; rend { titre, lignes: [[morceaux]] }, un morceau est un texte ou { id, n }
export function direTrajet(P, f, to, gens) {
  const lien = (id) => ({ id, n: P[id].n });
  const lignes = [], enfants = {}, fratries = {};
  const connus = gens.filter((g) => P[g.id]);
  for (const g of connus) {
    if (g.k === 'gen' && P[g.par]) { (enfants[g.id] ||= { y: g.y, par: [] }).par.push(g); continue; }
    const p = P[g.id], e = p.sx === 'F' ? 'e' : '';
    const ne = (p.b || '').includes(f) && annee(p.b) === g.y0;
    const mort = (p.d || '').includes(to) && annee(p.d) === g.y;
    lignes.push({ y: g.y, l: [lien(g.id), `${ne ? ` est né${e} ${a(f)} ${quand(g.y0, p.b)}` : ` était ${a(f)} en ${g.y0}`}. ${mort ? `${e ? 'Elle' : 'Il'} est décédé${e} ${a(to)} ${quand(g.y, p.d)}` : `On ${e ? 'la' : 'le'} retrouve ${a(to)} en ${g.y}`}.`] });
  }
  // un même couple (ou un même parent) n'est dit qu'une fois, avec tous ses enfants
  for (const [id, { y, par }] of Object.entries(enfants)) (fratries[par.map((g) => g.par).sort().join('|')] ||= { par, ch: [] }).ch.push({ id, y });
  for (const { par, ch } of Object.values(fratries)) {
    const l = [], s = par.length > 1 ? 's' : '';
    const ne = par.every((g) => (P[g.par].b || '').includes(f));
    const fem = par.every((g) => P[g.par].sx === 'F') ? 'e' : '';
    ch.sort((x, z) => x.y - z.y);
    par.forEach((g, i) => { if (i) l.push(' et '); l.push(lien(g.par)); });
    l.push(`${s ? ' sont' : ' est'} ${ne ? `né${fem}${s} ${a(f)}` : `passé${fem}${s} par ${f}`}. `);
    if (ch.length === 1) {
      const e = P[ch[0].id], F = e.sx === 'F';
      l.push(`${s ? 'Leur' : F ? 'Sa' : 'Son'} ${F ? 'fille' : 'fils'} `, lien(ch[0].id), ` est né${F ? 'e' : ''} ${a(to)} ${quand(ch[0].y, e.b)}.`);
    } else {
      l.push(`${s ? 'Leurs' : 'Ses'} enfants sont nés ${a(to)} : `);
      ch.forEach((c, i) => l.push(i ? ', ' : '', lien(c.id), ` (${c.y})`));
      l.push('.');
    }
    lignes.push({ y: ch[0].y, l });
  }
  lignes.sort((x, z) => x.y - z.y);
  const debut = lignes.length > 1 ? 'Plusieurs trajets' : connus.some((g) => g.k === 'gen') ? 'Une famille' : 'Une vie';
  return { titre: `${debut}, ${de(f)} ${a(to)}`, lignes: lignes.map((x) => x.l) };
}
