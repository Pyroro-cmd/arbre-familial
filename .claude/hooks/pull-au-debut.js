// Rappel automatique pour Claude Code, au début de chaque message :
// récupère les dernières modifications de GitHub et prévient Claude si CLAUDE.md a changé.
const { execSync } = require('child_process');
const run = (cmd) => {
  try { return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); }
  catch (e) { return null; }
};

const avant = run('git rev-parse HEAD');
const pull = run('git pull --ff-only --quiet');
const apres = run('git rev-parse HEAD');

let msg;
if (pull === null) {
  msg = 'git pull automatique impossible (changements locaux ou pas de réseau). Fais git pull --rebase toi-même avant de travailler (règle 1 de CLAUDE.md).';
} else if (avant && apres && avant !== apres) {
  const claudeMd = run(`git diff --name-only ${avant} ${apres} -- CLAUDE.md`);
  msg = 'Nouvelles modifications récupérées depuis GitHub.' +
    (claudeMd ? ' CLAUDE.md a changé : relis « État actuel », « Décisions », « En cours » et le haut du « Journal » avant de répondre.' : '');
} else {
  msg = 'Dépôt à jour avec GitHub.';
}
process.stdout.write(msg + ' Rappel : à la fin de ta réponse, mets à jour CLAUDE.md puis commit et push sur main (règle 2).');
