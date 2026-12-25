// Fonction Supabase « apercus » : prépare l'aperçu des liens d'« Archives et faits ». Pour chaque lien vers une page de registre
// d'un site qui laisse montrer ses images, elle demande la page déjà réduite (480 et 1 400 points de large), la range dans le
// compartiment public « documents » (apercus/<clé>-p.jpg et -g.jpg) et le note dans la table « apercus ».
// Appelée la nuit par pg_cron (apercus-nuit), ou à la main. Protégée par x-jeton (haché dans admin_config, fonction depot_ok).
// Une demande à la fois, avec une pause. Un site qui refuse n'est pas contourné : le lien garde son aperçu dessiné.
import { createClient } from 'npm:@supabase/supabase-js@2';

const UA = 'arbre-familial/1.0 (site familial ; https://github.com/Pyroro-cmd/arbre-familial)';
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

// La même clé que dans lib/liens.js (cyrb53, en base 36).
function cleLien(s: string) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

async function demander(url: string, accept: string) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, signal: AbortSignal.timeout(45000) });
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 160)}`);
  return r;
}
async function image(url: string) {
  const r = await demander(url, 'image/*');
  const type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (type !== 'image/jpeg') throw new Error(`Pas une image : ${type} ${url.slice(0, 160)}`);
  const o = new Uint8Array(await r.arrayBuffer());
  if (o.length > 3 * 1024 * 1024) throw new Error('Image trop lourde');
  return o;
}

const LENTS = /finistere|haute-saone|morbihan|yonne|bordeaux/; // ces sites demandent d'aller doucement (erreur 429)
type Page = { l: number; h: number; taille: (l: number) => string };

// Où est l'image d'un lien ? null : ce lien ne mène pas à une page précise.
// registre : le dernier manifeste lu ; il sert souvent plusieurs liens de suite.
async function trouver(u: string, registre: { a?: string; m?: any }): Promise<Page | null> {
  const a = new URL(u);
  // Archives dont le registre donne la liste de ses pages (« manifeste ») : Seine-Maritime, Finistère, Bordeaux, Yonne, Haute-Saône, Morbihan
  let m = u.match(/^(https:\/\/[^/]+\/ark:\/\d+\/[^/]+)\/(?:dao|daogrp|daoloc)\/(\d+)\/(\d+)(?:$|[?#/])/);
  if (m) {
    if (registre.a !== m[1]) {
      const j = await (await demander(m[1] + '/manifest', 'application/json')).json();
      Object.assign(registre, { a: m[1], m: j });
      await pause(LENTS.test(a.hostname) ? 5000 : 1200);
    }
    const pages = (registre.m.sequences || []).flatMap((s: any) => s.canvases || []);
    const p = pages.find((c: any) => String(c['@id']).endsWith(`/canvas/${m![2]}/${m![3]}`));
    const r = p?.images?.[0]?.resource, s = r?.service?.['@id'];
    if (!s) throw new Error(`Page ${m[3]} absente du registre (${pages.length} pages)`);
    return { l: r.width, h: r.height, taille: (l) => `${s}/full/${l},/0/default.jpg` };
  }
  // une adresse d'image entière (Archives de Paris, quelques liens de Seine-Maritime)
  m = u.match(/^(https:\/\/.+)\/full\/full\/0\/default\.jpg$/);
  if (m) {
    let l = 0, h = 0;
    try { const i = await (await demander(m[1] + '/info.json', 'application/json')).json(); l = i.width || 0; h = i.height || 0; } catch { /* la taille n'est pas indispensable */ }
    const base = m[1];
    return { l, h, taille: (x) => `${base}/full/${x},/0/default.jpg` };
  }
  // Côtes-d'Armor : la page de consultation contient l'adresse de la miniature
  if (a.hostname === 'sallevirtuelle.cotesdarmor.fr') {
    if (/\.jpg$/i.test(a.pathname)) return { l: 0, h: 0, taille: () => u };
    const t = await (await demander(u, 'text/html')).text();
    const x = [...t.matchAll(/["'(=]([^"'()=\s<>]+\.jpe?g[^"'()\s<>]*)/gi)].map((y) => y[1]);
    const v = x.find((y) => /\/tn/i.test(y)) || x.find((y) => /FRAD022/i.test(y));
    if (!v) throw new Error('Adresse introuvable : ' + (x.slice(0, 6).join(' ; ') || t.replace(/<script[\s\S]*?<\/script>/g, '').replace(/\s+/g, ' ').slice(0, 900)));
    const g = new URL(v.replace('/tn/tn', '/'), u).href;
    return { l: 0, h: 0, taille: () => g };
  }
  // un fichier de Commons (images libres)
  if (a.hostname === 'commons.wikimedia.org') {
    const d: any = await (await demander(`https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|size&iiurlwidth=960&titles=${encodeURIComponent(decodeURIComponent(a.pathname.replace('/wiki/', '')))}`, 'application/json')).json();
    const i = (Object.values(d.query?.pages || {})[0] as any)?.imageinfo?.[0];
    if (!i?.thumburl) return null;
    return { l: i.thumbwidth, h: i.thumbheight, taille: () => i.thumburl };
  }
  // Wikipédia : l'image principale de la page, seulement si elle est sur Commons (libre)
  if (/\.wikipedia\.org$/.test(a.hostname)) {
    const titre = decodeURIComponent(a.pathname.replace('/wiki/', ''));
    const d: any = await (await demander(`https://${a.hostname}/w/api.php?action=query&format=json&redirects=1&prop=pageimages&piprop=thumbnail|original&pithumbsize=960&pilicense=free&titles=${encodeURIComponent(titre)}`, 'application/json')).json();
    const p: any = Object.values(d.query?.pages || {})[0], t = p?.thumbnail?.source?.split('?')[0];
    if (!t || !/\/wikipedia\/commons\//.test(t) || !/\.jpe?g$/i.test(t)) return null;
    return { l: p.thumbnail.width, h: p.thumbnail.height, taille: () => t };
  }
  return null;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST seulement' }, 405);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: ok } = await sb.rpc('depot_ok', { jeton: req.headers.get('x-jeton') || '' });
  if (ok !== true) return json({ error: 'Jeton refusé' }, 401);
  let b: any = {};
  try { b = await req.json(); } catch { /* sans réglage */ }
  const { data: liste, error } = await sb.rpc('apercus_suivants', { n: Math.max(1, Math.min(25, Number(b.n) || 10)), site: b.site || null });
  if (error) return json({ error: error.message }, 500);
  const debut = Date.now(), registre = {}, bilan: Record<string, number> = {}, refus = new Map<string, number>();
  for (const { u, essais } of liste || []) {
    if (Date.now() - debut > 110000) break;
    const hote = new URL(u).hostname, cle = cleLien(u);
    if ((refus.get(hote) || 0) >= 2) continue; // deux refus de suite : on laisse ce site tranquille jusqu'à la prochaine fois
    const ligne: Record<string, unknown> = { cle, u, essais: essais + 1, erreur: null, maj: new Date().toISOString() };
    try {
      const p = await trouver(u, registre);
      if (!p) ligne.etat = 'sans_image';
      else {
        const tailles: [string, number][] = [['p', 480], ['g', 1400]];
        let avant = '', octets: Uint8Array | null = null;
        for (const [nom, l] of tailles) {
          const url = p.taille(p.l ? Math.min(l, p.l) : l);
          if (url !== avant) { octets = await image(url); avant = url; await pause(LENTS.test(hote) ? 3000 : 900); }
          const up = await sb.storage.from('documents').upload(`apercus/${cle}-${nom}.jpg`, octets!, { contentType: 'image/jpeg', upsert: true, cacheControl: '31536000' });
          if (up.error) throw new Error(up.error.message);
        }
        Object.assign(ligne, { etat: 'ok', l: p.l || null, h: p.h || null });
      }
      refus.delete(hote);
    } catch (e) {
      ligne.etat = 'erreur'; ligne.erreur = String((e as Error).message || e).slice(0, 1000);
      if (/^429|timed out/.test(String(ligne.erreur))) { ligne.essais = essais; refus.set(hote, 9); } // « trop vite » ou site en panne : ce n'est pas un échec, on reviendra une autre nuit
      refus.set(hote, (refus.get(hote) || 0) + 1);
      await pause(1500);
    }
    await sb.from('apercus').upsert(ligne);
    bilan[ligne.etat as string] = (bilan[ligne.etat as string] || 0) + 1;
  }
  return json({ ok: true, bilan });
});
