// Fonction Supabase « moissonneuse » : cherche des images pour les prochaines personnes de la
// file (moisson_suivants : lignée directe proche, puis faits marquants, puis les autres), les
// range dans le compartiment public « documents » et les ajoute à la galerie (table « images »)
// avec un indice de confiance. Appelée la nuit par pg_cron, ou à la main pour un essai.
// Protégée par l'en-tête x-jeton (haché dans admin_config, clé « depot »).
// Sources de cette première version :
//   - Wikidata / Wikimedia Commons : portrait d'une personne connue (nom + année de naissance) ;
//   - Wikidata / Wikimedia Commons : image de son lieu de naissance et de décès (par coordonnées) ;
//   - Gallica : prêt mais coupé (GALLICA = false) : Gallica refuse les serveurs de Supabase
//     (403, 10 décembre 2026). Gallica se fait dans les discussions, avec le navigateur.
import { createClient } from 'npm:@supabase/supabase-js@2';

const GALLICA = false;
const UA = 'arbre-familial/1.0 (site familial ; https://github.com/Pyroro-cmd/arbre-familial)';
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const year = (s: string) => { const m = (s || '').match(/(\d{4})/); return m ? +m[1] : null; };
const sansAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slug = (s: string) => sansAccents(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const stripTags = (s: string) => (s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function get(url: string, accept = 'application/json') {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: accept }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw new Error(`${r.status} ${url.slice(0, 80)}`);
  return accept.includes('json') ? r.json() : r.text();
}

// Nom d'usage : premier prénom + nom de famille (avec sa particule)
function nomCourt(n: string) {
  const parts = n.replace(/«[^»]*»/g, ' ').replace(/\(.*?\)/g, ' ').trim().split(/\s+/);
  const particle = /^(van|de|du|des|der|le|la|d'|von|ten|ter|den)$/i;
  let i = parts.length - 1;
  while (i > 0 && particle.test(parts[i - 1])) i--;
  return { prenom: parts[0], nom: parts.slice(i).join(' '), court: `${parts[0]} ${parts.slice(i).join(' ')}` };
}
const lieuDe = (s: string) => {
  const i = (s || '').indexOf(',');
  return i < 0 ? null : s.slice(i + 1).trim();
};

// Infos d'un fichier Commons : vignette 1000 px, licence, auteur
async function commons(file: string) {
  const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1000&titles='
    + encodeURIComponent('File:' + file);
  const d: any = await get(u);
  const page: any = Object.values(d.query?.pages || {})[0];
  const ii = page?.imageinfo?.[0];
  if (!ii) return null;
  const m = ii.extmetadata || {};
  return {
    thumb: ii.thumburl || ii.url,
    page: ii.descriptionurl,
    licence: [stripTags(m.LicenseShortName?.value), stripTags(m.Artist?.value)].filter(Boolean).join(', ').slice(0, 200),
  };
}

async function telecharger(url: string) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'image/*' }, signal: AbortSignal.timeout(25000) });
  if (!r.ok) throw new Error(`image ${r.status}`);
  const type = (r.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(type)) throw new Error(`pas une image : ${type}`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes.length > 4 * 1024 * 1024) throw new Error('image trop lourde');
  return { bytes, type, ext: type === 'image/jpeg' ? 'jpg' : type.split('/')[1] };
}

// 1. Portrait d'une personne présente dans Wikidata (même nom et même année de naissance)
async function portraitWikidata(p: any) {
  const ne = year(p.birth);
  if (!ne) return [];
  const { court } = nomCourt(p.name);
  const s: any = await get(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=fr&type=item&limit=5&search=${encodeURIComponent(court)}`);
  const ids = (s.search || []).map((x: any) => x.id);
  if (!ids.length) return [];
  const e: any = await get(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&props=claims&ids=${ids.join('|')}`);
  const out = [];
  for (const id of ids) {
    const c = e.entities?.[id]?.claims || {};
    const humain = (c.P31 || []).some((x: any) => x.mainsnak?.datavalue?.value?.id === 'Q5');
    const t = c.P569?.[0]?.mainsnak?.datavalue?.value?.time;
    const img = c.P18?.[0]?.mainsnak?.datavalue?.value;
    if (!humain || !t || !img) continue;
    const ecart = Math.abs(+t.slice(1, 5) - ne);
    if (ecart > 1) continue;
    out.push({ kind: 'portrait', file: img, conf: ecart === 0 ? 85 : 65, legende: `Portrait (Wikidata ${id})`, wd: id });
    break;
  }
  return out;
}

