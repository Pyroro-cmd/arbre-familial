// Fonction Supabase « deposer-document » : reçoit une image d'archive (déjà réduite, en base64,
// ou une adresse web qu'elle télécharge elle-même) et un élément « Archives et faits ». Elle
// range l'image dans le compartiment public « documents », ajoute l'élément à la fiche (avec
// son indice de confiance) et le note dans « trouvailles ». Avec « galerie » ({ kind, legende,
// licence, url }) et sans élément, l'image va seulement dans la galerie (table « images »). Protégée par un jeton (en-tête
// x-jeton) dont seul le haché est gardé, dans admin_config (clé « depot », fonction depot_ok).
// La clé serveur SUPABASE_SERVICE_ROLE_KEY est fournie par Supabase et ne sort jamais d'ici.
import { createClient } from 'npm:@supabase/supabase-js@2';

const KINDS = ['fonction', 'titre', 'fait', 'oeuvre', 'document', 'verifier'];
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST seulement' }, 405);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });
  const { data: ok } = await sb.rpc('depot_ok', { jeton: req.headers.get('x-jeton') || '' });
  if (ok !== true) return json({ error: 'Jeton refusé' }, 401);

  let b: any;
  try { b = await req.json(); } catch { return json({ error: 'Requête illisible' }, 400); }
  const pid = String(b.person_id || '');
  const el = b.element || {};
  if (!/^[\w-]{1,80}$/.test(pid)) return json({ error: 'Personne inconnue' }, 400);
  const gal = b.galerie || null;
  if (!gal && (!KINDS.includes(el.k) || !el.t || !el.s)) return json({ error: 'Élément incomplet (k, t, s)' }, 400);
  if (gal && !['photo', 'portrait', 'document', 'signature', 'lieu', 'metier'].includes(gal.kind)) return json({ error: 'Sorte d\'image inconnue' }, 400);
  const conf = Math.max(0, Math.min(100, Math.round(Number(b.conf ?? 50))));

  const { data: person, error: e1 } = await sb.from('persons').select('id, archives').eq('id', pid).maybeSingle();
  if (e1) return json({ error: e1.message }, 500);
  if (!person) return json({ error: 'Personne inconnue' }, 404);

  // 1. image (facultative)
  let path: string | null = null;
  let bytes: Uint8Array | null = null;
  let type = String(b.type || 'image/webp');
  if (b.image_b64) {
    bytes = Uint8Array.from(atob(b.image_b64), (c) => c.charCodeAt(0));
  } else if (b.image_url) {
    const res = await fetch(String(b.image_url), {
      headers: { 'User-Agent': 'arbre-familial (site familial, une image à la fois)', Accept: 'image/*' },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) return json({ error: `Téléchargement refusé : ${res.status}` }, 502);
    type = (res.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) return json({ error: `Pas une image : ${type}` }, 400);
    bytes = new Uint8Array(await res.arrayBuffer());
  }
  if (bytes) {
    if (bytes.length > 5 * 1024 * 1024) return json({ error: 'Image trop lourde (5 Mo au plus)' }, 400);
    const ext = type === 'image/jpeg' ? 'jpg' : type.split('/')[1];
    const nom = String(b.nom || `${Date.now()}`).replace(/\.[a-z]+$/i, '').replace(/[^\w-]/g, '_').slice(0, 120) + '.' + ext;
    path = `${pid}/${nom}`;
    const up = await sb.storage.from('documents').upload(path, bytes, { contentType: type, upsert: true });
    if (up.error) return json({ error: up.error.message }, 500);
  }

  // 2 bis. galerie seule
  if (gal) {
    if (!path) return json({ error: 'Image manquante' }, 400);
    const { error: eg } = await sb.from('images').upsert({
      person_id: pid, path, kind: gal.kind, legende: gal.legende || null, source: gal.source || 'Geneanet',
      licence: gal.licence || null, url: gal.url || null, conf, details: b.details || {},
    }, { onConflict: 'person_id,path' });
    if (eg) return json({ error: eg.message }, 500);
    await sb.from('trouvailles').insert({
      person_id: pid, source: gal.source || 'Geneanet', kind: gal.kind, titre: b.titre || null,
      texte: gal.legende || null, url: gal.url || null, img: path, conf, details: b.details || {},
    });
    if (!el.k) return json({ ok: true, path, galerie: true });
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
