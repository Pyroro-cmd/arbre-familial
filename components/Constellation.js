'use client';
import { useEffect, useRef, useState } from 'react';
import { BRANCHES, THREAD } from '@/lib/colors';

export default function Constellation({ model, selected, onOpen, fontFamily }) {
  const ref = useRef(null);
  const S = useRef({ rx: -0.35, ry: 0.6, z: 1, auto: true, hover: null, w: 800, h: 600, dpr: 1, drag: null });
  const [hover, setHover] = useState(null);
  const pts = model.raw.ciel || [];

  useEffect(() => {
    const c = ref.current;
    const st = S.current;
    const byId = Object.fromEntries(pts.map((p) => [p.id, p]));
    const resize = () => {
      const r = c.parentElement.getBoundingClientRect();
      st.w = r.width; st.h = r.height; st.dpr = Math.min(2, window.devicePixelRatio || 1);
      c.width = r.width * st.dpr; c.height = r.height * st.dpr;
      c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c.parentElement);
    let proj = [];
    const project = () => {
      const { rx, ry, z, w, h } = st;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const scale = Math.min(w, h) / 12 * z;
      proj = pts.map((p) => {
        let [x, y, zz] = p.p;
        const x1 = x * cy + zz * sy, z1 = -x * sy + zz * cy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const f = 6 / (6 + z2);
        return { p, X: w / 2 + x1 * scale * f, Y: h / 2 + y1 * scale * f, f, d: z2 };
      });
      return Object.fromEntries(proj.map((q) => [q.p.id, q]));
    };
    let raf;
    let lastKey = '';
    const draw = () => {
      if (st.auto && !st.drag) st.ry += 0.0016;
      // rien n'a bougé depuis la dernière image : on ne redessine pas
      const key = [st.rx, st.ry, st.z, st.w, st.h, st.hover, selected].join('|');
      if (key === lastKey) { raf = requestAnimationFrame(draw); return; }
      lastKey = key;
      const m = project();
      const ctx = c.getContext('2d');
      ctx.setTransform(st.dpr, 0, 0, st.dpr, 0, 0);
      ctx.clearRect(0, 0, st.w, st.h);
      // liens parents et conjoints
      ctx.lineWidth = 1;
      for (const q of proj) {
        for (const pid of q.p.par || []) {
          const o = m[pid];
          if (!o) continue;
          ctx.strokeStyle = 'rgba(160,178,205,0.28)';
          ctx.beginPath(); ctx.moveTo(q.X, q.Y); ctx.lineTo(o.X, o.Y); ctx.stroke();
        }
      }
      const order = [...proj].sort((a, b) => b.d - a.d);
      for (const q of order) {
        const br = BRANCHES[model.branchOf[q.p.id]] || BRANCHES.c;
        const r = (q.p.g <= 1 ? 7 : q.p.dir ? 5 : 3.2) * q.f * Math.sqrt(st.z);
        ctx.beginPath();
        ctx.arc(q.X, q.Y, r, 0, Math.PI * 2);
        ctx.fillStyle = q.p.dir ? br.c : 'rgba(210,220,235,0.75)';
        ctx.globalAlpha = Math.max(0.35, Math.min(1, 1.1 - q.d / 6));
        ctx.fill();
        ctx.globalAlpha = 1;
        if (selected === q.p.id || st.hover === q.p.id) {
          ctx.lineWidth = 2.5; ctx.strokeStyle = selected === q.p.id ? THREAD : '#fff'; ctx.stroke();
        }
        if ((q.p.dir && q.p.g <= 1) || q.p.g === 0 && (q.p.id === 'carole' || q.p.id === 'olivier') || st.hover === q.p.id || selected === q.p.id || (st.z > 1.8 && q.p.dir)) {
          ctx.font = `${q.p.g <= 1 ? 600 : 400} ${Math.round(12 * Math.max(0.85, q.f))}px ${fontFamily}`;
          ctx.fillStyle = '#EAF0FA';
          ctx.textAlign = 'left';
          ctx.fillText(q.p.s, q.X + r + 4, q.Y + 4);
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const pick = (x, y) => {
      let best = null, bd = 14;
      for (const q of proj) { const d = Math.hypot(q.X - x, q.Y - y); if (d < bd) { bd = d; best = q.p.id; } }
      return best;
    };
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const down = (e) => { c.setPointerCapture(e.pointerId); st.drag = { p: pos(e), moved: 0 }; };
    const move = (e) => {
      const p = pos(e);
      if (st.drag) {
        const dx = p[0] - st.drag.p[0], dy = p[1] - st.drag.p[1];
        st.ry += dx * 0.006; st.rx += dy * 0.006; st.drag.p = p; st.drag.moved += Math.abs(dx) + Math.abs(dy);
        st.auto = false;
      } else {
        const id = pick(p[0], p[1]);
        st.hover = id; setHover(id ? { id, x: p[0], y: p[1] } : null);
        c.style.cursor = id ? 'pointer' : 'grab';
      }
    };
    const up = (e) => {
      const p = pos(e);
      if (st.drag && st.drag.moved < 5) { const id = pick(p[0], p[1]); if (id) onOpen(id); }
      st.drag = null;
    };
    const wheel = (e) => { e.preventDefault(); st.z = Math.min(4, Math.max(0.6, st.z * Math.exp(-e.deltaY * 0.0015))); };
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up);
    c.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up);
      c.removeEventListener('wheel', wheel);
    };
  }, [pts, model, selected, onOpen, fontFamily]);

  const hp = hover && pts.find((p) => p.id === hover.id);
  return (
    <div className="ciel">
      <canvas ref={ref} aria-label="Constellation des 165 personnes les plus proches" />
      <div className="ciel-intro">
        <h2>Constellation</h2>
        <p>Les {pts.length} personnes les plus proches de Carole et Olivier, dans l'espace. Plus un point est loin du centre, plus la génération est ancienne. Faites tourner avec la souris, touchez un point pour ouvrir sa fiche.</p>
      </div>
      {hp && (
        <div className="tip" style={{ left: hover.x + 14, top: hover.y + 14 }}>
          <strong>{hp.n}</strong>{hp.y && <span className="tip-y">{hp.y.replace(/\s*-\s*/, '-')}</span>}
          {hp.job && <span className="tip-r">{hp.job}</span>}
        </div>
      )}
    </div>
  );
}
