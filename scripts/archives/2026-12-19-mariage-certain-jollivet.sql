-- 19 décembre 2026, Nils : mariage de Joseph Henri Certain et Geneviève Jollivet lu sur l'image
-- (Archives de Paris, V4E 8036, acte n° 278 du 15 juin 1895) : date corrigée (19 -> 15 juin).
update persons set spouse_text = replace(spouse_text, '19 juin 1895, Paris', '15 juin 1895, Paris 1er')
 where id in ('certain_jh','jollivet_e');
update persons set archives = jsonb_set(archives, '{1}', jsonb_build_object(
  'k','document',
  's','Archives de Paris, état civil du 1er arrondissement, mariages 1895, registre V4E 8036, acte n° 278 (image 3 sur 26), lu le 19 décembre 2026',
  't','Mariage à la mairie du 1er arrondissement le 15 juin 1895 à 11 heures avec Marie Geneviève Émilie Jollivet, née à Paris le 7 avril 1870, fille de Marcellin Désiré Jollivet et de Louise Éléonore Lepeuve. Il est employé de commerce, né au Havre le 15 juillet 1871, « fils majeur de Joseph Désiré Certain et de Angélique Désirée Dodet, époux décédés ». Contrat de mariage chez un notaire de Conflans-Sainte-Honorine (nom non lu).',
  'u','https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/consulter-les-actes-detat-civil',
  'conf',95))
 where id = 'certain_jh' and archives->1->>'s' like '%acte n° 288%';
