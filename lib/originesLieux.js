// Lieu de l'arbre -> région historique (généré le 10 décembre 2026, corrigeable à la main).
// Un lieu absent de cette liste prend la région la plus proche (moins de 120 km), sinon « autres ».
export const LIEUX = {
  // artois
  "Arras": 'artois', "Berlaimont": 'artois', "Béthune": 'artois', "Douai": 'artois',
  "Flers-en-Escrebieux": 'artois', "Gommegnies": 'artois', "Hyon": 'artois',
  // beauce
  "Abondant": 'beauce', "Artenay": 'beauce', "Autruy-sur-Juine": 'beauce', "Bouglainval": 'beauce',
  "Bourdonné": 'beauce', "Boutigny-Prouais": 'beauce', "Broué": 'beauce', "Bû": 'beauce',
  "Cherisy": 'beauce', "Châtenay (Eure-et-Loir)": 'beauce', "Chécy": 'beauce',
  "Dommerville": 'beauce', "Dreux": 'beauce', "Gouillons": 'beauce',
  "Goussainville (Eure-et-Loir)": 'beauce', "Guillerville": 'beauce', "Havelu": 'beauce',
  "Houdan": 'beauce', "Intréville": 'beauce', "Le Boullay-Mivoye": 'beauce',
  "Le Boullay-Thierry": 'beauce', "Le Mesnil-Simon": 'beauce', "Marchezais": 'beauce',
  "Nogent-le-Roi": 'beauce', "Orléans": 'beauce', "Oysonville": 'beauce',
  "Pierres (Eure-et-Loir)": 'beauce', "Pithiviers": 'beauce',
  "Saint-Hilaire-Saint-Mesmin": 'beauce', "Saint-Jean-de-Braye": 'beauce', "Serazereux": 'beauce',
  "Serville": 'beauce', "Villemeux-sur-Eure": 'beauce',
  // bourgogne
  "Aloxe-Corton": 'bourgogne', "Autun": 'bourgogne', "Beaune": 'bourgogne',
  "Brazey-en-Plaine": 'bourgogne', "Dijon": 'bourgogne', "Géanges": 'bourgogne',
  "Mavilly-Mandelot": 'bourgogne', "Mont-lès-Seurre": 'bourgogne',
  "Morey-Saint-Denis": 'bourgogne',
  // bretagne
  "Gouarec": 'bretagne', "Kerien": 'bretagne', "Langueux": 'bretagne', "Lanrivain": 'bretagne',
  "Maël-Carhaix": 'bretagne', "Maël-Pestivien": 'bretagne', "Mûr-de-Bretagne": 'bretagne',
  "Nantes": 'bretagne', "Peumerit-Quintin": 'bretagne', "Plounévez-Quintin": 'bretagne',
  "Pontivy": 'bretagne', "Pordic": 'bretagne', "Remouillé": 'bretagne', "Rostrenen": 'bretagne',
  "Saint-Brieuc": 'bretagne', "Saint-Nicolas-du-Pélem": 'bretagne', "Saint-Ségal": 'bretagne',
  "Trégueux": 'bretagne',
  // dauphine
  "Le Monêtier-les-Bains": 'dauphine',
  // flandre
  "Aartrijke": 'flandre', "Anderlecht": 'flandre', "Baisieux": 'flandre', "Beerst": 'flandre',
  "Bondues": 'flandre', "Bousbecque": 'flandre', "Bruges": 'flandre', "Capinghem": 'flandre',
  "Comines": 'flandre', "Croix": 'flandre', "Deûlémont": 'flandre', "Dixmude": 'flandre',
  "Dottignies": 'flandre', "Eggewaartskapelle": 'flandre', "Estaimpuis": 'flandre',
  "Frelinghien": 'flandre', "Halluin": 'flandre', "Hem": 'flandre', "Herseaux": 'flandre',
  "Ichtegem": 'flandre', "La Madeleine": 'flandre', "Lambersart": 'flandre', "Lannoy": 'flandre',
  "Leers": 'flandre', "Leers-Nord": 'flandre', "Lier": 'flandre', "Lille": 'flandre',
  "Linselles": 'flandre', "Lomme": 'flandre', "Luingne": 'flandre', "Marcq-en-Barœul": 'flandre',
  "Mouchin": 'flandre', "Mouscron": 'flandre', "Mouvaux": 'flandre',
  "Neuville-en-Ferrain": 'flandre', "Néchin": 'flandre', "Pecq": 'flandre',
  "Pont-à-Marcq": 'flandre', "Poperinge": 'flandre', "Quesnoy-sur-Deûle": 'flandre',
  "Rekkem": 'flandre', "Roncq": 'flandre', "Roubaix": 'flandre',
  "Saint-Josse-ten-Noode": 'flandre', "Spiere-Helkijn": 'flandre', "Steenwerk": 'flandre',
  "Templeuve-en-Pévèle": 'flandre', "Toufflers": 'flandre', "Tourcoing": 'flandre',
  "Verlinghem": 'flandre', "Villeneuve-d'Ascq": 'flandre', "Wambrechies": 'flandre',
  "Wannehain": 'flandre', "Warcoing": 'flandre', "Wasquehal": 'flandre', "Watervliet": 'flandre',
  "Wattrelos": 'flandre', "Wervicq-Sud": 'flandre', "Wervik": 'flandre', "Wez-Velvain": 'flandre',
  "Willems": 'flandre', "Ypres": 'flandre', "Zedelgem": 'flandre',
  // guyenne
  "Bordeaux": 'guyenne', "Brantôme": 'guyenne', "Cadarsac": 'guyenne', "Périgueux": 'guyenne',
  "Talence": 'guyenne',
  // idf
  "Achères (Yvelines)": 'idf', "Andrésy": 'idf', "Buc": 'idf', "Conflans-Sainte-Honorine": 'idf',
  "Cormeilles-en-Parisis": 'idf', "Fleury-Mérogis": 'idf', "Génicourt": 'idf',
  "Haravilliers": 'idf', "Herblay": 'idf', "La Roche-Guyon": 'idf', "Le Coudray-Montceaux": 'idf',
  "Les Granges-le-Roi": 'idf', "Maurecourt": 'idf', "Montgeron": 'idf', "Montgeroult": 'idf',
  "Morigny": 'idf', "Nesles-la-Vallée": 'idf', "Neuilly-sur-Seine": 'idf', "Orsay": 'idf',
  "Paris": 'idf', "Saint-Fargeau-Ponthierry": 'idf', "Saint-Ouen-l'Aumône": 'idf',
  "Triel-sur-Seine": 'idf', "Versailles": 'idf', "Vert-Saint-Denis": 'idf', "Villabé": 'idf',
  "Étampes": 'idf',
  // levant
  "Smyrne": 'levant',
  // normandie
  "Caen": 'normandie', "Criquetot-le-Mauconduit": 'normandie', "Le Havre": 'normandie',
  "Ouainville": 'normandie', "Saint-Martin-aux-Buneaux": 'normandie',
  "Saint-Étienne-du-Rouvray": 'normandie', "Sainte-Adresse": 'normandie', "Sées": 'normandie',
  "Vattetot-sur-Mer": 'normandie', "Veulettes-sur-Mer": 'normandie',
};
