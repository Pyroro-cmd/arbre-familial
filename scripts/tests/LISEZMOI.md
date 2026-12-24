# Tests du site

Ils ouvrent le site dans le moteur de Safari (`webkit`) et de Chrome (`chromium`) et font ce que ferait la famille. Tous les envois sont
simulés : rien n'est écrit dans la base.

1. `pip install playwright`, `python3 -m playwright install webkit chromium`, puis `python3 -m playwright install-deps webkit` (Linux).
2. Copier le site dans un autre dossier **sans `middleware.js`** (sinon la page du code s'affiche), avec `.env.local`, puis
   `npx next build` et `npx next start -p 3111`.
3. `mkdir -p /tmp/vues`, et pour `audit.py` : `npm i axe-core`, puis copier `node_modules/axe-core/axe.min.js` dans `/tmp/`.
4. `python3 parcours.py webkit` (ou `chromium` ; un nom de parcours en plus pour n'en lancer qu'un), `python3 audit.py webkit se,iphone13`,
   `python3 hasard.py webkit 1 120` (graine, secondes), `python3 pannes.py`.
5. `python3 glisse.py` : les gestes du doigt (pousser, tirer, balayer), dans Chrome seulement.
