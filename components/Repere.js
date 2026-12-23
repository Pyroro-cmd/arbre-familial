'use client';
// Repère : toute la famille en petit, avec la branche où l'on se trouve en couleur. Toucher revient au début.
import { useEffect, useRef } from 'react';
import { wedgeColor } from '@/lib/colors';

export default function Repere({ model, cle, taille = 112, onHome }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = c.height = taille * dpr;
    const ctx = c.getContext('2d'), geo = model.roueDe({ avail: 300 }), k = (taille / 2 - 1) / geo.R;
    ctx.scale(dpr * k, dpr * k);
    ctx.translate(taille / 2 / k, taille / 2 / k);
    for (const it of geo.cases) {
      if (!it.id) continue;
      const dans = it.key.startsWith(cle), fil = cle.startsWith(it.key);
      ctx.beginPath();
      ctx.arc(0, 0, it.r1, it.a0, it.a1);
      if (it.r0) ctx.arc(0, 0, it.r0, it.a1, it.a0, true); else ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = dans ? wedgeColor('lignees', { kind: 0, ring: 1, br: 'c' }, model.P[it.id], model.lineage.of(it.id)).fill : fil ? '#4A566B' : '#D5DCE6';
      if (it.key === cle) ctx.fillStyle = '#E0112B';
      ctx.fill();
      if (it.lu) { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3; ctx.stroke(); }
    }
  }, [model, cle, taille]);
  return (
    <button className="repere" onClick={onHome} title="Revenir à Carole et Olivier">
      <canvas ref={ref} style={{ width: taille, height: taille }} role="img" aria-label="Votre place dans toute la famille" />
      <span>Toute la famille.<br /><i />vous êtes ici<br /><b>Tout revoir</b></span>
    </button>
  );
}
