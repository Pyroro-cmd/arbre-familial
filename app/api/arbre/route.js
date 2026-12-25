// Données de l'arbre lues dans Supabase (mises en cache 2 minutes).
import { createClient } from '@supabase/supabase-js';
import { alleger } from '@/lib/transport';

export const revalidate = 120;

async function all(sb, table, cols, order) {
  const out = [];
  for (let from = 0; ; from += 1000) {
    let q = sb.from(table).select(cols).range(from, from + 999);
    if (order) q = q.order(order);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...data);
    if (data.length < 1000) break;
  }
  return out;
}

export async function GET() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return Response.json({ error: 'Supabase non configuré' }, { status: 503 });
  const sb = createClient(url, key, { auth: { persistSession: false } });
  try {
    const [persons, places, events, moves, notices, assets, images, apercus] = await Promise.all([
      all(sb, 'persons', '*', 'id'),
      all(sb, 'places', '*', 'name'),
      all(sb, 'events', '*', 'id'),
      all(sb, 'moves', '*', 'id'),
      all(sb, 'notices', 'ord,data', 'ord'),
      all(sb, 'site_assets', 'key,value', 'key'),
      all(sb, 'images', 'id,person_id,path,kind,legende,source,licence,url,conf,visage:details->visage', 'id').catch(() => []),
      all(sb, 'apercus', 'cle,etat', 'cle').catch(() => []), // aperçus des liens d'« Archives et faits » (fonction « apercus »)
    ]);
    // galerie d'images par personne (table « images », remplie par la moissonneuse)
    const imgs = {};
    for (const im of images) (imgs[im.person_id] = imgs[im.person_id] || []).push(
      { id: im.id, path: im.path, k: im.kind, t: im.legende || '', s: im.source, l: im.licence || '', u: im.url || '', conf: im.conf, ...(im.visage ? { v: im.visage } : {}) });
    const people = {};
    for (const r of persons) {
      people[r.id] = {
        n: r.name, b: r.birth || '', d: r.death || '', note: r.note || '', sp: r.spouse_text || '',
        spl: r.spouses || [], par: r.parents || [], ch: r.children || [], sib: r.siblings || [],
        unc: r.uncertain || '', src: r.sources || [], line: r.line, gen: r.gen, direct: r.direct, an: r.anecdote || '',
        imp: r.imp, sx: r.sex, dec: r.decorations || [], job: r.job || '', anc: r.anc || '', photo: r.photo_url || null, arc: r.archives || [], imgs: imgs[r.id] || [],
      };
    }
    // seulement les régions : la frise, la constellation et les familles alliées sont lues dans public/data (App.js)
    const A = Object.fromEntries(assets.map((a) => [a.key, a.value]));
    const geo = {
      places: Object.fromEntries(places.map((p) => [p.name, [p.lat, p.lon, p.country, p.extra || '']])),
      ev: events.map((e) => ({ y: e.year, a: e.approx, t: e.type, pl: e.place, ids: e.person_ids || [], line: e.line, txt: e.txt || '' })),
      moves: moves.map((m) => ({ f: m.from_place, to: m.to_place, y0: m.year0, y: m.year, id: m.person_id, par: m.parent_id, line: m.line, k: m.kind })),
      regions: A.regions || [],
    };
    return Response.json({ ...alleger(people), geo, notices: notices.map((n) => n.data), apercus: apercus.filter((x) => x.etat === 'ok').map((x) => x.cle), source: 'supabase' });
  } catch (e) {
    return Response.json({ error: String(e.message || e) }, { status: 502 });
  }
}
