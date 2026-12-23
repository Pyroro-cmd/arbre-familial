'use client';
import { useEffect, useState } from 'react';
// Photo de profil ronde, cadrée sur le visage. Rien si la personne n'a pas de portrait.
import { portraitDe, cadrage } from '@/lib/photos';

export default function Rond({ p, className = '' }) {
  const ph = portraitDe(p);
  const [ko, setKo] = useState(false); // image introuvable : on ne montre rien plutôt qu'une image cassée
  useEffect(() => setKo(false), [ph && ph.src]); // eslint-disable-line
  if (!ph || ko) return null;
  return <span className={'rond ' + className}><img src={ph.src} alt={`Portrait de ${p.n}`} loading="lazy" onError={() => setKo(true)} style={cadrage(ph.v)} /></span>;
}
