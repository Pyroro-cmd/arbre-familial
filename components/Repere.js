'use client';
// Petite carte : toute la roue en miniature, avec un cadre rouge autour de ce que l'écran montre. On peut y toucher un
// endroit, ou y faire glisser le doigt, pour s'y rendre. vue(v) déplace le cadre sans redessiner la page.
import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react';
import { wedgeColor, NUIT } from '@/lib/colors';
import { GP } from '@/lib/roue';

const Repere = forwardRef(function Repere({ model, geo, taille = 132, colorMode = 'branches', cle = '', onAller, className = '' }, ref) {
  const canvas = useRef(null), cadre = useRef(null), appui = useRef(false);
  useEffect(() => {
    const c = canvas.current, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = c.height = taille * dpr;
    const ctx = c.getContext('2d'), k = (taille / 2 - 1) / geo.R;
    ctx.scale(dpr * k, dpr * k);
    ctx.translate(taille / 2 / k, taille / 2 / k);
    ctx.beginPath(); ctx.arc(0, 0, geo.R, 0, Math.PI * 2); ctx.fillStyle = '#F1F4F5'; ctx.fill();
    for (const it of geo.cases) {
      if (!it.id) continue;
      const e = Math.max(0, 0.7 / it.r1 / k - (it.a1 - it.a0)) / 2; // une case trop fine garde un peu d'encre
      ctx.beginPath();
      ctx.arc(0, 0, it.r1, it.a0 - e, it.a1 + e);
      if (it.r0) ctx.arc(0, 0, it.r0, it.a1 + e, it.a0 - e, true); else ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fillStyle = it.g === 0 && !it.kind ? NUIT : wedgeColor(colorMode, { kind: it.kind === 1 ? 1 : 0, ring: 2, br: GP[(cle + it.key.split('/')[0]).slice(0, 3)] || ((cle + it.key)[0] === 'o' ? 'o' : 'c') }, model.P[it.id], model.lineage.of(it.id)).fill;
      ctx.fill();
    }
  }, [model, geo, taille, colorMode, cle]);
  useImperativeHandle(ref, () => ({
    vue: (v) => {
      const el = cadre.current;
      if (!el) return;
      el.style.display = v.s > 1.15 ? 'block' : 'none';
      const u = (x) => ((x + 1) / 2) * taille, w = Math.max(9, (v.cadre.w / 2) * taille), h = Math.max(9, (v.cadre.h / 2) * taille);
      const cx = u(v.cadre.x + v.cadre.w / 2), cy = u(v.cadre.y + v.cadre.h / 2);
      Object.assign(el.style, { left: cx - w / 2 + 'px', top: cy - h / 2 + 'px', width: w + 'px', height: h + 'px' });
    },
  }), [taille]);
  const vers = (e) => { const r = canvas.current.getBoundingClientRect(); onAller(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); };
  return (
    <div className={'repere ' + className} style={{ width: taille, height: taille }} title="Touchez un endroit pour y aller"
      onPointerDown={(e) => { appui.current = true; e.currentTarget.setPointerCapture(e.pointerId); vers(e); }}
      onPointerMove={(e) => appui.current && vers(e)} onPointerUp={() => { appui.current = false; }} onPointerCancel={() => { appui.current = false; }}>
      <canvas ref={canvas} style={{ width: taille, height: taille }} role="img" aria-label="Toute la roue en petit ; le cadre rouge montre l'endroit affiché" />
      <i ref={cadre} />
    </div>
  );
});
export default Repere;
