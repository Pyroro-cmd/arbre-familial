// Importer une photo à partir de son adresse web : le serveur la télécharge et la dépose
// comme proposition, à valider ensuite comme les autres.
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX = 8 * 1024 * 1024;

const bad = (msg, status = 400) => Response.json({ error: msg }, { status });

export async function POST(req) {
  const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  let body;
  try { body = await req.json(); } catch (e) { return bad('Requête illisible.'); }
  const { url, person_id: pid, author, note } = body || {};
  let u;
  try { u = new URL(String(url)); } catch (e) { return bad("Ce n'est pas une adresse web valide."); }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return bad('Seules les adresses http et https sont acceptées.');
  if (/^(localhost|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1|0\.)/i.test(u.hostname)) return bad('Adresse non autorisée.');
  if (!pid || !/^[\w-]{1,80}$/.test(pid)) return bad('Personne inconnue.');
  const { data: person } = await sb.from('persons').select('id').eq('id', pid).maybeSingle();
  if (!person) return bad('Personne inconnue.');

  let res;
  try {
    res = await fetch(u, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'User-Agent': 'arbre-familial/1.0', Accept: 'image/*' } });
  } catch (e) {
    return bad("Impossible de télécharger l'image depuis ce site.", 502);
  }
  if (!res.ok) return bad(`Le site a refusé le téléchargement (erreur ${res.status}).`, 502);
  const type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!TYPES[type]) return bad("Ce lien ne mène pas à une image JPG, PNG ou WEBP. Ouvrez l'image seule, puis copiez son adresse.");
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX) return bad("L'image dépasse 8 Mo.");

  const path = `${pid}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${TYPES[type]}`;
  const up = await sb.storage.from('propositions').upload(path, buf, { contentType: type, upsert: false });
  if (up.error) return bad("Échec de l'envoi : " + up.error.message, 500);
  const src = `Source : ${u.href}`.slice(0, 500);
  const { error } = await sb.from('photo_proposals').insert({
    person_id: pid, path, author: author ? String(author).slice(0, 120) : null,
    note: [note && String(note).slice(0, 400), src].filter(Boolean).join('\n'),
  });
  if (error) return bad("Échec de l'envoi : " + error.message, 500);
  return Response.json({ ok: true, path });
}
