'use client';
import { useEffect, useState } from 'react';
// Photo de profil cadrée sur le visage. Rien si la personne n'a pas de portrait. t : côté de la petite photo, en pixels.
import { portraitDe, cadrage, vignette } from '@/lib/photos';

export default function Rond({ p, className = '', t = 192 }) {
  const ph = portraitDe(p);
  const [ko, setKo] = useState(0); // 1 : pas de petite photo, on prend l'image entière ; 2 : image introuvable, on ne montre rien
  useEffect(() => setKo(0), [ph && ph.src]); // eslint-disable-line
  if (!ph || ko > 1) return null;
  return <span className={'rond ' + className}><img src={ko ? ph.src : vignette(ph, t)} alt={`Portrait de ${p.n}`} loading="lazy" onError={() => setKo(ko + 1)} style={ko ? cadrage(ph.v) : { width: '100%', height: '100%', objectFit: 'cover' }} /></span>;
}
