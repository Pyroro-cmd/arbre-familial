// Métiers de la famille : classement des activités écrites dans les fiches (champ « job »,
// sinon début de la note quand il nomme clairement un métier).
// Chaque mot-clé donne un métier (libellé court) et un secteur. Le secteur principal d'une
// personne est celui du premier métier cité ; les charges (échevin, bailli, maire…) sont
// comptées à part, car elles s'ajoutaient au métier.

export const SECTEURS = [
  { k: 'terre', nom: 'Terre et élevage', d: 'laboureurs, censiers (fermiers d\'une « cense »), cultivateurs, vignerons' },
  { k: 'textile', nom: 'Textile', d: 'peigneurs de laine, fileuses, tisserands, puis filateurs et fabricants de Roubaix' },
  { k: 'commerce', nom: 'Commerce et auberges', d: 'marchands, négociants, aubergistes, cabaretiers' },
  { k: 'artisan', nom: 'Artisans et meuniers', d: 'meuniers, brasseurs, boulangers, maçons, charpentiers…' },
  { k: 'transport', nom: 'Transports et postes', d: 'voituriers, mariniers, maîtres de poste, facteurs' },
  { k: 'sante', nom: 'Santé', d: 'chirurgiens, médecins, pharmaciens' },
  { k: 'droit', nom: 'Droit et justice', d: 'notaires, procureurs, greffiers, juges' },
  { k: 'armee', nom: 'Armée et marine', d: 'officiers, soldats, gendarmes, marins' },
  { k: 'admin', nom: 'Administration et finances', d: 'receveurs, employés, caisses d\'épargne, banque' },
  { k: 'arts', nom: 'Arts, sciences et techniques', d: 'peintres, graveurs, ingénieurs, instituteurs' },
  { k: 'eglise', nom: 'Église', d: 'prêtres et religieuses' },
];
// Groupes qui ne sont pas un travail : on les montre à part.
export const AUTRES = [
  { k: 'biens', nom: 'Vivait de ses biens', d: 'rentiers, propriétaires, bourgeois, seigneurs' },
  { k: 'foyer', nom: 'Au foyer (déclaré)', d: '« ménagère », « sans profession »' },
];
export const NOM = Object.fromEntries([...SECTEURS, ...AUTRES].map((s) => [s.k, s.nom]));

