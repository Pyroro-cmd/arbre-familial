// Une partie repliée : une icône, un titre et ce qu'on va y trouver ; le détail s'ouvre au toucher (Roman, 25 décembre 2026).
// ouvert et onBascule : pour l'ouvrir depuis un autre endroit de la page ; sans eux, elle se gère toute seule.
import Icone from './Icone';
export default function Volet({ id, icone, titre, resume, ouvert, onBascule, children, ...reste }) {
  return (
    <details id={id} className={'volet' + (icone ? ' a-icone' : '')} {...(onBascule ? { open: !!ouvert, onToggle: (e) => { if (e.target === e.currentTarget) onBascule(e.currentTarget.open); } } : {})} {...reste}>
      <summary>
        {icone && <span className="volet-ico"><Icone n={icone} t={20} /></span>}
        <span className="volet-dit"><h3>{titre}</h3>{resume && <span>{resume}</span>}</span>
        <Icone n="droite" t={18} />
      </summary>
      <div className="volet-corps">{children}</div>
    </details>
  );
}
