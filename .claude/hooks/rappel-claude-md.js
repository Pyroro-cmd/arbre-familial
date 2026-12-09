// Rappel automatique pour Claude Code, à la fin de chaque réponse :
// 1. si des fichiers ont changé sans que CLAUDE.md soit mis à jour, Claude doit le faire ;
// 2. si des changements ne sont pas encore poussés sur GitHub, Claude doit les pousser.
const { execSync } = require('child_process');

let input = '';
process.stdin.on('data', (c) => (input += c));
process.stdin.on('end', () => {
  let data = {};
  try { data = JSON.parse(input || '{}'); } catch (e) {}
  if (data.stop_hook_active) process.exit(0); // déjà relancé une fois : on n'insiste pas

  const run = (cmd) => {
    try { return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
    catch (e) { return ''; }
  };
  const list = (s) => s.split('\n').map((x) => x.trim()).filter(Boolean);

  const pasCommite = new Set([
    ...list(run('git diff --name-only HEAD')),
    ...list(run('git ls-files --others --exclude-standard')),
  ]);
  const pasPousse = list(run('git log --oneline @{u}..HEAD'));
  const fichiersPasPousses = new Set(list(run('git diff --name-only @{u}...HEAD')));
  const tout = new Set([...pasCommite, ...fichiersPasPousses]);

  if (tout.size === 0 && pasPousse.length === 0) process.exit(0);

  const autres = [...tout].filter((f) => f !== 'CLAUDE.md');
  let reason = '';
  if (autres.length > 0 && !tout.has('CLAUDE.md')) {
    reason =
      'Des fichiers ont changé (' + autres.slice(0, 5).join(', ') + (autres.length > 5 ? '...' : '') +
      ') mais CLAUDE.md n\'a pas été mis à jour. Règle 2 de CLAUDE.md : ajoute une ligne au Journal ' +
      '(date, prénom, ce qui a changé), mets à jour État actuel si besoin, commite avec le code et pousse sur main.';
  } else if (pasCommite.size > 0) {
    reason = 'Des changements ne sont pas commités. Règle 2 de CLAUDE.md : commite le code et CLAUDE.md, puis pousse sur main.';
  } else if (pasPousse.length > 0) {
    reason = 'Des commits ne sont pas encore sur GitHub. Règle 2 de CLAUDE.md : fais git push (git pull --rebase avant si refusé).';
  }
  if (!reason) process.exit(0);
  process.stdout.write(JSON.stringify({ decision: 'block', reason }));
});