// 2. Image d'un lieu (commune) par ses coordonnées : élément Wikidata de même nom à moins de 6 km
const lieuxFaits = new Map<string, any>();
async function imageLieu(sb: any, nomLieu: string) {
  const court = nomLieu.replace(/\s*\(.*?\)\s*/g, ' ').trim();
  if (lieuxFaits.has(court)) return lieuxFaits.get(court);
  let res: any = null;
  const { data: pl } = await sb.from('places').select('name,lat,lon').in('name', [nomLieu, court]).limit(1);
  if (pl && pl[0] && pl[0].lat != null) {
    const pt = `Point(${pl[0].lon} ${pl[0].lat})`;
    const q = `SELECT ?item ?img ?d WHERE {
      SERVICE wikibase:around { ?item wdt:P625 ?loc . bd:serviceParam wikibase:center "${pt}"^^geo:wktLiteral . bd:serviceParam wikibase:radius "6" . }
      ?item wdt:P18 ?img ; rdfs:label ?l . FILTER(lang(?l) = "fr" && lcase(str(?l)) = "${court.toLowerCase().replace(/"/g, '')}")
      BIND(geof:distance(?loc, "${pt}"^^geo:wktLiteral) AS ?d) } ORDER BY ?d LIMIT 1`;
    const r: any = await get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), 'application/sparql-results+json');
    const b = r.results?.bindings?.[0];
    if (b) res = { file: decodeURIComponent(b.img.value.split('/').pop()), wd: b.item.value.split('/').pop(), lieu: court };
  }
  lieuxFaits.set(court, res);
  return res;
}

// 3. Gallica : photographies et estampes dont le titre porte le nom (vie après 1840)
async function gallica(p: any) {
  const ne = year(p.birth), mort = year(p.death) || (ne ? ne + 80 : null);
  if (!ne || (mort && mort < 1850)) return [];
  const { prenom, nom } = nomCourt(p.name);
  const q = `(gallica all "${prenom} ${nom}") and (dc.type all "image")`;
  const xml = await get(`https://gallica.bnf.fr/SRU?operation=searchRetrieve&version=1.2&maximumRecords=5&query=${encodeURIComponent(q)}`, 'application/xml') as string;
  const out = [];
  for (const rec of xml.split('<srw:record>').slice(1)) {
    const titre = stripTags((rec.match(/<dc:title>([\s\S]*?)<\/dc:title>/) || [])[1] || '');
    const ark = (rec.match(/ark:\/12148\/[a-z0-9]+/i) || [])[0];
    const date = year((rec.match(/<dc:date>([\s\S]*?)<\/dc:date>/) || [])[1] || '');
    if (!ark || !titre) continue;
    const t = sansAccents(titre);
    if (!t.includes(sansAccents(prenom)) || !t.includes(sansAccents(nom))) continue;
    const dansSaVie = date && date >= ne && (!mort || date <= mort + 1);
    out.push({ kind: 'portrait', gallica: ark, conf: dansSaVie ? 55 : 35, legende: titre.slice(0, 200) });
    if (out.length >= 2) break;
  }
  return out;
}

