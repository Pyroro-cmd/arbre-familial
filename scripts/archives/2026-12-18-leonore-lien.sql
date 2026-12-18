-- 18 décembre 2026 (Roman) : lien Léonore cassé de Josse Benjamin Lepoutre.
-- Appliqué le 18 décembre 2026 (2e discussion de Roman, connecteur Supabase branché).
update persons
set archives = replace(archives::text, 'notice/L1599013', 'notice/230760')::jsonb
where id = 'pf73_sib1' and archives::text like '%notice/L1599013%';
