// Photo de profil ronde, cadrée sur le visage. Rien si la personne n'a pas de portrait.
import { portraitDe, cadrage } from '@/lib/photos';

export default function Rond({ p, className = '' }) {
  const ph = portraitDe(p);
  if (!ph) return null;
  return <span className={'rond ' + className}><img src={ph.src} alt={`Portrait de ${p.n}`} loading="lazy" style={cadrage(ph.v)} /></span>;
}
