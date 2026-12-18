-- 18 décembre 2026 (Roman) : lien Léonore cassé de Josse Benjamin Lepoutre.
-- À appliquer avec le connecteur Supabase (pas encore appliqué : connecteur absent ce jour-là).
update persons
set archives = replace(archives::text, 'notice/L1599013', 'notice/230760')::jsonb
where id = 'pf73_sib1' and archives::text like '%notice/L1599013%';