// [motif, secteur, métier]. Ordre sans importance : on retient la position dans le texte.
const MOTS = [
  [/\blaboureu/, 'terre', 'laboureur'],
  [/\bcensi[eè]re?\b|\bcense\b/, 'terre', 'censier'],
  [/\bcultivat/, 'terre', 'cultivateur'],
  [/\bagricult/, 'terre', 'agriculteur'],
  [/\bfermi[eè]re?\b/, 'terre', 'fermier'],
  [/\bm[ée]tayer/, 'terre', 'métayer'],
  [/\bvigneron/, 'terre', 'vigneron'],
  [/\bjournali[eè]re?\b/, 'terre', 'journalier'],
  [/\bmanouvri[eè]re?\b/, 'terre', 'manouvrier'],
  [/\bhorticult|\bjardinier/, 'terre', 'horticulteur'],
  [/\btenant de terre/, 'terre', 'tenant de terre'],
  [/\bb[uû]cheron/, 'terre', 'bûcheron'],
  [/\b[ée]leveur/, 'terre', 'éleveur'],
  [/\bpeigneu/, 'textile', 'peigneur de laine'],
  [/\bfileuse|\bfilati[eè]re?\b/, 'textile', 'fileuse'],
  [/\bfilateur|\bfilature/, 'textile', 'filateur'],
  [/\btisser|\btissier/, 'textile', 'tisserand'],
  [/\bhautelisse/, 'textile', 'hautelisseur'],
  [/\btricoteuse/, 'textile', 'tricoteuse'],
  [/\bcouturi[eè]re/, 'textile', 'couturière'],
  [/\btailleu(r|se) d'habits/, 'textile', 'tailleur d\'habits'],
  [/entreprise de textile/, 'textile', 'directeur'],
  [/\bfabricant|\bmanufacture/, 'textile', 'fabricant'],
  [/\bindustriel/, 'textile', 'industriel'],
  [/\bsa[yï]ette/, 'textile', 'peigneur de laine'],
  [/\bdrapier|marchand de draps/, 'commerce', 'drapier'],
  [/\bmarchand|\bmarchande/, 'commerce', 'marchand'],
  [/\bn[ée]gociant/, 'commerce', 'négociant'],
  [/\bcommer[çc]ant/, 'commerce', 'commerçant'],
  [/voyageur de commerce/, 'commerce', 'voyageur de commerce'],
  [/\b[ée]picier/, 'commerce', 'épicier'],
  [/\baubergiste/, 'commerce', 'aubergiste'],
  [/\bcabaretier/, 'commerce', 'cabaretier'],
  [/\bcafeti[eè]re?\b|\blimonadier|d[ée]bitant de boissons/, 'commerce', 'cafetier'],
  [/\brevendeuse/, 'commerce', 'revendeuse'],
  [/\bfruitier/, 'commerce', 'fruitier'],
  [/\bmeuni|\bmoulin\b/, 'artisan', 'meunier'],
  [/\bbrasseu/, 'artisan', 'brasseur'],
  [/\bboulanger/, 'artisan', 'boulanger'],
  [/\bboucher/, 'artisan', 'boucher'],
  [/\btonnelier/, 'artisan', 'tonnelier'],
  [/\bcharpentier/, 'artisan', 'charpentier'],
  [/\bmenuisier/, 'artisan', 'menuisier'],
  [/\bma[çc]on|\bma[çc]onnerie/, 'artisan', 'maçon'],
  [/\bcouvreur/, 'artisan', 'couvreur'],
  [/\bmar[ée]chal\b|mar[ée]chal-ferrant/, 'artisan', 'maréchal-ferrant'],
  [/\btanneur/, 'artisan', 'tanneur'],
  [/\bcordonnier/, 'artisan', 'cordonnier'],
  [/\bsabotier/, 'artisan', 'sabotier'],
  [/\bcharron/, 'artisan', 'charron'],
  [/\bforgeron/, 'artisan', 'forgeron'],
  [/\bperruquier/, 'artisan', 'perruquier'],
  [/\bconfiseur|\bchocolatier/, 'artisan', 'confiseur'],
  [/\bpotier/, 'artisan', 'potier d\'étain'],
  [/\bpo[êe]lier/, 'artisan', 'poêlier'],
  [/\bgraissier|\bfournier/, 'artisan', 'graissier'],
  [/\bscieur/, 'artisan', 'scieur de long'],
  [/\bramoneur/, 'artisan', 'ramoneur'],
  [/\bdistillateur/, 'artisan', 'distillateur'],
  [/\bentrepreneur/, 'artisan', 'entrepreneur en maçonnerie'],
  [/\bfossoyeur/, 'artisan', 'fossoyeur'],
  [/capitaine navigant|capitaine de navire|\bnavigant/, 'transport', 'capitaine de navire'],
  [/\bvoiturier/, 'transport', 'voiturier'],
  [/\bcharretier/, 'transport', 'charretier'],
  [/\bmarinier|par eau/, 'transport', 'marinier'],
  [/\bma[iî]tre(sse)? de poste/, 'transport', 'maître de poste'],
  [/\bfacteur/, 'transport', 'facteur'],
  [/\bposte maritime/, 'transport', 'employé de la poste'],
  [/\bm[ée]canicien/, 'transport', 'mécanicien'],
  [/\bchirurgien|\bchirurgie/, 'sante', 'chirurgien'],
  [/\bm[ée]decin|docteur en m[ée]decine/, 'sante', 'médecin'],
  [/\bpharmacien/, 'sante', 'pharmacien'],
  [/\bnotaire/, 'droit', 'notaire'],
  [/\bprocureur/, 'droit', 'procureur'],
  [/\bgreffier/, 'droit', 'greffier'],
  [/\bavocat/, 'droit', 'avocat'],
  [/\bjuge\b|juge de paix/, 'droit', 'juge'],
  [/\bjuriste/, 'droit', 'juriste'],
  [/\bofficier\b|\bcolonel|\bcapitaine\b|\bchef de bataillon|\bsous-inspecteur aux revues/, 'armee', 'officier'],
  [/\bsoldat|\bmilitaire\b|\bfusilier|\bmatelot|second ma[iî]tre/, 'armee', 'soldat ou marin'],
  [/\bgendarme/, 'armee', 'gendarme'],
  [/\bcuirassier/, 'armee', 'soldat ou marin'],
  [/\bpr[êe]tre|\bcur[ée]\b|\breligieu(x|se)|\bvicaire/, 'eglise', 'prêtre ou religieuse'],
  [/\breceveur/, 'admin', 'receveur'],
  [/\bcomecteur|collecteur/, 'admin', 'collecteur d\'impôts'],
  [/\bemploy[ée]/, 'admin', 'employé'],
  [/service social|secr[ée]taire g[ée]n[ée]ral/, 'admin', 'administration'],
  [/censeur de la banque|caisse d'[ée]pargne/, 'admin', 'banque et caisse d\'épargne'],
  [/\bpeintre|\bportraitiste|\bgraveur|\bminiaturiste/, 'arts', 'peintre ou graveur'],
  [/\bing[ée]nieur|polytechnicien/, 'arts', 'ingénieur'],
  [/\bphysicien/, 'arts', 'physicien'],
  [/\bprofesseur|\binstitut(eur|rice)/, 'arts', 'enseignant'],
  [/\brenti[eè]re?\b/, 'biens', 'rentier'],
  [/\bpropri[ée]taire/, 'biens', 'propriétaire'],
  [/\bbourgeois/, 'biens', 'bourgeois'],
  [/\bseigneur|\bdame d[eu]\b|\bdame de\b|\bsieur de\b|\bhomme de fief|chevalier banneret/, 'biens', 'seigneur'],
  [/\bm[ée]nag[eè]re/, 'foyer', 'ménagère'],
  [/\bsans profession/, 'foyer', 'sans profession'],
];

