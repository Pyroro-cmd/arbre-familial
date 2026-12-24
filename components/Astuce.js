'use client';
// Un mode d'emploi d'une phrase, qui s'efface dès qu'on touche l'écran, ou tout seul. Montré aux trois premières visites seulement.
import { useEffect, useState } from 'react';

export default function Astuce({ cle, haut = false, children }) {
  const [vu, setVu] = useState(false);
  useEffect(() => {
    let n = 0;
    try { n = +localStorage.getItem('astuce-' + cle) || 0; localStorage.setItem('astuce-' + cle, n + 1); } catch (e) { /* stockage refusé : on la montre */ }
    if (n >= 3) return undefined;
    setVu(true);
    const fin = () => setVu(false), t = setTimeout(fin, 14000);
    const d = setTimeout(() => window.addEventListener('pointerdown', fin, { once: true }), 600);
    return () => { clearTimeout(t); clearTimeout(d); window.removeEventListener('pointerdown', fin); };
  }, [cle]);
  return vu ? <p className={'astuce' + (haut ? ' en-haut' : '')}>{children}</p> : null;
}
