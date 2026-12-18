-- Roman, 18 décembre 2026 : la moissonneuse de nuit passe à tout l'arbre (plus de limite à la génération 6).
select cron.alter_job(
  job_id := (select jobid from cron.job where jobname = 'moissonneuse-nuit'),
  command := $cmd$
  select net.http_post(
    url := 'https://xgtishsidyfykzddimfq.supabase.co/functions/v1/moissonneuse',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-region', 'eu-west-3',
      'x-jeton', (select decrypted_secret from vault.decrypted_secrets where name = 'moisson_jeton')
    ),
    body := '{"n": 6}'::jsonb,
    timeout_milliseconds := 140000
  );
  $cmd$
);