// Charges et fonctions exercées en plus du métier (souvent au village).
const CHARGES = [
  [/[ée]chevin/, 'échevin'],
  [/\bbailli|\bbailly/, 'bailli'],
  [/\blieutenant d[eu]|lieutenant du bailli|\blieutenant de\b/, 'lieutenant (de bailli ou de village)'],
  [/\bmaire\b|adjoint au maire|maire-adjoint/, 'maire ou adjoint'],
  [/\bconseiller (municipal|g[ée]n[ée]ral|communal|provincial)|conseiller g[ée]n[ée]ral/, 'conseiller'],
  [/\bbourgmestre|magistrat de/, 'bourgmestre ou magistrat'],
  [/\bd[ée]put[ée]|\bs[ée]nateur/, 'député'],
  [/\bsergent/, 'sergent (de justice)'],
  [/\bmarguillier/, 'marguillier (paroisse)'],
  [/\bproc(ureur)? fiscal/, 'procureur fiscal'],
  [/conn[ée]table|roi de l'[ée]pinette|h[ée]ros d'armes/, 'confrérie ou garde bourgeoise'],
];

function lower(s) { return (s || '').toLowerCase(); }

function matches(text) {
  const t = lower(text);
  const out = [];
  for (const [re, sect, label] of MOTS) {
    const m = t.match(re);
    if (m) out.push({ i: m.index, sect, label });
  }
  out.sort((a, b) => a.i - b.i);
  // un même métier une seule fois
  const seen = new Set();
  return out.filter((x) => (seen.has(x.label) ? false : seen.add(x.label)));
}

