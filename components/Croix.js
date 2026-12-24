// La croix qui ferme : la même partout, un rond blanc en haut à droite (Roman, 25 décembre 2026). Jamais le mot « Fermer » à la place.
import Icone from './Icone';
export default function Croix({ onClick, quoi = '', ...reste }) {
  return <button type="button" className="close" onClick={onClick} aria-label={'Fermer' + (quoi ? ' ' + quoi : '')} {...reste}><Icone n="fermer" t={18} /></button>;
}
