// Images des personnes : adresse d'une image rangée chez nous, et portrait à montrer dans un rond.
export const DOCS = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') + '/storage/v1/object/public/documents/';
export function docUrl(img) {
  if (!img) return null;
  return /^(https?:|\/)/.test(img) ? img : DOCS + img.split('/').map(encodeURIComponent).join('/');
}
// Le visage de la personne : photo de famille validée d'abord, puis le portrait le plus sûr (de préférence
// un portrait dont on sait où est le visage). Jamais un lieu, un métier ou un document.
// Renvoie { src, v } ; v = { x, y, r } : centre du visage et rayon du rond, en parts de l'image
// (x et r par rapport à la largeur, y à la hauteur), rangés dans images.details.visage.
export function portraitDe(p) {
  if (!p) return null;
  if (p.photo) return { src: p.photo, v: null };
  const best = (p.imgs || []).filter((x) => (x.k === 'portrait' || x.k === 'photo') && x.conf >= 50).sort((a, b) => (b.v ? 1 : 0) - (a.v ? 1 : 0) || b.conf - a.conf)[0];
  return best ? { src: docUrl(best.path), v: best.v || null } : null;
}
// La même photo en petit, carrée et déjà cadrée sur le visage (app/api/visage). t : côté en pixels, 96, 192 ou 384.
export const vignette = (ph, t = 192) => `/api/visage?t=${t}${ph.v ? `&v=${ph.v.x},${ph.v.y},${ph.v.r}` : ''}&u=${encodeURIComponent(ph.src)}`;
// Style de l'image dans un rond (le conteneur coupe ce qui dépasse) : le visage au centre.
export function cadrage(v) {
  if (!v) return { width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' };
  return { position: 'absolute', left: '50%', top: '50%', width: 50 / v.r + '%', maxWidth: 'none', height: 'auto', transform: `translate(${-v.x * 100}%, ${-v.y * 100}%)` };
}

// Au chargement : si le cadrage dépasse du bord de l'image, on le ramène dedans (pas de bande vide en haut ou sur le côté).
export const borner = (v) => (e) => {
  const i = e.currentTarget, b = i.parentNode;
  const dans = (c, cadre, image) => (image <= cadre ? 0.5 : Math.min(1 - cadre / image / 2, Math.max(cadre / image / 2, c)));
  if (v) i.style.transform = `translate(${-dans(v.x, b.clientWidth, i.offsetWidth) * 100}%, ${-dans(v.y, b.clientHeight, i.offsetHeight) * 100}%)`;
};

// Galerie : toutes les images d'une personne (photo validée, images trouvées, documents
// d'archives), rangées de la meilleure à la moins bonne. La première sert de photo de profil.
export const KIND_LABEL = { photo: 'Photo', portrait: 'Portrait', document: 'Document', signature: 'Signature', lieu: 'Lieu', metier: 'Son métier' };
// Une image de lieu porte le nom de la ville ou du village (« Roubaix ») plutôt que « Son lieu » ;
// sa légende garde le reste (« lieu de naissance »).
export const labelOf = (im) => (im.k === 'lieu' && im.t ? im.t.split(',')[0].trim() : KIND_LABEL[im.k]);
export const textOf = (im) => (im.k === 'lieu' && im.t ? im.t.split(',').slice(1).join(',').trim() : im.t);
export function galerie(p) {
  const out = [];
  if (p.photo) out.push({ key: 'photo', k: 'photo', src: p.photo, t: 'Photo de famille', conf: 100 });
  for (const im of p.imgs || []) out.push({ key: 'i' + im.id, id: im.id, k: im.k, src: docUrl(im.path), t: im.t, s: im.s, l: im.l, u: im.u, conf: im.conf, v: im.v });
  (p.arc || []).forEach((a, pos) => {
    if (a.img) out.push({ key: 'a' + pos, pos, k: 'document', src: docUrl(a.img), t: a.t, s: a.s, u: a.u, conf: a.conf ?? 80, arcText: a.t });
  });
  const rang = (x) => ({ photo: 0, portrait: x.conf >= 50 ? 1 : 3.5, document: 2, signature: 2, lieu: 3, metier: 4 }[x.k] ?? 5);
  return out.sort((a, b) => rang(a) - rang(b) || (b.v ? 1 : 0) - (a.v ? 1 : 0) || b.conf - a.conf);
}
