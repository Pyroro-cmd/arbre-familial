// Fonction Supabase « deposer-document » : reçoit une image d'archive déjà réduite (WebP, en
// base64) et un élément « Archives et faits », range l'image dans le compartiment public
// « documents », ajoute l'élément à la fiche (avec son indice de confiance) et le note dans
// « trouvailles ». Appelée par la moissonneuse (GitHub Actions). Protégée par le jeton
// DEPOT_JETON (secret de la fonction et secret GitHub, jamais dans le dépôt). La clé serveur
// SUPABASE_SERVICE_ROLE_KEY est fournie par Supabase et ne sort jamais d'ici.
import { createClient } from 'npm:@supabase/supabase-js@2';

const KINDS = ['fonction', 'titre', 'fait', 'oeuvre', 'document', 'verifier'];
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST seulement' }, 405);
  const jeton = Deno.env.get('DEPOT_JETON');
  if (!jeton || req.headers.get('x-jeton') !== jeton) return json({ error: 'Jeton refusé' }, 401);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: 'Requête illisible' }, 400); }
  const pid = String(b.person_id || '');
  const el = b.element || {};
  if (!/^[\w-]{1,80}$/.test(pid)) return json({ error: 'Personne inconnue' }, 400);
  if (!KINDS.includes(el.k) || !el.t || !el.s) return json({ error: 'Élément incomplet (k, t, s)' }, 400);
  const conf = Math.max(0, Math.min(100, Math.round(Number(b.conf ?? 50))));

  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { data: person, error: e1 } = await sb.from('persons').select('id, archives').eq('id', pid).maybeSingle();
  if (e1) return json({ error: e1.message }, 500);
  if (!person) return json({ error: 'Personne inconnue' }, 404);

  // 1. image (facultative)
  let path: string | null = null;
  if (b.image_b64) {
    const bytes = Uint8Array.from(atob(b.image_b64), (c) => c.charCodeAt(0));
    if (bytes.length > 5 * 1024 * 1024) return json({ error: 'Image trop lourde (5 Mo au plus)' }, 400);
    const nom = String(b.nom || `${Date.now()}.webp`).replace(/[^\w.-]/g, '_').slice(0, 120);
    path = `${pid}/${nom}`;
    const up = await sb.storage.from('documents').upload(path, bytes, {
      contentType: b.type || 'image/webp', upsert: true,
    });
    if (up.error) return json({ error: up.error.message }, 500);
  }

  // 2. élément sur la fiche : on complète celui qui a le même lien si demandé, sinon on ajoute
  const arc: any[] = Array.isArray(person.archives) ? person.archives : [];
  const item = { k: el.k, t: String(el.t), s: String(el.s), ...(el.u ? { u: String(el.u) } : {}), ...(path ? { img: path } : {}), conf };
  let i = b.attacher && el.u ? arc.findIndex((a) => a.u === el.u && a.k === el.k) : -1;
  if (i >= 0) arc[i] = { ...arc[i], ...(path ? { img: path } : {}), conf };
  else if (!arc.some((a) => a.t === item.t && a.s === item.s)) { arc.push(item); i = arc.length - 1; }
  const { error: e2 } = await sb.from('persons').update({ archives: arc, updated_at: new Date().toISOString() }).eq('id', pid);
  if (e2) return json({ error: e2.message }, 500);

  // 3. journal
  await sb.from('trouvailles').insert({
    person_id: pid, source: item.s, kind: item.k, titre: b.titre || null, texte: item.t,
    url: item.u || null, img: path, conf, details: b.details || {},
  });
  return json({ ok: true, path, rang: i });
});
