'use client';
// Le fil : le lien de parenté complet entre Carole ou Olivier et une personne, toujours affiché à côté
// de la roue (« Carole, sa mère Bernadette, son père Noël… »). Bleu nuit = père, terre cuite = mère.
import { useEffect, useMemo, useRef } from 'react';
import { filDe, auDessus, years } from '@/lib/model';
import Rond from './Rond';

// En liste (à gauche de la roue sur grand écran, et dans la fiche) ou en ligne (téléphone).
export default function Fil({ model, id, cle = null, center, ligne = false, onOpen, onHome }) {
  const ref = useRef(null);
  const fil = useMemo(() => (id ? filDe(model, id, cle) : []), [model, id, cle]);
  const haut = useMemo(() => (id && !ligne ? auDessus(model, id) : null), [model, id, ligne]);
  // la fin du fil (la personne choisie) reste visible
  useEffect(() => {
    const el = ref.current;
    if (el) { el.scrollLeft = el.scrollWidth; el.scrollTop = el.scrollHeight; }
  }, [fil]);
  if (!fil.length) return null;
  return (
    <ol ref={ref} className={'fil' + (ligne ? ' fil-ligne' : '')} aria-label="Lien de parenté">
      {onHome && <li className="fil-home"><button onClick={onHome}>Carole &amp; Olivier</button></li>}
      {fil.map((x, i) => (
        <li key={x.id} className={[x.role ? 'est-' + x.role : '', i === fil.length - 1 ? 'fin' : '', x.id === center ? 'centre' : ''].join(' ')}>
          {!ligne && <Rond p={model.P[x.id]} className="fil-ph" />}
          <button onClick={() => onOpen(x.id)} aria-current={i === fil.length - 1 ? 'true' : undefined}>
            {x.lien && <small>{x.lien}</small>}
            <span>{ligne && i < fil.length - 1 ? x.court : x.nom}</span>
            {!ligne && years(model.P[x.id]) && <em>{years(model.P[x.id], true)}</em>}
          </button>
        </li>
      ))}
      {haut && (
        <li className="fil-haut">
          {haut.n ? `Avant ${model.P[id].sx === 'F' ? 'elle' : 'lui'}, on connaît ${haut.n.toLocaleString('fr-FR')} ancêtre${haut.n > 1 ? 's' : ''}, sur ${haut.gens} génération${haut.gens > 1 ? 's' : ''}.` : 'Ses parents ne sont pas connus : la branche s\'arrête ici.'}
        </li>
      )}
    </ol>
  );
}
