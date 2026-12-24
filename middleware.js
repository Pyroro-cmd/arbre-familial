// Porte d'entrée du site : un code d'accès est demandé avant toute page ou donnée.
// Le code n'est pas dans le dépôt : la base le vérifie (fonction acces_jeton) et rend un
// jeton signé, gardé un an dans un témoin (cookie). À chaque visite, le jeton est revérifié
// (fonction acces_ok), avec une petite mémoire pour ne pas interroger la base à chaque fichier.
import { NextResponse } from 'next/server';

const COOKIE = 'acces';
const UN_AN = 60 * 60 * 24 * 365;
const valides = new Map(); // jeton -> heure d'expiration de la mémoire

async function rpc(fn, args) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const r = await fetch(`${url}/rest/v1/rpc/${fn}`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    cache: 'no-store',
  });
  if (!r.ok) throw new Error(`rpc ${fn} : ${r.status}`);
  return r.json();
}

async function jetonValide(jeton) {
  if (!jeton || !/^[0-9a-f]{64}$/.test(jeton)) return false;
  const t = valides.get(jeton);
  if (t && t > Date.now()) return true;
  const ok = (await rpc('acces_ok', { jeton })) === true;
  if (ok) valides.set(jeton, Date.now() + 10 * 60 * 1000);
  return ok;
}

function suiteSure(s) {
  return typeof s === 'string' && s.startsWith('/') && !s.startsWith('//') && !s.startsWith('/acces') ? s : '/';
}

function echappe(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function pageCode(suite, message, status = 401) {
  const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Arbre de Carole et Olivier</title>
<style>
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;
    font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;background:#E3C577;color:#1B2A32}
  form{background:#fff;border-radius:24px;padding:32px 28px;
    box-sizing:border-box;width:min(396px,92vw);box-shadow:0 10px 28px rgba(27,42,50,.14);text-align:center}
  h1{font-size:1.5rem;font-weight:800;letter-spacing:-.02em;margin:0 0 6px}
  p{margin:0 0 18px;font-size:.95rem;color:#566872}
  .voir{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;margin-top:4px;font-size:.95rem;color:#566872}
  .voir input{width:20px;height:20px;margin:0;accent-color:#4F9B8F}
  input[name=code]{width:100%;box-sizing:border-box;font:inherit;font-size:1.05rem;padding:13px 16px;
    border:0;background:#EDF2F4;border-radius:999px;text-align:center}
  input[name=code]:focus{outline:3px solid #4F9B8F;outline-offset:2px}
  button{margin-top:14px;width:100%;font:inherit;font-size:1rem;padding:13px;border:0;
    border-radius:999px;background:#2E4552;color:#fff;font-weight:600;cursor:pointer}
  .err{color:#A5341A;margin:12px 0 0;font-size:.9rem}
</style></head>
<body>
<form method="post" action="/acces">
  <img src="/icon.png" alt="" width="88" height="88">
  <h1>Arbre de Carole et Olivier</h1>
  <p>Ce site est réservé à la famille. Entrez le code d'accès. Vous ne l'avez pas ? Demandez-le à la personne qui vous a envoyé le lien.</p>
  <input type="hidden" name="suite" value="${echappe(suite)}">
  <input name="code" type="password" autocomplete="current-password" autofocus required aria-label="Code d'accès">
  <label class="voir"><input type="checkbox" onchange="code.type=this.checked?'text':'password'"> Voir ce que j'écris</label>
  <button type="submit">Entrer</button>
  ${message ? `<p class="err">${echappe(message)}</p>` : ''}
</form>
<script>/* un lien vers une personne ou un récit : on y arrive après le code (la fin de l'adresse, après #, n'est pas envoyée au site) */
var f = document.forms[0], code = f.elements.code; if (location.hash) f.elements.suite.value += location.hash;</script>
</body></html>`;
  return new NextResponse(html, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  });
}

export async function middleware(req) {
  const { pathname, search } = req.nextUrl;

  // Envoi du code
  if (pathname === '/acces') {
    if (req.method !== 'POST') return pageCode(suiteSure(req.nextUrl.searchParams.get('suite')), '', 200);
    let code = '', suite = '/';
    try {
      const f = await req.formData();
      code = String(f.get('code') || '');
      suite = suiteSure(String(f.get('suite') || '/'));
    } catch { /* formulaire vide */ }
    let jeton = null;
    try { jeton = await rpc('acces_jeton', { code }); } catch {
      return pageCode(suite, 'Le site ne répond pas pour le moment. Réessayez dans un instant.', 503);
    }
    if (!jeton) return pageCode(suite, 'Ce code ne convient pas.');
    const res = NextResponse.redirect(new URL(suite, req.url), 303);
    res.cookies.set(COOKIE, jeton, { httpOnly: true, secure: true, sameSite: 'lax', path: '/', maxAge: UN_AN });
    return res;
  }

  // Toutes les autres adresses : le jeton doit être valide
  let ok = false;
  try { ok = await jetonValide(req.cookies.get(COOKIE)?.value); } catch {
    return pageCode(pathname + search, 'Le site ne répond pas pour le moment. Réessayez dans un instant.', 503);
  }
  if (ok) return NextResponse.next();

  if (pathname.startsWith('/api/') || pathname.startsWith('/data/')) {
    return NextResponse.json({ error: 'Code d’accès requis' }, { status: 401 });
  }
  return pageCode(pathname + search, '');
}

export const config = {
  // tout sauf les fichiers techniques de Next.js et robots.txt
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|robots.txt).*)'],
};
