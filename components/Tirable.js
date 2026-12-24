'use client';
// Un petit panneau posé sur la page (réglages, couleurs). Au téléphone, on le tire vers le bas pour le fermer, comme les autres.
import { useGlisser } from '@/lib/glisser';
import Croix from './Croix';
export default function Tirable({ className, onFermer, quoi, tel, children }) {
  const ref = useGlisser({ versBas: onFermer, actif: tel });
  return (
    <div className={className + ' tirable'} ref={ref}>
      {tel && <span className="poignee" aria-hidden="true"><i /></span>}
      <Croix onClick={onFermer} quoi={quoi} />
      {children}
    </div>
  );
}
