-- 25 décembre 2026, Nils : Noms affichés des Ferrand (« de Vignancourt » en note) et doute reformulé (même résultat que le SQL appliqué)
begin;
update persons set spouses=$j$[{"n":"Nicolas Ferrand","id":"fv_ferrand1688"}]$j$::jsonb where id='fv_biberon1694';
update persons set children=$j$[{"n":"Nicolas Ferrand","id":"fv_ferrand1688"}]$j$::jsonb,spouses=$j$[{"n":"Jacques-Philippe Ferrand","id":"fv_ferrand1663"}]$j$::jsonb where id='fv_collin0';
update persons set uncertain=$t$Son jour de naissance et ses parents sont donnés d'après un arbre en ligne, un seul. La généalogie familiale dit sa fille Jeanne Clara née hors mariage ; l'acte de décès donnerait pour épouse Jeanne Grousset, et non Marie Catherine Carrière. Actes à lire.$t$ where id='fv_ferrand0';
update persons set name=$t$Jacques-Philippe Ferrand$t$,note=$t$Aussi appelé Ferrand de Vignancourt.$t$,children=$j$[{"n":"Nicolas Ferrand","id":"fv_ferrand1688"}]$j$::jsonb where id='fv_ferrand1663';
update persons set name=$t$Nicolas Ferrand$t$,note=$t$Aussi appelé Ferrand de Vignancourt.$t$,parents=$j$[{"n":"Jacques-Philippe Ferrand","id":"fv_ferrand1663"},{"n":"Jeanne Collin","id":"fv_collin0"}]$j$::jsonb where id='fv_ferrand1688';
update persons set parents=$j$[{"n":"Nicolas Ferrand","id":"fv_ferrand1688"},{"n":"Catherine Biberon","id":"fv_biberon1694"}]$j$::jsonb where id='fv_ferrand1720';
commit;
