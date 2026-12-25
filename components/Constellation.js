'use client';
import { useEffect, useRef, useState } from 'react';
import { BRANCHES, THREAD } from '@/lib/colors';

// Un doigt déplace : le point touché reste sous le doigt. Deux doigts : zoomer, déplacer et tourner, comme sur une carte. Un bouton la fait
// tourner dans l'espace (Roman, 25 décembre 2026 : le glissement tournait autour du centre, les points partaient dans tous les sens).

export default function Constellation({ model, selected, onOpen, fontFamily }) {
  const ref = useRef(null);
  const S = useRef({ rx: -0.35, ry: 0.6, z: 1, ox: 0, oy: 0, a: 0, auto: true, hover: null, w: 800, h: 600, dpr: 1, drag: null, anim: null });
  const [tourne, setTourne] = useState(true); // elle tourne toute seule, jusqu'au premier toucher
  const [hover, setHover] = useState(null);
  const [pres, setPres] = useState(false); // on a zoomé ou déplacé : le texte s'efface pour laisser voir les noms
  const outils = useRef(null);
  const intro = useRef(null);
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
      // le dessin prend la place que le texte laisse : en dessous sur un écran étroit, à sa droite sur un écran moyen
      const t = intro.current, bas = t.offsetTop + t.offsetHeight, dr = t.offsetLeft + t.offsetWidth, haut = c.parentElement.clientHeight > r.height ? 0 : t.offsetTop - 16;
      const dessous = r.width < 760 || (r.width < 1000 && r.height > r.width), cote = !dessous && r.width < 1300;
      st.zone = dessous ? { x: 0, y: bas, w: r.width, h: r.height - bas } : cote ? { x: dr, y: haut, w: r.width - dr, h: r.height - haut } : { x: 0, y: haut, w: r.width, h: r.height - haut };
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c.parentElement);
    let proj = [];
    const project = () => {
      const { rx, ry, z } = st, { x: zx, y: zy, w, h } = st.zone;
      const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
      const scale = Math.min(w, h) / 12 * z, ca = Math.cos(st.a), sa = Math.sin(st.a);
      proj = pts.map((p) => {
        let [x, y, zz] = p.p;
        const x1 = x * cy + zz * sy, z1 = -x * sy + zz * cy;
        const y1 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
        const f = 6 / (6 + z2), u = x1 * scale * f, v = y1 * scale * f;
        return { p, X: zx + w / 2 + st.ox + u * ca - v * sa, Y: zy + h / 2 + st.oy + u * sa + v * ca, f, d: z2 };
      });
      return Object.fromEntries(proj.map((q) => [q.p.id, q]));
    };
    let raf;
    let lastKey = '';
    const place = {}; // place du nom de chaque personne, d'une image à l'autre
    const draw = () => {
      if (st.auto && !st.drag) st.ry += 0.0016;
      if (st.anim) { // « Tout voir »
        const k = Math.min(1, (performance.now() - st.anim.t0) / 500), e = 1 - (1 - k) ** 3, d = st.anim.de;
        st.z = d.z + (1 - d.z) * e; st.ox = d.ox * (1 - e); st.oy = d.oy * (1 - e); st.a = d.a * (1 - e);
        if (k >= 1) st.anim = null;
      }
      // rien n'a bougé depuis la dernière image : on ne redessine pas
      const key = [st.rx, st.ry, st.z, st.ox, st.oy, st.a, st.w, st.h, st.hover, selected].join('|');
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
      const noms = [];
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
          const vu = st.hover === q.p.id || selected === q.p.id;
          noms.push({ q, r, rang: vu ? 0 : q.p.id === 'carole' || q.p.id === 'olivier' ? 1 : q.p.g <= 1 ? 2 : 3 });
        }
      }
      // noms : les plus proches d'abord, à droite, à gauche, au-dessus ou au-dessous du point ; jamais l'un sur l'autre
      const pris = [];
      noms.sort((a, b) => a.rang - b.rang);
      for (const { q, r } of noms) {
        const t = 13;
        ctx.font = `${q.p.g <= 1 ? 600 : 400} ${t}px ${fontFamily}`;
        const w = ctx.measureText(q.p.s).width, g = r + 4;
        const coins = [[q.X + g, q.Y - t / 2], [q.X - g - w, q.Y - t / 2], [q.X - w / 2, q.Y - g - t], [q.X - w / 2, q.Y + g], [q.X + g, q.Y - t * 1.9], [q.X + g, q.Y + t * 0.9], [q.X - g - w, q.Y - t * 1.9], [q.X - g - w, q.Y + t * 0.9]];
        const libre = ([x, y]) => !pris.some((o) => x < o[0] + o[2] + 4 && o[0] < x + w + 4 && y < o[1] + t + 2 && o[1] < y + t + 2);
        // on garde la place de l'image précédente tant qu'elle est libre, pour que les noms ne sautent pas
        const avant = place[q.p.id];
        let c = avant != null && libre(coins[avant]) ? avant : coins.findIndex(libre);
        if (c < 0) continue;
        place[q.p.id] = c;
        const [x, y] = coins[c];
        pris.push([x, y, w]);
        ctx.textAlign = 'left';
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(17,26,46,0.85)';
        ctx.strokeText(q.p.s, x, y + t * 0.82);
        ctx.fillStyle = '#EAF0FA';
        ctx.fillText(q.p.s, x, y + t * 0.82);
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    const pick = (x, y, bd = 14) => {
      let best = null;
      for (const q of proj) { const d = Math.hypot(q.X - x, q.Y - y); if (d < bd) { bd = d; best = q.p.id; } }
      return best;
    };
    const pos = (e) => { const r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const doigts = new Map();
    const ecart = () => { const [a, b] = [...doigts.values()]; return { d: Math.max(20, Math.hypot(a[0] - b[0], a[1] - b[1])), t: Math.atan2(b[1] - a[1], b[0] - a[0]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };
    // la constellation ne quitte jamais l'écran
    const dit = () => {
      const { w, h } = st.zone, m = 0.42 * Math.min(w, h) * Math.max(1, st.z), q = Math.hypot(st.ox, st.oy) / m;
      if (q > 1) { st.ox /= q; st.oy /= q; }
      setPres(st.z > 1.15 || Math.hypot(st.ox, st.oy) > 40);
    };
    const arret = () => { if (st.auto) { st.auto = false; setTourne(false); } st.anim = null; };
    // zoomer (k) et tourner (t) autour du point x, y, qui reste sous le doigt
    const zoomer = (k, x, y, t = 0) => {
      const z = Math.min(8, Math.max(0.6, st.z * k)), q = z / st.z, cx = st.zone.x + st.zone.w / 2, cy = st.zone.y + st.zone.h / 2, dx = cx + st.ox - x, dy = cy + st.oy - y, c1 = Math.cos(t), s1 = Math.sin(t);
      st.ox = x - cx + (dx * c1 - dy * s1) * q; st.oy = y - cy + (dx * s1 + dy * c1) * q; st.z = z; st.a += t;
    };
    outils.current = {
      tout: () => { st.anim = { t0: performance.now(), de: { z: st.z, ox: st.ox, oy: st.oy, a: st.a - 2 * Math.PI * Math.round(st.a / (2 * Math.PI)) } }; setPres(false); },
      tourner: () => { st.auto = !st.auto; setTourne(st.auto); },
    };
    const down = (e) => {
      c.setPointerCapture(e.pointerId);
      doigts.set(e.pointerId, pos(e));
      st.drag = { p: pos(e), moved: doigts.size > 1 ? 99 : 0, pince: doigts.size > 1 ? ecart() : null };
    };
    const move = (e) => {
      const p = pos(e);
      if (doigts.has(e.pointerId)) doigts.set(e.pointerId, p);
      if (st.drag && doigts.size > 1) {
        const n = ecart(), o = st.drag.pince || n;
        arret();
        st.ox += n.x - o.x; st.oy += n.y - o.y;
        zoomer(n.d / o.d, n.x, n.y, Math.atan2(Math.sin(n.t - o.t), Math.cos(n.t - o.t)));
        st.drag.pince = n;
        dit();
        return;
      }
      if (st.drag) {
        const dx = p[0] - st.drag.p[0], dy = p[1] - st.drag.p[1];
        st.drag.moved += Math.abs(dx) + Math.abs(dy); st.drag.p = p;
        if (st.drag.moved < 5) return;
        arret();
        st.ox += dx; st.oy += dy;
        dit();
      } else {
        const id = pick(p[0], p[1]);
        st.hover = id; setHover(id ? { id, x: p[0], y: p[1] } : null);
        c.style.cursor = id ? 'pointer' : 'grab';
      }
    };
    const up = (e) => {
      const p = pos(e);
      doigts.delete(e.pointerId);
      if (doigts.size) { st.drag = { p: [...doigts.values()][0], moved: 99, pince: null }; return; }
      if (st.drag && st.drag.moved < 5 && e.type === 'pointerup') { const id = pick(p[0], p[1], e.pointerType === 'mouse' ? 14 : 22); if (id) { arret(); onOpen(id); } }
      st.drag = null;
    };
    const wheel = (e) => { e.preventDefault(); const p = pos(e); arret(); zoomer(Math.exp(-e.deltaY * (e.ctrlKey ? 0.008 : 0.0015)), p[0], p[1]); dit(); };
    // sans cela, le téléphone envoie un second toucher à la fiche qui vient de s'ouvrir sous le doigt
    const fin = (e) => { if (e.cancelable) e.preventDefault(); };
    c.addEventListener('touchend', fin, { passive: false });
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerdown', down); c.addEventListener('pointermove', move); c.addEventListener('pointerup', up);
    c.addEventListener('wheel', wheel, { passive: false });
    return () => {
      cancelAnimationFrame(raf); ro.disconnect();
      c.removeEventListener('pointerdown', down); c.removeEventListener('pointermove', move); c.removeEventListener('pointerup', up);
      c.removeEventListener('wheel', wheel); c.removeEventListener('touchend', fin); c.removeEventListener('pointercancel', up);
    };
  }, [pts, model, selected, fontFamily]); // eslint-disable-line

  const hp = hover && pts.find((p) => p.id === hover.id);
  return (
    <div className="ciel">
      <canvas ref={ref} aria-label={`Constellation des ${pts.length} personnes les plus proches`} />
      <div className={'ciel-intro' + (pres ? ' efface' : '')} ref={intro}>
        <h2>Constellation</h2>
        <p>Les {pts.length} personnes les plus proches de Carole et Olivier, reliées à leurs parents.<span> Plus un point est loin du centre, plus la génération est ancienne. Une couleur par grand-parent ; en gris, les frères, sœurs et proches.</span> Touchez un point pour ouvrir sa fiche.</p>
      </div>
      <div className="zoom ciel-outils">
        <button className="z-text" aria-pressed={tourne} onClick={() => outils.current.tourner()}>{tourne ? 'Arrêter' : 'Faire tourner'}</button>
        {pres && <button className="z-text" onClick={() => outils.current.tout()}>Tout voir</button>}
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