async function ranger(sb: any, path: string, url: string) {
  const { data: deja } = await sb.storage.from('documents').list(path.split('/').slice(0, -1).join('/'), { search: path.split('/').pop() });
  if (deja && deja.length) return path;
  const im = await telecharger(url);
  const up = await sb.storage.from('documents').upload(path, im.bytes, { contentType: im.type, upsert: true });
  if (up.error) throw new Error(up.error.message);
  return path;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'POST seulement' }, 405);
  const sb = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
  const { data: ok } = await sb.rpc('depot_ok', { jeton: req.headers.get('x-jeton') || '' });
  if (ok !== true) return json({ error: 'Jeton refusé' }, 401);
  let b: any = {};
  try { b = await req.json(); } catch { /* corps vide : valeurs par défaut */ }
  const n = Math.max(1, Math.min(10, +b.n || 4));

  const { data: file, error } = await sb.rpc('moisson_suivants', { n, gen_max: b.gen_max ?? null });
  if (error) return json({ error: error.message }, 500);
  const ids = (file || []).map((x: any) => x.id);
  if (!ids.length) return json({ ok: true, fini: true, traites: [] });
  const { data: persons } = await sb.from('persons').select('id,name,birth,death').in('id', ids);

  const bilan = [];
  for (const p of persons || []) {
    const notes: any = { erreurs: [] };
    const trouvees: any[] = [];
    // portraits
    const sources: any[] = [['wikidata', portraitWikidata]];
    if (GALLICA) sources.push(['gallica', gallica]);
    for (const [nomSource, f] of sources) {
      try {
        for (const c of await (f as any)(p)) {
          if (c.file) {
            const info = await commons(c.file);
            if (!info) continue;
            const path = await ranger(sb, `${p.id}/portrait-${slug(c.file)}.jpg`, info.thumb);
            trouvees.push({ kind: 'portrait', path, legende: c.legende, source: 'Wikimedia Commons', licence: info.licence, url: info.page, conf: c.conf, details: { wikidata: c.wd } });
          } else if (c.gallica) {
            const path = await ranger(sb, `${p.id}/gallica-${slug(c.gallica)}.jpg`, `https://gallica.bnf.fr/iiif/${c.gallica}/f1/full/1000,/0/native.jpg`);
            trouvees.push({ kind: 'portrait', path, legende: c.legende, source: 'Gallica, BnF', licence: 'Source gallica.bnf.fr / BnF, usage non commercial', url: `https://gallica.bnf.fr/${c.gallica}`, conf: c.conf, details: {} });
          }
        }
      } catch (e) { notes.erreurs.push(`${nomSource} : ${String((e as Error).message || e)}`); }
      await pause(500);
    }
    // lieux de naissance et de décès
    for (const [quoi, champ] of [['naissance', p.birth], ['décès', p.death]] as const) {
      const l = lieuDe(champ);
      if (!l) continue;
      try {
        const li = await imageLieu(sb, l);
        if (!li) continue;
        const info = await commons(li.file);
        if (!info) continue;
        const path = await ranger(sb, `lieux/${slug(li.lieu)}.jpg`, info.thumb);
        if (trouvees.some((t) => t.path === path)) continue;
        trouvees.push({ kind: 'lieu', path, legende: `${li.lieu}, lieu de ${quoi}`, source: 'Wikimedia Commons', licence: info.licence, url: info.page, conf: 90, details: { wikidata: li.wd } });
      } catch (e) { notes.erreurs.push(`lieu ${l} : ${String((e as Error).message || e)}`); }
      await pause(300);
    }
    if (trouvees.length) {
      const rows = trouvees.slice(0, 4).map((t) => ({ person_id: p.id, ...t }));
      const { error: e2 } = await sb.from('images').upsert(rows, { onConflict: 'person_id,path', ignoreDuplicates: true });
      if (e2) notes.erreurs.push('images : ' + e2.message);
    }
    await sb.from('moisson_etat').upsert({ person_id: p.id, fait_le: new Date().toISOString(), trouve: Math.min(trouvees.length, 4), notes });
    bilan.push({ id: p.id, nom: p.name, trouve: trouvees.map((t) => `${t.kind} (${t.conf})`), erreurs: notes.erreurs });
  }
  return json({ ok: true, traites: bilan });
});
