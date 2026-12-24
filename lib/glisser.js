'use client';
// Un panneau que l'on pousse ou tire au doigt (petite fiche, fiche, panneau de la carte) : vers le haut il s'ouvre, vers le bas il se ferme.
// Une fiche longue défile normalement ; elle ne descend que si l'on est déjà tout en haut.
import { useEffect, useRef } from 'react';

// reste : ce qui doit rester visible quand on tire vers le bas (0 = tout part).
export function useGlisser({ versHaut, versBas, reste = () => 0, actif = true }) {
  const ref = useRef(null), f = useRef({});
  f.current = { versHaut, versBas, reste };
  useEffect(() => {
    const el = ref.current;
    if (!el || !actif) return undefined;
    let d = null, tire = false;
    const poser = (y, vite) => { el.style.transition = vite ? 'transform 0.22s cubic-bezier(0.2, 0.8, 0.3, 1)' : 'none'; el.style.transform = y ? `translateY(${y}px)` : ''; };
    const debut = (e) => {
      const t = e.touches[0];
      d = e.touches.length === 1 && !e.target.closest('input, textarea, select, audio') ? { x: t.clientX, y: t.clientY, ly: t.clientY, lt: e.timeStamp, v: 0 } : null;
      tire = false;
    };
    const bouge = (e) => {
      if (!d) return;
      const t = e.touches[0], dx = t.clientX - d.x, dy = t.clientY - d.y;
      if (!tire) {
        if (Math.hypot(dx, dy) < 7) return;
        if (Math.abs(dx) > Math.abs(dy) || (dy < 0 ? !f.current.versHaut : el.scrollTop > 0) || !e.cancelable) { d = null; return; }
        tire = true;
      }
      e.preventDefault(); // la page ne défile pas, et le toucher n'appuie sur rien
      if (e.timeStamp - d.lt > 8) { d.v = (t.clientY - d.ly) / (e.timeStamp - d.lt); d.ly = t.clientY; d.lt = e.timeStamp; }
      d.dy = dy;
      poser(dy > 0 ? dy : dy * 0.45, false);
    };
    const fin = (e) => {
      if (!d || !tire) { d = null; return; }
      const { dy } = d, v = e.timeStamp - d.lt > 90 ? 0 : d.v, lache = e.type === 'touchend';
      d = null;
      if (lache && f.current.versBas && (dy > Math.min(90, el.offsetHeight * 0.5) || (dy > 20 && v > 0.45))) {
        const r = f.current.reste();
        poser(Math.max(0, el.offsetHeight - r), true);
        setTimeout(() => { if (f.current.versBas) f.current.versBas(); setTimeout(() => poser(0, false), r ? 0 : 80); }, 190);
      } else {
        poser(0, true);
        if (lache && f.current.versHaut && (dy < -36 || (dy < -12 && v < -0.35))) f.current.versHaut();
      }
    };
    el.addEventListener('touchstart', debut, { passive: true });
    el.addEventListener('touchmove', bouge, { passive: false });
    el.addEventListener('touchend', fin);
    el.addEventListener('touchcancel', fin);
    return () => { el.removeEventListener('touchstart', debut); el.removeEventListener('touchmove', bouge); el.removeEventListener('touchend', fin); el.removeEventListener('touchcancel', fin); };
  }, [actif]);
  return ref;
}

// Passer au suivant ou au précédent en balayant sur le côté. Le bord de l'écran est laissé au geste « retour » du téléphone.
export function useBalayer({ gauche, droite }) {
  const ref = useRef(null), f = useRef({});
  f.current = { gauche, droite };
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    let d = null;
    const debut = (e) => { const t = e.touches[0]; d = e.touches.length === 1 && t.clientX > 28 && t.clientX < window.innerWidth - 28 ? { x: t.clientX, y: t.clientY, t: e.timeStamp } : null; };
    const fin = (e) => {
      if (!d) return;
      const t = e.changedTouches[0], dx = t.clientX - d.x, dy = t.clientY - d.y, vite = e.timeStamp - d.t < 700;
      d = null;
      if (!vite || Math.abs(dx) < 60 || Math.abs(dx) < 2.2 * Math.abs(dy)) return;
      const g = dx < 0 ? f.current.gauche : f.current.droite;
      if (g) g();
    };
    el.addEventListener('touchstart', debut, { passive: true });
    el.addEventListener('touchend', fin, { passive: true });
    return () => { el.removeEventListener('touchstart', debut); el.removeEventListener('touchend', fin); };
  });
  return ref;
}