function charges(text) {
  const t = lower(text);
  return CHARGES.filter(([re]) => re.test(t)).map(([, l]) => l);
}

// Début de note qui nomme un métier : « Agriculteur ; inhumé à… », « Ingénieur polytechnicien. »
function jobFromNote(note) {
  const first = (note || '').split(/[;.]/)[0].trim();
  if (!first || first.length > 70) return '';
  if (/^(son |sa |ses |petit|fr[eè]re|s[oœ]ur|fils|fille|p[eè]re|m[eè]re|[ée]pou|mari|veu|grand|arri[eè]re|cousin|oncle|tante|n[ée]e?\b|mort|d[ée]c[ée]d|mari[ée]|baptis|inhum|parrain|t[ée]moin)/i.test(first)) return '';
  const m = matches(first).filter((x) => x.sect !== 'foyer' && x.sect !== 'biens');
  return m.length ? first : '';
}

export function firstYear(s) {
  const m = (s || '').match(/(\d{4})/);
  return m ? +m[1] : null;
}

// Année de référence : naissance, sinon décès moins 40 ans.
function refYear(p) {
  const b = firstYear(p.b);
  if (b) return b;
  const d = firstYear(p.d);
  return d ? d - 40 : null;
}

export const EPOQUES = [
  { k: 'xvi', nom: 'avant 1600', de: -Infinity, a: 1599 },
  { k: 'xvii', nom: 'XVIIe s.', de: 1600, a: 1699 },
  { k: 'xviii', nom: 'XVIIIe s.', de: 1700, a: 1799 },
  { k: 'xix', nom: 'XIXe s.', de: 1800, a: 1899 },
  { k: 'xx', nom: 'XXe s.', de: 1900, a: Infinity },
];
export function epoque(y) {
  if (y == null) return null;
  return EPOQUES.find((e) => y >= e.de && y <= e.a)?.k || null;
}

// Une ligne par personne qui a une activité connue.
export function buildMetiers(P, branchOf = {}) {
  const rows = [];
  for (const [id, p] of Object.entries(P)) {
    let src = 'fiche', text = (p.job || '').trim();
    if (!text) { text = jobFromNote(p.note); src = 'note'; }
    if (!text) continue;
    const m = matches(text);
    const ch = charges(text);
    if (!m.length && !ch.length) continue;
    const travail = m.filter((x) => x.sect !== 'biens' && x.sect !== 'foyer');
    const main = travail[0] || m[0] || null;
    const y = refYear(p);
    rows.push({
      id, n: p.n, sx: p.sx, text, src, y, ep: epoque(y),
      sect: main ? main.sect : null, label: main ? main.label : null,
      sects: [...new Set(travail.map((x) => x.sect))],
      labels: travail.map((x) => x.label),
      travaille: travail.length > 0,
      charges: ch,
      cote: p.anc || '', branche: branchOf[id] || '',
      direct: !!p.direct,
      pere: (p.par || []).find((x) => P[x.id] && P[x.id].sx === 'M')?.id || null,
    });
  }
  return rows;
}

// Transmission du père aux enfants : même secteur, même métier.
export function transmission(rows) {
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  const res = { paires: 0, memeSecteur: 0, memeMetier: 0, parEpoque: {} };
  for (const r of rows) {
    const f = r.pere && by[r.pere];
    if (!r.travaille || !f || !f.travaille) continue;
    res.paires++;
    const s = f.sects.includes(r.sect) || r.sects.includes(f.sect);
    const mm = f.labels.includes(r.label);
    if (s) res.memeSecteur++;
    if (mm) res.memeMetier++;
    const e = r.ep || '?';
    const pe = (res.parEpoque[e] = res.parEpoque[e] || { paires: 0, memeSecteur: 0 });
    pe.paires++;
    if (s) pe.memeSecteur++;
  }
  return res;
}
