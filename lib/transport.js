// Fiches allégées pour le trajet entre le serveur et le navigateur. Vercel refuse une réponse de plus de 4,5 Mo ; les fiches
// complètes en faisaient 3,8 le 24 décembre 2026, et l'arbre grandit. alleger() enlève les champs vides, ne garde que
// l'identifiant des proches (leur nom est déjà sur leur fiche) et n'écrit qu'une fois chaque source ; retablir() refait tout.
const LIENS = ['spl', 'par', 'ch', 'sib'];
const VIDE = { n: '', b: '', d: '', note: '', sp: '', unc: '', an: '', job: '', anc: '', photo: null, direct: false, imp: false };
const LISTES = [...LIENS, 'src', 'dec', 'arc', 'imgs'];

export function alleger(people) {
  const src = [], rang = new Map(), fiches = {};
  for (const [id, p] of Object.entries(people)) {
    const q = {};
    for (const [k, v] of Object.entries(p)) {
      if (Array.isArray(v) ? !v.length : k in VIDE && v === VIDE[k]) continue;
      if (LIENS.includes(k)) q[k] = v.map((x) => (people[x.id] && people[x.id].n === x.n && Object.keys(x).length === 2 ? x.id : x));
      else if (k === 'src') q[k] = v.map((s) => { const c = JSON.stringify(s); if (!rang.has(c)) { rang.set(c, src.length); src.push(s); } return rang.get(c); });
      else q[k] = v;
    }
    fiches[id] = q;
  }
  return { fiches, src };
}

export function retablir({ fiches, src }) {
  const people = {};
  for (const [id, q] of Object.entries(fiches)) {
    const p = { ...VIDE, ...q };
    for (const k of LISTES) p[k] = q[k] || [];
    for (const k of LIENS) p[k] = p[k].map((x) => (typeof x === 'string' ? { id: x, n: fiches[x].n || '' } : x));
    p.src = p.src.map((i) => src[i]);
    people[id] = p;
  }
  return people;
}
