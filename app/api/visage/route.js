// Petites photos carrées, déjà cadrées sur le visage : la roue et les listes montrent des dizaines de portraits d'un coup, un téléphone ne doit
// pas charger les images entières (2 Mo ; ici environ 4 Ko chacune). ?u=adresse de l'image &v=x,y,r (visage, voir lib/photos.js) &t=côté en pixels.
// Seulement nos propres images : le stockage du site, les fichiers de /images/ et Wikimedia Commons.
import sharp from 'sharp';

export const runtime = 'nodejs';
const TAILLES = [96, 192, 384];

export async function GET(req) {
  const q = new URL(req.url), u = q.searchParams.get('u') || '', t = +q.searchParams.get('t') || 96;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const local = /^\/images\/[\w./%-]+$/.test(u) && !u.includes('..');
  const permis = local || (base && u.startsWith(base + '/storage/v1/object/public/')) || u.startsWith('https://upload.wikimedia.org/wikipedia/commons/');
  if (!permis || !TAILLES.includes(t)) return new Response('Image non acceptée', { status: 400 });
  try {
    const r = await fetch(local ? new URL(u, q.origin) : u, { headers: local ? { cookie: req.headers.get('cookie') || '' } : { 'User-Agent': 'ArbreFamilial/1.0 (https://github.com/Pyroro-cmd/arbre-familial)' }, cache: 'no-store' });
    if (!r.ok) return new Response('Image introuvable', { status: 404 });
    const im = sharp(Buffer.from(await r.arrayBuffer())).rotate();
    const { data, info: { width: W, height: H } } = await im.toBuffer({ resolveWithObject: true });
    const v = (q.searchParams.get('v') || '').split(',').map(Number), vu = v.length === 3 && v.every((x) => x > 0 && x <= 1);
    // même cadrage que `cadrage` et `borner` (lib/photos.js) : le visage au centre, sans sortir de l'image
    const c = Math.round(Math.min(W, H, vu ? 2 * v[2] * W : Infinity));
    const place = (x, cote) => Math.max(0, Math.min(cote - c, Math.round(x)));
    const left = place(vu ? v[0] * W - c / 2 : (W - c) / 2, W), top = place(vu ? v[1] * H - c / 2 : (H - c) * 0.2, H);
    const out = await sharp(data).extract({ left, top, width: c, height: c }).resize(t, t).flatten({ background: '#FFFFFF' }).jpeg({ quality: 80, mozjpeg: true }).toBuffer();
    return new Response(out, { headers: { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=2592000, s-maxage=31536000, immutable' } });
  } catch (e) {
    return new Response('Image illisible', { status: 422 });
  }
}
