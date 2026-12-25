'use client';
// Ordinateur : le bord gauche de la fiche se tire vers la gauche pour l'agrandir (Roman, 25 décembre 2026). Un clic sur la poignée
// passe de la largeur normale à la grande, et inversement ; au clavier, les flèches. Pendant le geste, seule la largeur bouge ;
// la roue se remet en place quand on lâche (App.js), pour rester fluide.
import { useRef } from 'react';

export default function BordFiche({ largeur, min, max, onLargeur }) {
  const d = useRef(null);
  const borne = (l) => Math.round(Math.max(min, Math.min(max, l)));
  const poser = (e, l) => { e.currentTarget.closest('.app').style.setProperty('--fiche', l + 'px'); };
  const debut = (e) => {
    if (e.button) return;
    e.preventDefault();
    e.currentTarget.focus({ preventScroll: true });
    e.currentTarget.setPointerCapture(e.pointerId);
    d.current = { x: e.clientX, l: largeur, bouge: false };
    e.currentTarget.classList.add('tenue');
  };
  const bouge = (e) => {
    const g = d.current;
    if (!g || (!g.bouge && Math.abs(e.clientX - g.x) < 4)) return;
    g.bouge = true;
    g.l2 = borne(g.l + g.x - e.clientX);
    poser(e, g.l2);
  };
  const fin = (e) => {
    const g = d.current;
    if (!g) return;
    d.current = null;
    e.currentTarget.classList.remove('tenue');
    if (e.type === 'pointercancel') { poser(e, g.l); return; }
    onLargeur(g.bouge ? g.l2 : largeur < min + 80 ? borne(Math.max(780, max * 0.8)) : min);
  };
  const touche = (e) => {
    const l = { ArrowLeft: largeur + 60, ArrowRight: largeur - 60, Home: min, End: max }[e.key];
    if (l == null) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onLargeur(largeur < min + 80 ? borne(Math.max(780, max * 0.8)) : min); } return; }
    e.preventDefault();
    e.stopPropagation();
    onLargeur(borne(l));
  };
  return (
    <div className="fiche-bord" role="separator" aria-orientation="vertical" aria-label="Largeur de la fiche" aria-valuenow={largeur} aria-valuemin={min} aria-valuemax={max}
      tabIndex={0} title="Glissez vers la gauche pour agrandir la fiche" onPointerDown={debut} onPointerMove={bouge} onPointerUp={fin} onPointerCancel={fin} onKeyDown={touche}><i /></div>
  );
}
