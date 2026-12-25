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
  arbre: <><circle cx="12" cy="12" r="8.7" /><circle cx="12" cy="12" r="3.1" /><path d="M12 3.3v5.6M12 15.1v5.6M3.3 12h5.6M15.1 12h5.6" /></>,
  carte: <path d="M9 4.2L3.6 6.4v13.4L9 17.6l6 2.2 5.4-2.2V4.2L15 6.4 9 4.2zM9 4.2v13.4M15 6.4v13.4" />,
  recits: <path d="M12 6.4C10 4.9 7 4.4 3.5 4.9v13.2c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V4.9C17 4.4 14 4.9 12 6.4zM12 6.4v13.2" />,
  metiers: <><rect x="3.5" y="7.8" width="17" height="11.7" rx="2" /><path d="M9 7.8V5h6v2.8M3.5 13h17" /></>,
  points: <g fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="18.5" cy="12" r="2" /></g>,
  photo: <><rect x="3" y="7" width="18" height="12.5" rx="2.5" /><path d="M8.5 7l1.4-2.5h4.2L15.5 7" /><circle cx="12" cy="13.2" r="3.5" /></>,
  bulle: <path d="M4 5h16v11.5h-8.5L7 20v-3.5H4z" />,
  couleurs: <><circle cx="9" cy="9.5" r="5" /><circle cx="15.2" cy="9.5" r="5" /><circle cx="12.1" cy="15" r="5" /></>,
  imprimer: <><path d="M7 9V4h10v5M7 17H4V9h16v8h-3" /><rect x="7" y="14" width="10" height="6" /></>,
  famille: <><circle cx="8.5" cy="8.5" r="3.2" /><circle cx="16.5" cy="9.5" r="2.6" /><path d="M2.8 19.5c.4-3.6 2.5-5.5 5.700-5.5s5.300 1.900 5.700 5.5M16 14.200c2.900-.2 4.8 1.6 5.200 4.8" /></>,
  archives: <><path d="M6 3.5h8.5L19 8v12.5H6z" /><path d="M14 3.5V8.5h5M9 12.5h7M9 16.200h7" /></>,
  dehors: <path d="M9 5H5.5v13.5H19V15M13 5h6v6M19 5l-8.5 8.5" />,
  loupe: <><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></>,
};
export default function Icone({ n, t = 18 }) {
  return <svg className="ico" viewBox="0 0 24 24" width={t} height={t} aria-hidden="true">{D[n]}</svg>;
}
