'use client';
import { useMemo, useState, useEffect, Fragment } from 'react';
import { keyYear, century, MARQUANTS } from '@/lib/recits';
import Rond from './Rond';

// La fiabilité en mots : un pourcentage seul ne dit rien au lecteur.
const fiabilite = (f) => (f >= 85 ? 'bien documenté' : f >= 65 ? 'en grande partie documenté' : f >= 45 ? 'en partie supposé' : 'surtout une hypothèse');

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
  const [only, setOnly] = useState(false); // seulement les plus marquants
  // liste en ordre chronologique, rangée par siècle ; les récits de vue d'ensemble à la fin
  const groups = useMemo(() => {
    const rows = N.map((n, i) => ({ i, n, y: keyYear(n), star: MARQUANTS.has(n.t) }))
      .filter((r) => (!theme || r.n.th === theme) && (!only || r.star));
    const dated = rows.filter((r) => r.y != null).sort((a, b) => a.y - b.y || (a.n.a || 0) - (b.n.a || 0));
    const out = [];
    for (const r of dated) {
      const c = century(r.y);
      if (!out.length || out[out.length - 1].h !== c) out.push({ h: c, rows: [] });
      out[out.length - 1].rows.push(r);
    }
    const wide = rows.filter((r) => r.y == null).sort((a, b) => (a.n.a || 0) - (b.n.a || 0));
    if (wide.length) out.push({ h: 'Sur plusieurs siècles', rows: wide });
    return out;
  }, [N, theme, only]);
  const count = groups.reduce((k, g) => k + g.rows.length, 0);
  // un récit au hasard, parmi ceux de la liste affichée (thème et « marquants » compris)
  const pool = useMemo(() => groups.flatMap((g) => g.rows.map((r) => r.i)), [groups]);
  const auHasard = (sauf) => {
    const c = pool.length > 1 ? pool.filter((i) => i !== sauf) : pool;
    return c.length ? c[Math.floor(Math.random() * c.length)] : null;
  };
  // sur grand écran, la partie droite montre toujours un premier récit, tiré au hasard
  useEffect(() => {
    if (cur == null && openIndex == null && window.innerWidth > 760) setCur(auHasard(null));
  }, []); // eslint-disable-line
  const n = cur != null ? N[cur] : null;
  const P = model.P;

  return (
    <div className="recits">
      <div className={'recits-list' + (n ? ' has-open' : '')}>
        <header>
          <h2>Récits</h2>
          <p>{N.length} histoires tirées de l'arbre, de la plus ancienne à la plus récente. Une barre dit à quel point chacune est sûre.</p>
          <div className="seg recits-seg">
            <button className={!only ? 'on' : ''} onClick={() => setOnly(false)}>Tous les récits</button>
            <button className={only ? 'on' : ''} onClick={() => setOnly(true)}>★ Les plus marquants</button>
          </div>
          <label className="theme-pick">
            <span>Thème</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="">Tous les thèmes</option>
              {themes.map(([t, k]) => <option key={t} value={t}>{t} ({k})</option>)}
            </select>
          </label>
        </header>
        {count === 0 && <p className="r-empty">Aucun récit marquant dans ce thème. Choisissez « Tous les récits » ou un autre thème.</p>}
        {groups.map((g) => (
          <Fragment key={g.h}>
            <h3 className="r-cent">{g.h}</h3>
            <ol>
              {g.rows.map(({ i, n: x, star }) => (
                <li key={i}>
                  <button className={cur === i ? 'on' : ''} onClick={() => setCur(i)}>
                    <span className="r-p">{x.p}</span>
                    <span className="r-t">{star && <span className="r-star" aria-label="Récit marquant">★ </span>}{x.t}</span>
                    <span className="r-th">{x.th}</span>
                  </button>
                </li>
              ))}
            </ol>
          </Fragment>
        ))}
      </div>
      {!n && (
        <div className="recit-empty">
          <p>Choisissez un récit dans la liste.</p>
          <p>Les récits marqués d'une étoile sont les plus marquants.</p>
        </div>
      )}
      {n && (
        <article className="recit">
          <button className="close" onClick={() => setCur(null)} aria-label="Fermer le récit">×</button>
          <button className="r-next" onClick={() => setCur(auHasard(cur))} title="Un autre récit, au hasard">Récit suivant ›</button>
          <p className="r-meta">{n.p}, {n.th}</p>
          <h2>{n.t}</h2>
          <div className="fiab" title="Fiabilité estimée">
            <div className="fiab-bar"><i style={{ width: `${n.fi}%` }} /></div>
            <span>{fiabilite(n.fi)[0].toUpperCase() + fiabilite(n.fi).slice(1)} (fiabilité estimée à {n.fi} %)</span>
          </div>
          {n.x.map((t, i) => <p key={i}>{t}</p>)}
          <Figure f={n.f} />
          {n.hy && <p className="hy"><strong>À vérifier : </strong>{n.hy}</p>}
          {(n.ids || []).length > 0 && (
            <>
              <h3 className="r-sous">Les personnes de ce récit</h3>
              <div className="chips">
                {n.ids.filter((id) => P[id]).map((id) => (
                  <button key={id} className="chip chip-ph" onClick={() => onOpen(id)}><Rond p={P[id]} /><span>{P[id].n}</span></button>
                ))}
              </div>
            </>
          )}
          <div className="actions">
            {n.m && n.m.wb && <button onClick={() => onVoyage('wibaux')}>Suivre le voyage sur la carte</button>}
            {n.m && n.m.y && !n.m.wb && <button onClick={() => onMap(n.m.pid || null, n.m.y)}>Voir la carte en {n.m.y}</button>}
          </div>
          {n.L && n.L.length > 0 && (
            <>
            <h3 className="r-sous">Pour en savoir plus</h3>
            <ul className="links">
              {n.L.map(([t, u], i) => <li key={i}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}
            </ul>
            </>
          )}
          {n.s && <p className="src">Origine des données : {n.s}</p>}
        </article>
      )}
    </div>
  );
}
