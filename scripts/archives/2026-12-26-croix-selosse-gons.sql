-- 2026-12-26, Nils : Croix 1712-1762, parents de Jean Baptiste Selosse et de Constance Gons.
-- PAS ENCORE APPLIQUÉ À LA BASE : attendre la réponse de Nils.
-- Avant de lancer : vérifier que la fiche selosse_ma n'existe pas. Après : scripts/sync/fiches.py sur les quinze fiches.
do $do$
declare
 b text:='https://archivesdepartementales.lenord.fr/ark:/33518/';
 a jsonb:='{}'; r record; s text; nm jsonb:='{"selosse_jb":"Jean Baptiste Selosse","gons_cj":"Constance Josèphe Gons"}';
begin
for r in select * from (values
('m62','1762-08-31','L',610,'2552685c-f48b-43e0-a2f8-f3e3060246b0',98,$t$Mariage de Jean Baptiste Selosse, 33 ans, et de Constance Gons, 26 ans, tous deux nés à Croix et y habitant, le 31 août 1762 à Croix, après une seule annonce : l'évêque de Tournai les a dispensés des autres. Lui est fils de Martin Selosse et de Marie Jeanne Caby ; elle est fille de Jacques Philippe Gons et de Marie Magdeleine Lecat ; les quatre parents sont déjà morts. Témoins : Philippe Joseph Selosse, frère du marié, Michel François Gons, frère de la mariée, Jean Baptiste Florin et Jean Baptiste Joseph Gons. Tous signent.$t$),
('m12','1712-07-05','L',315,'45376768-4d91-43a5-9ee9-2347b8de8294',96,'Mariage de Martin Selosse et de Marie Jeanne Caby à Croix, le 5 juillet 1712. Ils ont obtenu une dispense, car ils sont cousins au quatrième degré.'),
('b13','1713-11-12','L',318,'975f8321-c6ca-40cb-b65a-32af03ff019e',95,'Baptême de Marie Josèphe Selosse, fille de Martin Selosse et de Marie Jeanne Caby, à Croix, le 12 novembre 1713. Parrain : Pierre Caby ; marraine : Marguerite Jeanne Selosse.'),
('b16','1716-06-21','L',330,'ca218c52-a124-4c5b-a33b-6d45273b1006',95,'Baptême de Marie Hélène Selosse, fille de Martin Selosse et de Marie Jeanne Caby, à Croix, le 21 juin 1716. Parrain : Antoine Caby ; marraine : Marie Catherine Le Clercq.'),
('b20','1720-06-10','C',6,'85664af1-84f0-4a7e-9573-9d2e8eb7e628',95,'Baptême de Philippe Joseph Selosse, fils de Martin Selosse et de Marie Jeanne Caby, à Croix, le 10 juin 1720. Parrain : Jean Selosse ; marraine : Marie Jeanne Maton (nom difficile à lire).'),
('b24','1724-05-12','C',14,'9fa26ca5-ae7a-4471-80e9-006345a27627',93,'Baptême d’Anne Thérèse Selosse, fille de Martin Selosse et de Marie Jeanne Caby, à Croix, le 12 mai 1724. Parrain : Martin Le Clercq ; marraine : Marie Josèphe Selosse.'),
('c28','1728-10-09','C',38,'1647d456-7699-4205-a345-952b816b3a01',95,'Confirmés par l’évêque le 9 octobre 1728, parmi les habitants de Croix : Marie Josèphe, Marie Hélène et Philippe Joseph, enfants de Martin Selosse, et Pierre Antoine, fils de Jacques Philippe Gons.'),
('b29','1729-01-08','C',23,'4f82ff64-94a5-450e-9335-04d2a193618a',96,'Baptême de Jean Baptiste Selosse, fils de Martin Selosse et de Marie Jeanne Caby, à Croix, le 8 janvier 1729. Parrain : Pierre Joseph Caby ; marraine : Marie Hélène Selosse, sans doute sa sœur, 12 ans.'),
('g20','1720-04-15','C',6,'85664af1-84f0-4a7e-9573-9d2e8eb7e628',96,'Baptême de Pierre Antoine Gons, fils de Jacques Philippe Gons et de Marie Magdeleine Lecat, à Croix, le 15 avril 1720. Parrain : Michel Gons ; marraine : Antoinette Roussel.'),
('g23','1723-01-04','C',11,'405cc392-1127-480b-a115-1ae51aa6d9ae',95,'Baptême de Jean Baptiste Gons, fils de Jacques Philippe Gons et de Marie Magdeleine Lecat, à Croix, le 4 janvier 1723. Parrain : Jean Le Pers ; marraine : Marie Anne Bonenfant.'),
('g26','1726-06-02','C',18,'5ce73402-65c5-4cad-bb40-7a09023ec35d',95,'Baptême de Jean Joseph Gons, fils de Jacques Philippe Gons et de Marie Magdeleine Lecat, à Croix, le 2 juin 1726. Parrain : Jean Houzet ; marraine : Thérèse Delbecq.'),
('g29','1729-11-20','C',24,'60fcb1d7-e9b2-45fb-bd5f-730da8b89198',93,'Baptême de Marie Josèphe Gons, fille de Jacques Philippe Gons et de Marie Magdeleine Lecat (écrite « Descas »), à Croix, le 20 novembre 1729. Parrain : Pierre Antoine Gons ; marraine : Marguerite Jeanne Castel.'),
('g32','1732-11-18','C',30,'044b4ecf-9b3b-4fcf-a921-a0b968dd3f7e',96,'Baptême de Michel François Gons, fils de Jacques Philippe Gons et de Marie Magdeleine Lecat, à Croix, le 18 novembre 1732. Parrain : Gilles Gons ; marraine : Marie Josèphe Lecat.'),
('g36','1736-03-04','C',35,'8b714f35-f19c-4532-8ba9-a843d09f4686',97,'Baptême de Constance Gons, fille de Jacques Philippe Gons et de Marie Magdeleine Lecat, à Croix, le 4 mars 1736. Parrain : Michel Gons ; marraine : Marie Catherine Rousselle.')
) v(k,d,g,vue,uu,c,t) loop
 s:='Archives départementales du Nord, Croix, baptêmes, mariages et sépultures '||case r.g when 'L' then '1615-1792, 5 Mi 047 R 001' else '1719-1736, 1 Mi 305 R 001' end||', vue '||r.vue||' ; lu le 26 décembre 2026';
 a:=a||jsonb_build_object(r.k,jsonb_build_object('k','document','d',r.d,'t',r.t,'s',s,'u',b||case r.g when 'L' then 'svqz58n3xhp4/' else 'rtf89wg13c6n/' end||r.uu,'conf',r.c));
end loop;
create temp table z on commit drop as select * from (values
('selosse_ma','Martin Selosse','','avant le 31 août 1762','M',true,8,'Son nom est écrit « Selos » dans les actes d’avant 1724.','m12 b13 b16 b20 b24 c28 b29 m62','','selosse_mj13 selosse_mh16 selosse_ph20 selosse_at24 selosse_jb','','caby_mj'),
('caby_mj','Marie Jeanne Caby','','avant le 31 août 1762','F',true,8,'Son nom est aussi écrit « Cabis ».','m12 b13 b16 b20 b24 b29 m62','','selosse_mj13 selosse_mh16 selosse_ph20 selosse_at24 selosse_jb','','selosse_ma'),
('gons_jp','Jacques Philippe Gons','','avant le 31 août 1762','M',true,8,'Son nom est aussi écrit « Gonse » ou « Gonze ». Son mariage n’est pas à Croix entre 1712 et février 1719 ; les mois de mars à juillet 1719 manquent.','g20 g23 g26 c28 g29 g32 g36 m62','','gons_pa20 gons_jb23 gons_jj26 gons_mj29 gons_mf32 gons_cj','','lecat_mm'),
('lecat_mm','Marie Magdeleine Lecat','','avant le 31 août 1762','F',true,8,'','g20 g23 g26 g29 g32 g36 m62','','gons_pa20 gons_jb23 gons_jj26 gons_mj29 gons_mf32 gons_cj','','gons_jp'),
('selosse_mj13','Marie Josèphe Selosse','12 novembre 1713, Croix','','F',false,7,'','b13 c28','selosse_ma caby_mj','','selosse_mh16 selosse_ph20 selosse_at24 selosse_jb',''),
('selosse_mh16','Marie Hélène Selosse','21 juin 1716, Croix','','F',false,7,'','b16 c28','selosse_ma caby_mj','','selosse_mj13 selosse_ph20 selosse_at24 selosse_jb',''),
('selosse_ph20','Philippe Joseph Selosse','10 juin 1720, Croix','après le 31 août 1762','M',false,7,'','b20 c28 m62','selosse_ma caby_mj','','selosse_mj13 selosse_mh16 selosse_at24 selosse_jb',''),
('selosse_at24','Anne Thérèse Selosse','12 mai 1724, Croix','','F',false,7,'','b24','selosse_ma caby_mj','','selosse_mj13 selosse_mh16 selosse_ph20 selosse_jb',''),
('gons_pa20','Pierre Antoine Gons','15 avril 1720, Croix','','M',false,7,'','g20 c28','gons_jp lecat_mm','','gons_jb23 gons_jj26 gons_mj29 gons_mf32 gons_cj',''),
('gons_jb23','Jean Baptiste Gons','4 janvier 1723, Croix','','M',false,7,'','g23','gons_jp lecat_mm','','gons_pa20 gons_jj26 gons_mj29 gons_mf32 gons_cj',''),
('gons_jj26','Jean Joseph Gons','2 juin 1726, Croix','','M',false,7,'','g26','gons_jp lecat_mm','','gons_pa20 gons_jb23 gons_mj29 gons_mf32 gons_cj',''),
('gons_mj29','Marie Josèphe Gons','20 novembre 1729, Croix','','F',false,7,'','g29','gons_jp lecat_mm','','gons_pa20 gons_jb23 gons_jj26 gons_mf32 gons_cj',''),
('gons_mf32','Michel François Gons','18 novembre 1732, Croix','après le 31 août 1762','M',false,7,'','g32 m62','gons_jp lecat_mm','','gons_pa20 gons_jb23 gons_jj26 gons_mj29 gons_cj','')
) v(id,n,bi,de,sx,dir,gen,unc,arc,par,ch,sib,spl);
select nm||jsonb_object_agg(id,n) into nm from z;
create or replace function pg_temp.l(x text,nm jsonb) returns jsonb language sql as $f$ select coalesce(jsonb_agg(jsonb_build_object('id',i,'n',nm->>i) order by o),'[]') from regexp_split_to_table(x,' ') with ordinality t(i,o) where i<>'' $f$;
create or replace function pg_temp.ar(x text,a jsonb) returns jsonb language sql as $f$ select coalesce(jsonb_agg(a->i order by o),'[]') from regexp_split_to_table(x,' ') with ordinality t(i,o) $f$;
create or replace function pg_temp.sr(x text,a jsonb) returns jsonb language sql as $f$ select coalesce(jsonb_agg(jsonb_build_array(split_part(a->i->>'s',' ;',1),a->i->>'u') order by o),'[]') from regexp_split_to_table(x,' ') with ordinality t(i,o) $f$;
insert into persons (id,name,birth,death,note,spouse_text,spouses,parents,children,siblings,uncertain,sources,line,gen,direct,sex,job,archives,imp,anc,anecdote,decorations)
select id,n,bi,de,'','',pg_temp.l(spl,nm),pg_temp.l(par,nm),pg_temp.l(ch,nm),pg_temp.l(sib,nm),unc,pg_temp.sr(arc,a),'all',gen,dir,sx,'',pg_temp.ar(arc,a),false,case when dir then 'c' else '' end,'','[]' from z;
update persons set birth='8 janvier 1729, Croix',uncertain='Un fichier en ligne place son mariage à Roubaix le 26 août 1762 ; l’acte, lu, est à Croix, le 31 août. Date et lieu de décès inconnus.',parents=pg_temp.l('selosse_ma caby_mj',nm),siblings=pg_temp.l('selosse_mj13 selosse_mh16 selosse_ph20 selosse_at24',nm),archives=coalesce(archives,'[]')||pg_temp.ar('b29 m62',a),sources=coalesce(sources,'[]')||pg_temp.sr('b29 m62',a) where id='selosse_jb';
update persons set birth='4 mars 1736, Croix',uncertain='Un fichier en ligne place son mariage à Roubaix le 26 août 1762 ; l’acte, lu, est à Croix, le 31 août. Date et lieu de décès inconnus.',parents=pg_temp.l('gons_jp lecat_mm',nm),siblings=pg_temp.l('gons_pa20 gons_jb23 gons_jj26 gons_mj29 gons_mf32',nm),archives=coalesce(archives,'[]')||pg_temp.ar('g36 m62',a),sources=coalesce(sources,'[]')||pg_temp.sr('g36 m62',a) where id='gons_cj';
end $do$;
select id,name n,birth b,death d,uncertain unc,job,sources src,archives arc,line,gen,sex sx,direct,imp,anc,spouse_text sp,parents par,children ch,siblings sib,spouses spl,note,anecdote an,decorations dec,(select count(*) from persons) total,0 reste from persons where id in ('selosse_ma','caby_mj','gons_jp','lecat_mm','selosse_mj13','selosse_mh16','selosse_ph20','selosse_at24','gons_pa20','gons_jb23','gons_jj26','gons_mj29','gons_mf32','selosse_jb','gons_cj');
