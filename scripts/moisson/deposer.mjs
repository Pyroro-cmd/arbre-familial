// Dépose une image d'archive sur la fiche d'une personne (appelé par GitHub Actions).
// Télécharge l'image, la réduit (WebP, 1600 px de large au plus), puis l'envoie à la fonction
// Supabase « deposer-document ». Variables : DEPOT_URL, DEPOT_JETON (secrets), et l'élément
// en JSON dans DEPOT_DEMANDE : { person_id, image_url, conf, attacher, nom, element: {k,t,s,u} }.
import sharp from 'sharp';

const { DEPOT_URL, DEPOT_JETON, DEPOT_DEMANDE } = process.env;
if (!DEPOT_URL || !DEPOT_JETON) throw new Error('DEPOT_URL ou DEPOT_JETON manquant (secrets GitHub).');
const d = JSON.parse(DEPOT_DEMANDE || '{}');

let image_b64 = null;
if (d.image_url) {
  const res = await fetch(d.image_url, { headers: { 'User-Agent': 'arbre-familial (site familial, une image)' } });
  if (!res.ok) throw new Error(`Téléchargement refusé : ${res.status}`);
  const brut = Buffer.from(await res.arrayBuffer());
  const webp = await sharp(brut).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
  console.log(`Image : ${brut.length} octets -> ${webp.length} octets (WebP)`);
  image_b64 = webp.toString('base64');
}

const r = await fetch(DEPOT_URL, {
  method: 'POST',
  // x-region : la fonction tourne à Paris ; depuis les États-Unis, certains sites d'archives ne répondent pas.
  headers: { 'Content-Type': 'application/json', 'x-jeton': DEPOT_JETON, 'x-region': 'eu-west-3' },
  body: JSON.stringify({ ...d, image_b64, type: 'image/webp' }),
});
const out = await r.text();
console.log(r.status, out);
if (!r.ok) process.exit(1);
