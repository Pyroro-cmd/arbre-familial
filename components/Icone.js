// Les icônes du site : un seul trait, une seule épaisseur. Pas de caractères (× ▲ ★) à la place d'un dessin.
const D = {
  fermer: <path d="M5 5l14 14M19 5L5 19" />,
  plus: <path d="M12 5v14M5 12h14" />,
  moins: <path d="M5 12h14" />,
  haut: <path d="M6 15l6-6 6 6" />,
  gauche: <path d="M15 5l-7 7 7 7" />,
  droite: <path d="M9 5l7 7-7 7" />,
  lecture: <path d="M8 5.5v13l10.5-6.5z" fill="currentColor" />,
  pause: <path d="M8.5 5.5v13M15.5 5.5v13" />,
  etoile: <path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.8z" fill="currentColor" />,
  reglages: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" /></>,
  loupe: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
};
export default function Icone({ n, t = 18 }) {
  return <svg className="ico" viewBox="0 0 24 24" width={t} height={t} aria-hidden="true">{D[n]}</svg>;
}
