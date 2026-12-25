// Personnalités connues liées à la famille (Roman, 24 décembre 2026). Pas sur la roue : une étoile sur les cartes
// (Branches, Portraits, Lignées), un bloc dans la fiche. Personnes vivantes acceptées si elles sont très connues (Roman, 24 décembre 2026).
// s : 'sur' (acte ou musée), 'probable' (recoupement), 'possible' (arbres en ligne, sans acte lu).
// r : [le lien avec Carole ou Olivier, en une phrase ; la personne à ouvrir] ; sans r, un ancêtre commun (lienPerso).
// l : [identifiant du proche, le lien vu depuis lui], pour l'étoile et la fiche de ce proche. n : début du titre du récit. u : source.
// img : images libres rangées dans public/images/personnalites/ (f fichier, t légende, c crédit et licence, u page d'origine, v cadrage sur le
// visage ; sans v, image entière). Pas de photo trouvée sur internet : peinture, gravure, buste, armoiries, objet. Une photo se met à la main.
export const TYPES = { famille: 'De la famille', mariage: 'Par un mariage', rencontre: 'Rencontrées ou peintes', ancetre: 'Un ancêtre commun, peut-être' };
const G = 'https://gw.geneanet.org/';

export const PERSONNALITES = [
  { nom: 'Pierre Wibaux', r: ["Le cousin germain de Jeanne Wibaux, l'arrière-arrière-grand-mère de Carole.", 'wibaux_j'], d: '1858-1913', qui: 'éleveur du Montana, le « roi du bétail » ; une ville américaine porte son nom', k: 'famille', s: 'sur', n: 'Pierre Wibaux, le cousin', u: 'https://en.wikipedia.org/wiki/Pierre_Wibaux',
    img: [{ f: 'wibaux-marque.jpg', t: 'Sa page dans le registre des éleveurs du Montana, en 1894 : un W marqué sur chaque bête, et 500 dollars de récompense pour faire condamner ceux qui y touchent', c: 'Wikimedia Commons, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Pierre_Wibaux_brand.png', v: { x: 0.25, y: 0.27, r: 0.24 } },
      { f: 'wibaux-maison.jpg', t: 'Sa maison à Wibaux, la ville du Montana qui porte son nom', c: 'Photo Robstutz, Wikimedia Commons, CC BY-SA 4.0',
      u: 'https://commons.wikimedia.org/wiki/File:Pierre_Wibaux_House_(2016)_-_Wibaux_County,_Montana.png', v: { x: 0.42, y: 0.5, r: 0.215 } }],
    l: [['wibaux_j', 'Son cousin germain'], ['wibaux_b', 'Son neveu'], ['wibb_sib1', 'Son fils'], ['wibaux_dh', 'Son petit-fils']] },
  { nom: 'Pierre-Louis Dagoty', r: ["Le cousin germain de Pierre-Édouard Dagoty, peintre à Bordeaux et ancêtre de Carole.", 'pe_dagoty'], d: '1771-1840', qui: "porcelainier de l'impératrice Joséphine", k: 'famille', s: 'sur', n: 'Dagoty, porcelainier', u: 'https://www.napoleon.org/magazine/livres/dagoty-a-paris-la-manufacture-de-porcelaine-de-limperatrice/',
    img: [{ f: 'dagoty-pl.jpg', t: 'Son portrait en 1798, sans doute peint par lui-même', c: 'Collection privée, Wikimedia Commons, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:DAGOTY-Pierre-Louis.jpg', v: { x: 0.5, y: 0.4, r: 0.42 } },
      { f: 'dagoty-boutique.jpg', t: "Sa boutique du boulevard Poissonnière à Paris, vers 1806 : « Manufacture de porcelaine de S. M. l'Impératrice »", c: 'Gravure de Mixelle, Bibliothèque nationale de France, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Boutique_de_M.r_Dagoty._Boulevard_Poissonniere._N.o_4._-_D%C3%A9pos%C3%A9_%C3%A0_la_bibliotheque_-_estampe_-_J._M._Mixelle_-_btv1b53212291p.jpg' }],
    l: [['pe_dagoty', 'Son cousin germain'], ['edouard', 'Son neveu'], ['edo_sib1', 'Son fils'], ['jacques_fabien', 'Son petit-fils']] },
  { nom: 'Kathy Kelly', r: ["Elle a été mariée de 1990 à 2001 à Vincent van Hille, un cousin germain de Carole.", 'vh_sib0'], d: 'née en 1963', qui: 'chanteuse de la Kelly Family', k: 'mariage', s: 'sur', u: 'https://www.news.de/promis/855865141/kathy-kelly-privat-nach-trennung-ex-mann-vincent-van-hille-3-platz-bei-pbb-kelly-family-star-sohn-sean-eltern-solistin/1/',
    l: [['vh_sib0', "L'ex-femme de son fils Vincent (mariés de 1990 à 2001)"], ['noel', "L'ex-femme de son petit-fils Vincent van Hille"], ['germaine', "L'ex-femme de son petit-fils Vincent van Hille"]] },
  { nom: 'Marguerite Ceribelli', r: ["Elle a épousé Désiré Jollivet, le frère de l'arrière-grand-mère d'Olivier.", 'jollivet_desire61'], d: '1872-1962', qui: 'sculptrice, exposée au Salon à Paris', k: 'mariage', s: 'sur', n: 'La tête de sainte Honorine',
    l: [['jollivet_desire61', 'Sa femme'], ['jollivet_e', 'Sa belle-sœur, mariée à son frère Désiré'], ['jollivet_d', 'Sa belle-fille'], ['gabriel_c', 'Sa tante par alliance']] },
  { nom: 'César Ceribelli', r: ["Sa fille Marguerite a épousé Désiré Jollivet, le frère de l'arrière-grand-mère d'Olivier.", 'jollivet_desire61'], d: '1841-1918', qui: 'sculpteur romain installé à Paris', k: 'mariage', s: 'sur', n: 'La tête de sainte Honorine',
    img: [{ f: 'ceribelli.jpg', t: 'Une de ses œuvres : le buste de Bianca Capello, vers 1881 (musée de Beauvais)', c: 'Photo Patrick, Wikimedia Commons, CC BY-SA 2.0',
      u: 'https://commons.wikimedia.org/wiki/File:Beauvais_(Oise)_-_MUDO_-_%22Buste_de_Bianca_Capello%22_(C%C3%A9sar_Ceribelli,_vers_1881).jpg', v: { x: 0.5, y: 0.38, r: 0.4 } }],
    l: [['jollivet_desire61', 'Son beau-père'], ['jollivet_e', 'Le beau-père de son frère Désiré']] },
  { nom: 'Eugène Motte', r: ["Des Motte ont épousé des Wibaux, la famille de l'arrière-arrière-grand-mère de Carole.", 'wibb_sib3'], d: '1860-1932', qui: 'industriel, maire de Roubaix de 1902 à 1912, il a fait construire son hôtel de ville', k: 'mariage', s: 'probable', u: 'https://www.thierryprouvost.com/MOTTE-ET-PROUVOST.html',
    img: [{ f: 'motte.jpg', t: 'Son buste par Corneille Theunissen, 1908 (musée La Piscine, Roubaix)', c: 'Photo Velvet, Wikimedia Commons, CC BY-SA 4.0',
      u: 'https://commons.wikimedia.org/wiki/File:Roubaix_piscine_theunissen_eugene_motte.jpg', v: { x: 0.47, y: 0.33, r: 0.25 } }],
    l: [['wibb_sib3', "Le fils d'un cousin germain de son mari"], ['wibj_sib3', 'De la famille de sa femme, Marie-Justine Motte']] },
  { nom: 'Madame Élisabeth', r: ["Sa nourrice avait épousé un Rabourdin, de la famille d'Olivier.", 'rb_j08_sib4'], d: '1764-1794', qui: 'princesse, sœur du roi Louis XVI', k: 'mariage', s: 'probable', n: 'Deux frères guillotinés',
    img: [{ f: 'elisabeth.jpg', t: 'Son portrait par Adélaïde Labille-Guiard, vers 1787', c: 'Metropolitan Museum of Art, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Elisabeth_de_France_Labille-Guiard_1787.jpg', v: { x: 0.52, y: 0.38, r: 0.25 } }],
    l: [['rb_j08_sib4', "La femme de l'un de ses fils a été sa nourrice"]] },
  { nom: 'Marie-Antoinette', r: ["Jean-Baptiste-André Gautier-Dagoty, le frère d'un ancêtre de Carole, a peint son portrait en 1775.", 'edo_sib1'], d: '1755-1793', qui: 'reine de France', k: 'rencontre', s: 'sur', n: "Une dynastie d'artistes", u: 'https://www.inha.fr/actualites/dhenri-iv-a-louis-xvi-trois-estampes-rarissimes-du-chevalier-dagoty-2/',
    img: [{ f: 'ma1775v.jpg', t: 'Son portrait par Jean-Baptiste-André Gautier-Dagoty, 1775', c: 'Wikimedia Commons, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Gautier-Dagoty_-_Marie-Antoinette,_1775.jpg', v: { x: 0.51, y: 0.31, r: 0.15 } }],
    l: [['edo_sib1', 'Il a peint son portrait en 1775'], ['jacques_fabien', 'Son fils Jean-Baptiste-André a peint son portrait']] },
  { nom: 'Louis XV', r: ["Jean-Baptiste-André Gautier-Dagoty, le frère d'un ancêtre de Carole, l'a peint d'après nature en 1772.", 'edo_sib1'], d: '1710-1774', qui: 'roi de France', k: 'rencontre', s: 'sur', u: 'https://www.inha.fr/actualites/dhenri-iv-a-louis-xvi-trois-estampes-rarissimes-du-chevalier-dagoty-2/',
    img: [{ f: 'presentation.jpg', t: 'Assis au centre, il montre au futur Louis XVI le portrait de Marie-Antoinette : gravure de Jean-Baptiste-André Gautier-Dagoty, 1770', c: 'Wikimedia Commons, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Presentation_of_the_portrait_of_Maria_Antonia_of_Austria_(Marie_Antoinette)_to_Louis_Auguste,_Dauphin_of_France_in_front_of_Louis_XV_and_the_court_at_Versailles.jpg', v: { x: 0.51, y: 0.45, r: 0.1 } }],
    l: [['edo_sib1', "Il l'a peint d'après nature en 1772"]] },
  { nom: 'Voltaire', r: ["Jacques-Fabien Gautier-Dagoty, un ancêtre de Carole, a gravé son portrait en 1772.", 'jacques_fabien'], d: '1694-1778', qui: 'écrivain et philosophe', k: 'rencontre', s: 'sur', n: 'Jean-Jacques Rousseau est-il', u: 'https://gallica.bnf.fr/ark:/12148/btv1b10025387k',
    img: [{ f: 'voltaire.jpg', t: 'Son portrait gravé en couleurs par Jacques-Fabien Gautier-Dagoty, 1772', c: 'Bibliothèque nationale de France, domaine public',
      u: 'https://gallica.bnf.fr/ark:/12148/btv1b10025387k', v: { x: 0.5, y: 0.31, r: 0.25 } }],
    l: [['jacques_fabien', "Il a gravé son portrait en 1772, d'après un pastel de La Tour"]] },
  { nom: 'Theodore Roosevelt', r: ["En Amérique, il était voisin et ami de Pierre Wibaux, le cousin de l'arrière-arrière-grand-mère de Carole.", 'wibaux_j'], d: '1858-1919', qui: 'éleveur dans le Dakota, puis président des États-Unis', k: 'rencontre', s: 'probable', n: 'Pierre Wibaux, le cousin', u: G + 'pierredumont?lang=fr&n=wibaux&p=pierre+achille+valery',
    img: [{ f: 'roosevelt.jpg', t: 'Son portrait officiel par John Singer Sargent, 1903', c: 'Maison-Blanche, Wikimedia Commons, domaine public',
      u: 'https://commons.wikimedia.org/wiki/File:Theodore_Roosevelt_by_John_Singer_Sargent,_1903.jpg', v: { x: 0.55, y: 0.2, r: 0.2 } }],
    l: [['wibb_sib1', 'Voisin et ami de son fils Pierre en Amérique'], ['wibaux_j', 'Voisin et ami de son cousin Pierre en Amérique']] },
  { nom: "L'évêque Trower", r: ["L'arrière-arrière-grand-père d'Olivier, Joseph Désiré Certain, l'a sauvé de la noyade au Havre, le 3 août 1876.", 'certain_js'], d: '1804-1877', qui: 'ancien évêque anglican de Gibraltar, aussi peintre', k: 'rencontre', s: 'sur', n: "L'homme qui sauva",
    img: [{ f: 'trower-tombe.jpg', t: "Sa tombe à Chale, sur l'île de Wight, en Angleterre", c: 'Photo Basher Eyre, Geograph, CC BY-SA 2.0',
      u: 'https://commons.wikimedia.org/wiki/File:St_Andrew,_Chale-_grave_of_Bishop_Trower_(geograph_4194417).jpg', v: { x: 0.35, y: 0.5, r: 0.22 } }],
    l: [['certain_js', "Il l'a sauvé de la noyade au Havre, le 3 août 1876"], ['dodet_a', "Son mari l'a sauvé de la noyade en 1876"]] },
  { nom: 'Jean Piat', d: '1924-2018', qui: 'comédien de la Comédie-Française', k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    img: [{ f: 'piat.jpg', t: 'La rose « Jean Piat », qui porte son nom', c: 'Photo Georges Seguin, Wikimedia Commons, CC BY-SA 3.0',
      u: 'https://commons.wikimedia.org/wiki/File:Rose_Jean_Piat_20070601.jpg', v: { x: 0.5, y: 0.45, r: 0.5 } }],
    l: [['fv_delebecque1535', 'Un descendant'], ['fv_fremault1530', 'Un descendant']] },
  { nom: 'Maxence Van der Meersch', d: '1907-1951', qui: 'écrivain de Roubaix, prix Goncourt 1936', k: 'ancetre', s: 'possible', u: G + 'trooster/cousinstar',
    img: [{ f: 'vdm.jpg', t: 'Son buste à Wasquehal', c: 'Photo André Missant, Wikimedia Commons, CC BY-SA 4.0',
      u: 'https://commons.wikimedia.org/wiki/File:Buste_de_Maxence_Van_der_Meersch_%C3%A0_Wasquehal(1).jpg', v: { x: 0.515, y: 0.285, r: 0.2 } }],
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
  { nom: 'Achille Liénart', d: '1884-1973', qui: 'cardinal, évêque de Lille', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'mariegoeminne',
    img: [{ f: 'lienart.png', t: 'Ses armoiries de cardinal', c: 'Dessin SajoR, Wikimedia Commons, CC BY-SA 2.5',
      u: 'https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Achille_Li%C3%A9nart.svg' }],
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Marcel Lefebvre', d: '1905-1991', qui: 'archevêque opposé aux réformes de Vatican II', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'trooster/cousinstar',
    img: [{ f: 'mlefebvre.png', t: "Ses armoiries d'archevêque", c: 'Dessin Tom-L, Wikimedia Commons, CC BY-SA 3.0',
      u: 'https://commons.wikimedia.org/wiki/File:Coat_of_Arms_of_Archbishop_Marcel_Lefebvre.svg' }],
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant'], ['fv_castel1570_1', 'Un descendant'], ['fv_lezy1570', 'Un descendant']] },
  { nom: 'Joseph Lefebvre', d: '1892-1973', qui: 'cardinal, archevêque de Bourges', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'monestierfr/cousinstar',
    img: [{ f: 'jlefebvre.png', t: 'Ses armoiries de cardinal', c: 'Dessin SajoR, Wikimedia Commons, CC BY-SA 2.5',
      u: 'https://commons.wikimedia.org/wiki/File:Coat_of_arms_of_Joseph-Charles_Lef%C3%A8bvre.svg' }],
    l: [['fv_castel1602', 'Un descendant'], ['fv_courouble1598', 'Un descendant']] },
  { nom: 'Jean Prouvost', d: '1885-1978', qui: 'patron de presse, il a lancé Paris Match', k: 'ancetre', s: 'possible', n: 'Deux cardinaux', u: G + 'mariegoeminne',
    img: [{ f: 'prouvost.jpg', t: 'Sa tombe à Yvoy-le-Marron, en Sologne', c: 'Photo Antoine Rex, Wikimedia Commons, CC0',
      u: 'https://commons.wikimedia.org/wiki/File:Tombe_de_Jean_Prouvost_(1885%E2%80%931978)_1.jpg' }],
    l: [['fv_delebecque1555', 'Un descendant'], ['fv_delespaul1556', 'Un descendant']] },
  { nom: 'Charles de Gaulle', r: ["Il descendrait peut-être, comme Carole, de Michel Coisne, échevin de Deûlémont au XVIe siècle.", 'fv_coisne1524'], d: '1890-1970', qui: 'général et président de la République', k: 'ancetre', s: 'possible', n: 'Un ancêtre commun avec Charles', u: 'https://www.geneastar.org/celebrite/degaulle/charles-de-gaulle',
    img: [{ f: 'gaulle.jpg', t: 'Sa statue à Londres, devant son quartier général de la guerre', c: 'Photo The wub, Wikimedia Commons, CC BY-SA 4.0',
      u: 'https://commons.wikimedia.org/wiki/File:Statue_of_Charles_de_Gaulle,_Carlton_Gardens,_London_2026-11-16.jpg', v: { x: 0.49, y: 0.19, r: 0.17 } }],
    doute: 'Doute : la femme de Michel Coisne ne porte pas le même nom dans les deux arbres.', l: [['fv_coisne1524', 'Peut-être un descendant']] },
  { nom: 'Théodore Wibaux', r: ["Le petit-fils de Willebaud Wibaux, le frère d'un ancêtre de Carole.", 'wibb_will'], d: '1883-1931', qui: 'patron de La Blanche Porte, devenue Blancheporte, mort dans une avalanche avec deux de ses fils', k: 'famille', s: 'probable', n: "L'avalanche du Chenaillet", u: 'https://fr.wikipedia.org/wiki/Blancheporte',
    l: [['wibb_will', 'Son petit-fils'], ['wibaux_b', 'Le petit-fils de son frère Willebaud'], ['wibaux_j', "Le fils de son cousin germain Stéphane"], ['wibaux_dh', 'Son arrière-petit-fils']] },
  { nom: 'Le père Théodore Wibaux', r: ["Le cousin germain de Jeanne Wibaux, l'arrière-arrière-grand-mère de Carole.", 'wibaux_j'], d: '1849-1882', qui: 'volontaire du pape à Rome (« zouave pontifical »), puis jésuite ; sa vie a été racontée dans un livre', k: 'famille', s: 'probable', u: G + 'pierredumont?lang=fr&n=wibaux&oc=0&p=theodore+francois+marie+joseph',
    l: [['wibb_will', 'Son fils'], ['wibb_sib2', 'Son neveu et filleul'], ['wibaux_b', 'Son neveu'], ['wibaux_j', 'Son cousin germain'], ['wibaux_dh', 'Son petit-fils']] },
];

export const imgPerso = (f) => `/images/personnalites/${f}`;
export const SURETE = { sur: '', probable: 'Lien probable, pas encore prouvé', possible: "D'après des arbres en ligne, sans acte lu" };

// identifiant d'une personne -> [{ p : la personnalité, lien }]
export const persoBy = {};
for (const p of PERSONNALITES) for (const [id, lien] of p.l) (persoBy[id] = persoBy[id] || []).push({ p, lien });

// Le lien avec Carole ou Olivier, en une phrase (Roman, 25 décembre 2026 : « pour untel, on ne comprend pas qui c'est »).
export function lienPerso(P, p, nomDe) {
  if (p.r) return { t: p.r[0], id: P[p.r[1]] ? p.r[1] : null };
  const l = p.l.filter(([id]) => P[id]);
  if (!l.length) return null;
  const [id, lien] = l[0], an = +((P[id].b || P[id].d || '').match(/\d{4}/) || [0])[0], elle = /^Une /.test(lien), deux = l[1] && (P[id].spl || []).some((x) => x.id === l[1][0]);
  return { id, t: `${elle ? 'Elle' : 'Il'} descendrait, comme Carole, ${deux ? "d'un même couple" : "d'un même ancêtre"} : ${nomDe(id)}${deux ? ' et ' + nomDe(l[1][0]) : ''}${an ? `, au ${an > 1600 ? 'XVIIe' : 'XVIe'} siècle` : ''}.` };
}
