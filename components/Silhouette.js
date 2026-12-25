// À la place d'une photo : homme, femme ou enfant (lib/silhouette.js).
import { SILHOUETTES, genre } from '@/lib/silhouette';
export default function Silhouette({ p, className = 'rond pt-sil' }) {
  return <span className={className} aria-hidden="true"><svg viewBox="0 0 40 40"><path d={SILHOUETTES[genre(p)]} /></svg></span>;
}
