-- Applique un lot (scripts/archives/<sujet>-lot.json) lu par la base sur GitHub. Il AJOUTE aux listes, sans écraser ce que l'autre a écrit.
-- 1) select net.http_get('https://raw.githubusercontent.com/Pyroro-cmd/arbre-familial/<commit>/scripts/archives/<sujet>-lot.json');
-- 2) select id,status_code,md5(content) from net._http_response order by id desc limit 1;   (md5 attendu : dans <sujet>.sql)
-- 3) cette requête, avec le numéro de la réponse à la place de :reponse
do $lot$
declare j jsonb := (select content::jsonb from net._http_response where id = :reponse); c text;
begin
  insert into persons (id,name,birth,death,note,spouse_text,spouses,parents,children,siblings,uncertain,sources,line,gen,direct,sex,job,archives,imp,anc,anecdote,decorations)
  select id,name,birth,death,note,spouse_text,'[]','[]','[]','[]',uncertain,'[]',line,gen,direct,sex,job,'[]',false,anc,'','[]'
  from jsonb_to_recordset(j->'new') as x(id text,name text,birth text,death text,note text,spouse_text text,uncertain text,line text,gen int,direct boolean,sex text,job text,anc text);
  foreach c in array array['birth','death','uncertain','note','job','spouse_text'] loop
    execute format('update persons p set %1$I = u->%1$L->>''apres'' from jsonb_array_elements($1->''upd'') u where u ? %1$L and p.id = u->>''id'' and coalesce(p.%1$I,'''') = u->%1$L->>''avant''', c) using j;
  end loop;
  foreach c in array array['parents','children','siblings','spouses'] loop
    execute format('with a as (select r.v->>''id'' id, jsonb_agg(jsonb_build_object(''n'',r.v->>''n'',''id'',r.v->>''b'') order by r.o) l from jsonb_array_elements($1->''rel''->%1$L) with ordinality r(v,o) join persons p on p.id = r.v->>''id'' where not coalesce(p.%1$I,''[]'') @> jsonb_build_array(jsonb_build_object(''id'',r.v->>''b'')) group by 1) update persons p set %1$I = coalesce(p.%1$I,''[]'') || a.l from a where a.id = p.id', c) using j;
  end loop;
  update persons p set archives = replace(p.archives::text, trim(both '"' from (r->'avant')::text), trim(both '"' from (r->'apres')::text))::jsonb
  from jsonb_array_elements(j->'rep') r where r->'ids' ? p.id;
  with a as (select i.id, jsonb_agg(e.v->'x' order by e.o) l from jsonb_array_elements(j->'acts') with ordinality e(v,o), jsonb_array_elements_text(e.v->'ids') i(id) join persons p on p.id = i.id
    where not coalesce(p.archives,'[]') @> jsonb_build_array(jsonb_build_object('u',e.v->'x'->'u','t',e.v->'x'->'t')) group by 1)
  update persons p set archives = coalesce(p.archives,'[]') || a.l from a where a.id = p.id;
end $lot$;
