// Souvenirs de famille (table « souvenirs ») : lecture et création. La table n'est pas lisible directement ;
// les fonctions de la base vérifient le jeton du code d'accès, gardé dans le témoin (cookie) « acces ».
import { cookies } from 'next/headers';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const base = () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, { auth: { persistSession: false } });
const jeton = () => cookies().get('acces')?.value || '';
const bad = (msg, status = 400) => Response.json({ error: msg }, { status });
const court = (v, n) => (v == null ? null : String(v).slice(0, n));

export async function GET(req) {
  const personne = new URL(req.url).searchParams.get('p') || '';
  if (!/^[\w-]{1,80}$/.test(personne)) return bad('Personne inconnue.');
  const { data, error } = await base().rpc('souvenirs_de', { jeton: jeton(), personne });
  if (error) return bad(error.message, error.message.includes('refusé') ? 401 : 502);
  return Response.json({ souvenirs: data || [] }, { headers: { 'cache-control': 'private, no-store' } });
}

export async function POST(req) {
  let b;
  try { b = await req.json(); } catch (e) { return bad('Demande illisible.'); }
  if (b.action === 'confirmer') {
    if (!/^[0-9a-f-]{36}$/.test(b.id || '')) return bad('Souvenir inconnu.');
    const { data, error } = await base().rpc('souvenir_confirmer', { jeton: jeton(), souvenir: b.id });
    if (error || !data) return bad("Le fichier n'est pas arrivé. Réessayez.", 502);
    return Response.json({ ok: true });
  }
  const { data, error } = await base().rpc('souvenir_creer', {
    jeton: jeton(), personne: court(b.personne, 80) || '', genre: court(b.genre, 20) || '', titre: court(b.titre, 200), texte: court(b.texte, 20000),
    auteur: court(b.auteur, 120), fichier: court(b.fichier, 200), type_mime: court(b.mime, 120), duree: Number.isFinite(b.duree) ? Math.round(b.duree) : null,
  });
  if (error) return bad(error.message, error.message.includes('Accès') ? 401 : 400);
  const [r] = data || [];
  return Response.json({ id: r.id, chemin: r.chemin });
}
