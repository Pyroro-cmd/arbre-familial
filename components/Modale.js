'use client';
// Une fenêtre au-dessus de toute la page (image, formulaire, impression). Échap et le bouton « retour » la ferment, le clavier
// y reste, puis revient où il était. dehors : toucher à côté la ferme aussi (jamais pour un formulaire : on perdrait le texte).
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useCouche } from '@/lib/retour';

const CHAMPS = 'input:not([type=file]), textarea, select';
export default function Modale({ titre, className = '', onClose, dehors = false, children }) {
  const ref = useRef(null), fermer = useRef(onClose);
  fermer.current = onClose;
  useCouche(true, () => fermer.current());
  useEffect(() => {
    const d = ref.current, avant = document.activeElement;
    // à la souris, on peut écrire tout de suite ; au doigt, on n'ouvre pas le clavier sans demande
    const champ = window.matchMedia('(pointer: fine)').matches && !dehors && d.querySelector(CHAMPS);
    (champ || d).focus({ preventScroll: true });
    const k = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fermer.current(); return; }
      if (e.key !== 'Tab') return;
      const l = [...d.querySelectorAll('a[href], button:not(:disabled), input, textarea, select, audio')].filter((x) => x.getClientRects().length);
      const i = l.indexOf(document.activeElement), n = e.shiftKey ? (i <= 0 ? l.length - 1 : i - 1) : (i === l.length - 1 ? 0 : i + 1);
      if (l.length && (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1))) { e.preventDefault(); l[n].focus(); }
    };
    window.addEventListener('keydown', k, true);
    return () => { window.removeEventListener('keydown', k, true); if (avant && avant.focus) avant.focus({ preventScroll: true }); };
  }, []); // eslint-disable-line
  return createPortal(
    <div ref={ref} className={'modal ' + className} role="dialog" aria-modal="true" aria-label={titre} tabIndex={-1}
      onClick={(e) => { e.stopPropagation(); if (dehors && e.target === e.currentTarget) onClose(); }}>{children}</div>, document.body);
}
