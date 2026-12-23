// Images des personnes : adresse d'une image rangée chez nous, et portrait à montrer dans un rond.
export const DOCS = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') + '/storage/v1/object/public/documents/';
export function docUrl(img) {
  if (!img) return null;
  return /^https?:/.test(img) ? img : DOCS + img.split('/').map(encodeURIComponent).join('/');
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
// Style de l'image dans un rond (le conteneur coupe ce qui dépasse) : le visage au centre.
export function cadrage(v) {
  if (!v) return { width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%' };
  return { position: 'absolute', left: '50%', top: '50%', width: 50 / v.r + '%', maxWidth: 'none', height: 'auto', transform: `translate(${-v.x * 100}%, ${-v.y * 100}%)` };
}
