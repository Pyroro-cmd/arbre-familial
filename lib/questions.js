// « Questions à poser en famille » : ce que les archives ne disent pas, et que des proches savent peut-être encore.
// [identifiant, question, ce que l'on sait déjà, champ]. Avec un champ (job, d, photo), la question disparaît dès que la fiche est remplie.
// Une question dont on a la réponse : l'enlever d'ici.

export const POUR_COMMENCER = [
  'Quel est votre plus ancien souvenir d\'un grand-parent ?',
  'Qui avait un surnom ? D\'où venait-il ?',
  'Comment vos parents se sont-ils rencontrés ?',
  'Que racontait-on des deux guerres à la maison ?',
  'Quelle histoire revenait à chaque repas de famille ?',
  'Quel objet de la famille a une histoire ? Chez qui est-il aujourd\'hui ?',
  'Quelle recette, quelle chanson ou quelle expression vient d\'un ancien ?',
  'Qui garde les albums, les lettres, les livrets de famille, les médailles ?',
];

export const FAMILLES_Q = [
  {
    c: 'c', t: 'Les van Hille', l: [
      ['gerard', 'Sur quels bateaux Gérard a-t-il navigué avant le « Pierre Guillaumat », et en quelles années ?', 'Il commandait ce pétrolier géant quand la télévision l\'a filmé, en 1982. Un livret de marin ou des cartes postales aideraient.'],
      ['gerard', 'D\'où vient son surnom, « Palo » ?', 'Toute la famille l\'appelle ainsi, mais rien ne dit pourquoi.'],
      ['ger_sib2', 'Qui se souvient de Dominique ? Reste-t-il une photo ou une lettre ?', 'Frère de Gérard, commando marine, décédé en Algérie en 1957. Il avait 26 ans.'],
      ['andre', 'Quel était le métier d\'André ?', 'On a ses dates (1898-1958) et son mariage avec Jeanne Leman, mais aucun métier.', 'job'],
      ['noel', 'Où était la ferme de Noël ? Qu\'y faisait-on ?', 'Il était agriculteur. Il est né à Capinghem, près de Lille, et enterré à Saint-Hilaire-Saint-Mesmin, près d\'Orléans.'],
      ['noel', 'Pourquoi a-t-il quitté le Nord pour la région d\'Orléans ?', 'Aucun papier ne le dit.'],
      ['william', 'Qui a élevé les enfants de William et de Rose après leur décès ?', 'Rose meurt en février 1910 et William en mars 1911, près de Bruxelles. André a alors 12 ans, Noël 7 ans.'],
      ['noel_sib0', 'Adrienne, Pierre, William et Fernand : que faisaient-ils ? Ont-ils eu des enfants ?', 'Frères et sœur d\'André et de Noël. On connaît trois épouses : Jeanne Descat (Pierre), Germaine Mostenne-Tonnoir (William) et Madeleine des Cognets de Kerdréoret (Fernand). Rien sur la vie d\'Adrienne.'],
    ],
  },
  {
    c: 'c', t: 'Les Leman', l: [
      ['leman_jeanne', 'Comment était Jeanne ? Que racontait-elle de sa jeunesse ?', 'Elle est née à Béthune en 1903 et décédée à Nantes en 1999, à 95 ans.'],
      ['leman_jeanne', 'Qui était Léon Clergeau, son second mari ?', 'Ils se sont mariés en 1964. On ne sait rien d\'autre.'],
      ['leman_e', 'Où était l\'étude de notaire d\'Émile Leman ?', 'Il était clerc de notaire en 1894, puis notaire. Il est décédé à Steenwerck en 1957.'],
      ['lem_he96', 'Que sont devenus Henri, Germaine, Anne Marie et Gérard Leman ?', 'Frères et sœurs de Jeanne, nés entre 1896 et 1902. On n\'a que leur année de naissance.'],
    ],
  },
  {
    c: 'c', t: 'Les Lepoutre', l: [
      ['germaine', 'Comment Germaine et Noël se sont-ils rencontrés ?', 'Elle est née à Autun, lui près de Lille. Ils se marient à Versailles en juillet 1931.'],
      ['joseph_l', 'Qui a un exemplaire des « Lettres de Joseph Lepoutre à Émilie son épouse » ?', 'Ce livre réunit ses lettres de la guerre de 1914-1918. Sa photo en uniforme est sur la couverture.'],
      ['germ_sib1', 'Que sait-on d\'Agnès, la sœur de Germaine ?', 'Elle est née en 1906 et décédée en 1944.'],
      ['germ_sib4', 'Qui a connu « Guitte », Jacques, Georges et Raymond ? Que faisaient-ils ?', 'Frères et sœur de Germaine. On sait seulement que Raymond était ingénieur.'],
    ],
  },
  {
    c: 'o', t: 'Les Certain', l: [
      ['certain_ms', 'Pourquoi appelait-on Marie Certain « Taraine » ?', 'Sœur de Joseph, née au Havre en 1877, décédée à Neuilly en 1932.'],
      ['gabriel_c', 'Que racontait Gabriel de la guerre de 1918 ?', 'Il était au front du 3 mai au 11 novembre 1918. Il avait 19 ans en y arrivant.'],
      ['gabriel_c', 'Que sont devenus les tissus « Latombe et Certain », à Paris ?', 'La maison était rue Étienne-Marcel. On la suit jusqu\'en 1935 : quand a-t-elle fermé, et pourquoi ?'],
      ['certain_etienne', 'Chez qui sont les albums de famille d\'Étienne Certain ?', 'Il y a réuni l\'histoire des Certain, des Rabourdin et du magasin. C\'est notre meilleure source.'],
      ['certain_marcel', 'Reste-t-il une photo de Marcel ?', 'Frère de Gabriel, décédé de la grippe espagnole en octobre 1918, à 22 ans.', 'photo'],
      ['francois_c', 'Qui a le livret de famille de Gabriel et de Thérèse ?', 'Il donnerait les dates exactes de tous leurs enfants.'],
    ],
  },
  {
    c: 'o', t: 'Les Rabourdin', l: [
      ['rb_henri', 'Reste-t-il une bouteille ou une étiquette de « La Druidique » ?', 'Henri Rabourdin a inventé cette liqueur à Dreux. Elle a reçu une médaille d\'argent à Orléans.'],
      ['rb_therese', 'Que racontait Thérèse de son enfance à Dreux ?', 'Elle y est née en 1898. Ses parents tenaient une maison de vins, place du Palais.'],
      ['benard_e', 'Que sait-on de la fuite d\'Eugénie en Bretagne, en 1940 ?', 'Elle quitte Dreux pour Bains-sur-Oust, puis vit à Versailles jusqu\'à son décès, en 1954.'],
    ],
  },
  {
    c: 'o', t: 'Les Pennehouat et les Auffret', l: [
      ['certain_m', 'Comment Monique et François se sont-ils rencontrés ?', 'Elle est née en Bretagne, à Saint-Nicolas-du-Pélem, en 1927.'],
      ['pen_p', 'À quoi ressemblait l\'atelier de Paul à Saint-Nicolas-du-Pélem ?', 'Il répare des avions pendant la guerre de 1914-1918, puis s\'installe comme constructeur mécanicien.'],
      ['pen_m', 'Qui se souvient de Marie Anne Auffret, la mère de Monique ?', 'On n\'a ni photo, ni date de décès exacte : elle meurt avant décembre 1939. Une tombe ou un faire-part suffirait.'],
      ['fery_l', 'Reste-t-il une photo de classe de Léonie Féry, l\'institutrice ? Quand est-elle décédée ?', 'Elle enseignait à Saint-Nicolas-du-Pélem. Un journal parle encore d\'elle en 1932.', 'd'],
      ['pen_sib2', 'Qui a gardé l\'arbre des Pennehouat fait par sœur Geneviève ?', 'Sœur de Monique, religieuse à Gouarec, elle avait reconstitué l\'arbre de la famille de son père. Elle est décédée en 2020.'],
      ['boncors_ma', 'Que vendait Marie Angèle Boncors à Rostrenen ?', 'Elle était commerçante. Elle est décédée en 1947, à 84 ans.'],
      ['boncors_ma', 'Est-on parent du poète Auguste Boncors ?', 'Il est né à Rostrenen en 1905, d\'un père horloger-bijoutier. Le lien n\'est pas prouvé.'],
    ],
  },
];
