// Naissances et décès de la carte qui manquent dans la table « events » (les fiches ajoutées depuis décembre 2026 n'y sont pas) :
// on les tire des dates des fiches (« 21 juillet 1784, Saint-Ségal »), quand le lieu est déjà connu de la carte.
const ALIAS = { Athesans: 'Athesans-Étroitefontaine', Steenwerck: 'Steenwerk' };

export function completerEvenements(geo, P) {
  const deja = new Set();
  for (const e of geo.ev) for (const id of e.ids) deja.add(id + '|' + e.t);
  const plus = [];
  for (const [id, p] of Object.entries(P)) {
    for (const [s, t] of [[p.b, 'naissance'], [p.d, 'décès']]) {
      const i = (s || '').indexOf(','), an = i > 0 && /\d{4}/.exec(s.slice(0, i));
      if (!an || deja.has(id + '|' + t)) continue;
      const lieu = s.slice(i + 1).trim(), court = lieu.replace(/\s*\(.*/, '').split(',')[0].trim();
      const pl = [lieu, court, ALIAS[court]].find((x) => x && Object.hasOwn(geo.places, x));
      if (pl) plus.push({ y: +an[0], a: !/^\s*\d{1,2}(er)?\s/.test(s) && !/^\s*\d{4}\s*,/.test(s), t, pl, ids: [id], line: p.line, txt: '' });
    }
  }
  return plus.length ? { ...geo, ev: geo.ev.concat(plus) } : geo;
}
