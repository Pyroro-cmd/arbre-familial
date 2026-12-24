// Personnalités connues liées à la famille (Roman, 24 décembre 2026). Pas sur la roue : une étoile sur les cartes
// (Branches, Portraits, Lignées), un bloc dans la fiche. Personnes vivantes acceptées si elles sont très connues (Roman, 24 décembre 2026).
// s : 'sur' (acte ou musée), 'probable' (recoupement), 'possible' (arbres en ligne, sans acte lu).
// l : [identifiant du proche, le lien vu depuis lui]. n : début du titre du récit. u : source.
export const TYPES = { famille: 'De la famille', mariage: 'Par un mariage', rencontre: 'Rencontrées ou peintes', ancetre: 'Un ancêtre commun, peut-être' };
const G = 'https://gw.geneanet.org/';

export const PERSONNALITES = [
  { nom: 'Pierre Wibaux', d: '1858-1913', qui: 'éleveur du Montana, le « roi du bétail » ; une ville américaine porte son nom', k: 'famille', s: 'probable', n: 'Pierre Wibaux, le cousin', u: 'https://en.wikipedia.org/wiki/Pierre_Wibaux',
    l: [['wibaux_j', 'Son cousin germain'], ['wibaux_b', 'Son neveu'], ['wibb_sib1', 'Son fils'], ['wibaux_dh', 'Son petit-fils']] },
  { nom: 'Pierre-Louis Dagoty', d: '1771-1840', qui: "porcelainier de l'impératrice Joséphine", k: 'famille', s: 'sur', n: 'Dagoty, porcelainier', u: 'https://www.napoleon.org/magazine/livres/dagoty-a-paris-la-manufacture-de-porcelaine-de-limperatrice/',
    l: [['pe_dagoty', 'Son cousin germain'], ['edouard', 'Son neveu'], ['edo_sib1', 'Son fils'], ['jacques_fabien', 'Son petit-fils']] },
  { nom: 'Kathy Kelly', d: 'née en 1963', qui: 'chanteuse de la Kelly Family', k: 'mariage', s: 'sur', u: 'https://www.news.de/promis/855865141/kathy-kelly-privat-nach-trennung-ex-mann-vincent-van-hille-3-platz-bei-pbb-kelly-family-star-sohn-sean-eltern-solistin/1/',
    l: [['vh_sib0', "L'ex-femme de son fils Vincent (mariés de 1990 à 2001)"], ['noel', "L'ex-femme de son petit-fils Vincent van Hille"], ['germaine', "L'ex-femme de son petit-fils Vincent van Hille"], ['bernadette', "L'ex-femme de son neveu Vincent van Hille (mariés de 1990 à 2001)"], ['carole', "L'ex-femme de son cousin Vincent van Hille (mariés de 1990 à 2001)"]] },
  { nom: 'Marguerite Ceribelli', d: '1872-1962', qui: 'sculptrice, exposée au Salon à Paris', k: 'mariage', s: 'sur', n: 'La tête de sainte Honorine',
    l: [['jollivet_desire61', 'Sa femme'], ['jollivet_e', 'Sa belle-sœur, mariée à son frère Désiré'], ['jollivet_d', 'Sa belle-fille'], ['gabriel_c', 'Sa tante par alliance']] },
  { nom: 'César Ceribelli', d: '1841-1918', qui: 'sculpteur romain installé à Paris', k: 'mariage', s: 'sur', n: 'La tête de sainte Honorine',
    l: [['jollivet_desire61', 'Son beau-père'], ['jollivet_e', 'Le beau-père de son frère Désiré']] },
  { nom: 'Eugène Motte', d: '1860-1932', qui: 'industriel, maire de Roubaix de 1902 à 1912, il a fait construire son hôtel de ville', k: 'mariage', s: 'probable', u: 'https://www.thierryprouvost.com/MOTTE-ET-PROUVOST.html',
    l: [['wibb_sib3', "Le fils d'un cousin germain de son mari"], ['wibj_sib3', 'De la famille de sa femme, Marie-Justine Motte']] },
  { nom: 'Madame Élisabeth', d: '1764-1794', qui: 'princesse, sœur du roi Louis XVI', k: 'mariage', s: 'probable', n: 'Deux frères guillotinés',
    l: [['rb_j08_sib4', "La femme de l'un de ses fils a été sa nourrice"]] },
  { nom: 'Marie-Antoinette', d: '1755-1793', qui: 'reine de France', k: 'rencontre', s: 'sur', n: "Une dynastie d'artistes", u: 'https://www.inha.fr/actualites/dhenri-iv-a-louis-xvi-trois-estampes-rarissimes-du-chevalier-dagoty-2/',
    l: [['edo_sib1', 'Il a peint son portrait en 1775'], ['jacques_fabien', 'Son fils Jean-Baptiste-André a peint son portrait']] },
  { nom: 'Louis XV', d: '1710-1774', qui: 'roi de France', k: 'rencontre', s: 'sur', u: 'https://www.inha.fr/actualites/dhenri-iv-a-louis-xvi-trois-estampes-rarissimes-du-chevalier-dagoty-2/',
    l: [['edo_sib1', "Il l'a peint d'après nature en 1772"]] },
  { nom: 'Voltaire', d: '1694-1778', qui: 'écrivain et philosophe', k: 'rencontre', s: 'sur', n: 'Jean-Jacques Rousseau est-il', u: 'https://gallica.bnf.fr/ark:/12148/btv1b10025387k',
    l: [['jacques_fabien', "Il a gravé son portrait en 1772, d'après un pastel de La Tour"]] },
  { nom: 'Theodore Roosevelt', d: '1858-1919', qui: 'éleveur dans le Dakota, puis président des États-Unis', k: 'rencontre', s: 'probable', n: 'Pierre Wibaux, le cousin', u: G + 'pierredumont?lang=fr&n=wibaux&p=pierre+achille+valery',
    l: [['wibb_sib1', 'Voisin et ami de son fils Pierre en Amérique'], ['wibaux_j', 'Voisin et ami de son cousin Pierre en Amérique']] },
  { nom: "L'évêque Trower", d: '', qui: 'évêque anglican de Gibraltar', k: 'rencontre', s: 'sur', n: "L'homme qui sauva",
    l: [['certain_js', "Il l'a sauvé de la noyade au Havre, le 3 août 1876"], ['dodet_a', "Son mari l'a sauvé de la noyade en 1876"]] },
  { nom: 'Jean Piat', d: '1924-2018', qui: 'comédien de la Comédie-Française', k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant']] },
  { nom: 'Maxence Van der Meersch', d: '1907-1951', qui: 'écrivain de Roubaix, prix Goncourt 1936', k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant']] },
  { nom: 'Julien Lepers', d: 'né en 1949', qui: 'animateur de « Questions pour un champion »', k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant']] },
  { nom: 'Gérard Mulliez', d: 'né en 1931', qui: "fondateur d'Auchan", k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Michel Desjoyeaux', d: 'né en 1965', qui: 'navigateur, deux fois vainqueur du Vendée Globe', k: 'ancetre', s: 'possible', u: G + 'mariegoeminne',
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Laurent Wauquiez', d: 'né en 1975', qui: 'homme politique', k: 'ancetre', s: 'possible', u: G + 'monestierfr/cousinstar',
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant'], ['fv_castel1602', 'Un descendant'], ['fv_courouble1598', 'Un descendant']] },
  { nom: 'Iris Mittenaere', d: 'née en 1993', qui: 'Miss France et Miss Univers 2016', k: 'ancetre', s: 'possible', u: 'https://www.geneanet.org/blog/post/2019/05/nathalie-loiseau-laurent-wauquiez-cousins',
    l: [['fv_delebecque1554', 'Une descendante'], ['fv_flameng1550', 'Une descendante']] },
  { nom: 'Nathalie Loiseau', d: 'née en 1964', qui: 'ancienne ministre, députée européenne', k: 'ancetre', s: 'possible', u: 'https://www.geneanet.org/blog/post/2019/05/nathalie-loiseau-laurent-wauquiez-cousins',
    l: [['fv_delebecque1535', 'Une descendante'], ['fv_fremault1530', 'Une descendante'], ['fv_delebecque1554', 'Une descendante'], ['fv_flameng1550', 'Une descendante']] },
  { nom: 'Michel Leclercq', d: 'né en 1939', qui: 'fondateur de Decathlon', k: 'ancetre', s: 'possible', u: 'https://en.geneastar.org/cousins/leclercqm',
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant']] },
  { nom: 'Jean Prouvost', d: '1885-1978', qui: 'patron de presse, il a lancé Paris Match', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'mariegoeminne',
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Achille Liénart', d: '1884-1973', qui: 'cardinal, évêque de Lille', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'mariegoeminne',
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Marcel Lefebvre', d: '1905-1991', qui: 'archevêque opposé aux réformes de Vatican II', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'trooster/cousinstar',
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant'], ['fv_castel1570_1', 'Un descendant'], ['fv_lezy1570', 'Un descendant']] },
  { nom: 'Joseph Lefebvre', d: '1892-1973', qui: 'cardinal, archevêque de Bourges', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'monestierfr/cousinstar',
    l: [['fv_castel1602', 'Un descendant'], ['fv_courouble1598', 'Un descendant']] },
  { nom: 'Charles de Gaulle', d: '1890-1970', qui: 'général et président de la République', k: 'ancetre', s: 'possible', n: 'Un ancêtre commun avec Charles', u: 'https://www.geneastar.org/celebrite/degaulle/charles-de-gaulle',
    doute: 'Doute : la femme de Michel Coisne ne porte pas le même nom dans les deux arbres.', l: [['fv_coisne1524', 'Peut-être un descendant']] },
  { nom: 'Théodore Wibaux', d: '1883-1931', qui: 'patron de La Blanche Porte, devenue Blancheporte, mort dans une avalanche avec deux de ses fils', k: 'famille', s: 'probable', n: "L'avalanche du Chenaillet", u: 'https://fr.wikipedia.org/wiki/Blancheporte',
    l: [['wibb_will', 'Son petit-fils'], ['wibaux_b', 'Le petit-fils de son frère Willebaud'], ['wibaux_j', "Le fils de son cousin germain Stéphane"], ['wibaux_dh', 'Son arrière-petit-fils']] },
  { nom: 'Le père Théodore Wibaux', d: '1849-1882', qui: 'volontaire du pape à Rome (« zouave pontifical »), puis jésuite ; sa vie a été racontée dans un livre', k: 'famille', s: 'probable', u: G + 'pierredumont?lang=fr&n=wibaux&oc=0&p=theodore+francois+marie+joseph',
    l: [['wibb_will', 'Son fils'], ['wibb_sib2', 'Son neveu et filleul'], ['wibaux_b', 'Son neveu'], ['wibaux_j', 'Son cousin germain'], ['wibaux_dh', 'Son petit-fils']] },
];

export const SURETE = { sur: '', probable: 'Lien probable, pas encore prouvé', possible: "D'après des arbres en ligne, sans acte lu" };

// identifiant d'une personne -> [{ p : la personnalité, lien }]
export const persoBy = {};
for (const p of PERSONNALITES) for (const [id, lien] of p.l) (persoBy[id] = persoBy[id] || []).push({ p, lien });
