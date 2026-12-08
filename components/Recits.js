'use client';
import { useMemo, useState, useEffect } from 'react';

function Figure({ f }) {
  if (!f) return null;
  if (f.k === 'nums') {
    return (
      <div className="fig-nums">
        {f.r.map(([n, l], i) => (
          <div key={i}><strong>{n}</strong><span>{l}</span></div>
        ))}
      </div>
    );
  }
  if (f.k === 'bars') {
    const max = Math.max(...f.r.flatMap((r) => r.slice(1).map(Number)));
    return (
      <figure className="fig-bars">
        {f.h && <figcaption>{f.h}</figcaption>}
        {f.r.map(([lab, ...vals], i) => (
          <div key={i} className="bar-row">
            <span className="bar-l">{lab}</span>
            <div className="bar-v">
              {vals.map((v, j) => (
                <div key={j} className={'bar b' + j} style={{ width: `${(v / max) * 100}%` }}>
                  <span>{String(v).replace('.', ',')}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {f.l && (
          <div className="bar-legend">{f.l.map((l, j) => <span key={j}><i className={'b' + j} />{l}</span>)}</div>
        )}
      </figure>
    );
  }
  return null;
}

export default function Recits({ model, openIndex, onOpen, onMap, onVoyage }) {
  const N = model.raw.notices || [];
  const [theme, setTheme] = useState('');
  const [cur, setCur] = useState(openIndex ?? null);
  useEffect(() => { if (openIndex != null) setCur(openIndex); }, [openIndex]);
  const themes = useMemo(() => {
    const c = {};
    N.forEach((n) => (c[n.th] = (c[n.th] || 0) + 1));
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [N]);
  const list = useMemo(() => N.map((n, i) => [i, n]).filter(([, n]) => !theme || n.th === theme).sort((a, b) => (a[1].a || 0) - (b[1].a || 0)), [N, theme]);
  const n = cur != null ? N[cur] : null;
  const P = model.P;

  return (
    <div className="recits">
      <div className={'recits-list' + (n ? ' has-open' : '')}>
        <header>
          <h2>Récits</h2>
          <p>{N.length} histoires tirées de l'arbre, de la plus ancienne à la plus récente. Chacune indique sa fiabilité.</p>
          <div className="themes">
            <button className={!theme ? 'on' : ''} onClick={() => setTheme('')}>Tous</button>
            {themes.map(([t, k]) => (
              <button key={t} className={theme === t ? 'on' : ''} onClick={() => setTheme(t)}>{t} <small>{k}</small></button>
            ))}
          </div>
        </header>
        <ol>
          {list.map(([i, x]) => (
            <li key={i}>
              <button className={cur === i ? 'on' : ''} onClick={() => setCur(i)}>
                <span className="r-p">{x.p}</span>
                <span className="r-t">{x.t}</span>
                <span className="r-th">{x.th}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      {n && (
        <article className="recit">
          <button className="close" onClick={() => setCur(null)} aria-label="Fermer le récit">×</button>
          <p className="r-meta">{n.p}, {n.th}</p>
          <h2>{n.t}</h2>
          <div className="fiab" title="Fiabilité estimée">
            <div className="fiab-bar"><i style={{ width: `${n.fi}%` }} /></div>
            <span>Fiabilité estimée : {n.fi} %</span>
          </div>
          {n.x.map((t, i) => <p key={i}>{t}</p>)}
          <Figure f={n.f} />
          {n.hy && <p className="hy"><strong>À vérifier : </strong>{n.hy}</p>}
          {(n.ids || []).length > 0 && (
            <div className="chips">
              {n.ids.filter((id) => P[id]).map((id) => (
                <button key={id} className="chip" onClick={() => onOpen(id)}><span>{P[id].n}</span></button>
              ))}
            </div>
          )}
          <div className="actions">
            {n.m && n.m.wb && <button onClick={() => onVoyage('wibaux')}>Suivre le voyage sur la carte</button>}
            {n.m && n.m.y && !n.m.wb && <button onClick={() => onMap(n.m.pid || null, n.m.y)}>Voir la carte en {n.m.y}</button>}
          </div>
          {n.L && n.L.length > 0 && (
            <ul className="links">
              {n.L.map(([t, u], i) => <li key={i}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}
            </ul>
          )}
          {n.s && <p className="src">Origine des données : {n.s}</p>}
        </article>
      )}
    </div>
  );
}
