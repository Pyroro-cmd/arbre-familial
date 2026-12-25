// Une personne sans photo : une silhouette d'homme, de femme ou d'enfant, du même dessin partout (Roman, 25 décembre 2026).
// Dans un carré de 40 × 40, à couper en rond. Sert au canvas de la roue (Path2D) et aux pages (components/Silhouette.js).
const rond = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 1 ${2 * r} 0a${r} ${r} 0 1 1 ${-2 * r} 0z`;
export const SILHOUETTES = {
  homme: rond(20, 15, 6.6) + 'M6.5 41C6.5 30.5 11.5 25.6 17 25.2L20 30.4L23 25.2C28.5 25.6 33.5 30.5 33.5 41z',
  femme: 'M20 7.6C25 7.6 27.6 11 27.6 15.4C27.6 18.8 28 20.6 29 22.6C27.4 23.6 25.4 23.6 24 22.9C22.8 23.6 21.4 24 20 24C18.6 24 17.2 23.6 16 22.9C14.6 23.6 12.6 23.6 11 22.6C12 20.6 12.4 18.8 12.4 15.4C12.4 11 15 7.6 20 7.6z'
    + 'M8.4 41C8.4 31.8 12.2 27.4 16.4 26.6C17 28.8 18.2 30 20 30C21.8 30 23 28.8 23.6 26.6C27.8 27.4 31.6 31.8 31.6 41z',
  enfant: rond(20, 20.4, 6.6) + 'M18.6 15C17.8 12.4 18.8 10 21.6 9.4C21 11 21.8 12 23.6 12.2C23.4 13.8 22.6 14.8 21.4 15zM11.6 41C11.6 33.6 14.8 29.8 20 29.8C25.2 29.8 28.4 33.6 28.4 41z',
};
const an = (s) => +((s || '').match(/\d{4}/) || [0])[0];
// enfant : une personne décédée avant ses 13 ans, quand les deux dates sont connues
export function genre(p) {
  const b = p && an(p.b), d = p && an(p.d);
  if (b && d && d >= b && d - b < 13) return 'enfant';
  return p && p.sx === 'F' ? 'femme' : 'homme';
}
