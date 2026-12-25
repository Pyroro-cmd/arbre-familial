'use client';
import Icone from './Icone';
import { useMemo, useState, useEffect, useRef, Fragment } from 'react';
import { keyYear, century, MARQUANTS, imagesDuRecit, vuesDesLieux } from '@/lib/recits';
import { borner, cadrage, vignette } from '@/lib/photos';
import Rond from './Rond';
import CeJour from './CeJour';
import { useCouche } from '@/lib/retour';
import { useBalayer } from '@/lib/glisser';
import Croix from './Croix';
import { voirToutes } from './Personnalites';
import { imgPerso } from '@/lib/personnalites';

// La fiabilité en mots : un pourcentage seul ne dit rien au lecteur.
const fiabilite = (f) => (f >= 85 ? 'bien documentée' : f >= 65 ? 'en grande partie documentée' : f >= 45 ? 'en partie supposée' : 'surtout une hypothèse');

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

// Les images d'un récit : portraits de ses personnages, document ou lieu, avec leur source.
function Images({ liste, P, onOpen }) {
  const [ko, setKo] = useState([]);
  const l = liste.filter((x) => !ko.includes(x.im.src));
  if (!l.length) return null;
  const visage = l[0].im.k === 'photo' || l[0].im.k === 'portrait';
  const img = (x) => {
    const v = visage && x.im.v ? { ...x.im.v, r: Math.min(0.5, x.im.v.r * 1.35) } : null;
    return <img src={x.im.src} alt={x.legende} className={x.im.entiere ? 'entiere' : undefined} onLoad={borner(v)} onError={() => setKo((k) => [...k, x.im.src])} style={v ? cadrage(v) : undefined} />;
  };
  return (
    <div className={'r-images' + (visage ? ' r-visages' : '') + (l.length > 3 ? ' r-quatre' : '')}>
      {l.map((x) => (
        <figure key={x.im.src}>
          {x.id ? <button onClick={() => onOpen(x.id)} title={`Ouvrir la fiche de ${P[x.id].n}`}>{img(x)}</button> : x.im.entiere ? <a className="cadre" href={x.im.src} target="_blank" rel="noreferrer" title="Voir en grand">{img(x)}</a> : visage ? <span className="cadre">{img(x)}</span> : img(x)}
          <figcaption>
            {x.legende}
            {x.note && <span>{x.note}</span>}
            {(x.im.s || x.im.l) && <small>{x.im.u ? <a href={x.im.u} target="_blank" rel="noreferrer">{x.im.s || 'Source'}</a> : x.im.s}{x.im.l ? ` (${x.im.l})` : ''}</small>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export default function Recits({ model, openIndex, demande, debut, retour, onOuvert, onOpen, onMap, onVoyage, onQuestions }) {
  const N = model.raw.notices || [];
  const [theme, setTheme] = useState('');
  const [cur, setCur] = useState(openIndex ?? null);
  const [deListe, setDeListe] = useState(false); // téléphone : ouvert depuis la liste, « retour » y ramène
  useEffect(() => { if (openIndex != null) { setCur(openIndex); setDeListe(false); } }, [openIndex, demande]);
  // téléphone : l'onglet Récits touché encore une fois, ou un retour : la liste
  const vuDebut = useRef(debut);
  useEffect(() => { if (vuDebut.current !== debut) { vuDebut.current = debut; if (window.innerWidth <= 760) setCur(null); } }, [debut]);
  useEffect(() => { onOuvert(cur); }, [cur]); // eslint-disable-line
  useCouche(deListe && cur != null, () => setCur(null), true);
  const choisir = (i) => { if (cur == null) setDeListe(window.innerWidth <= 760); setCur(i); };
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
  const images = useMemo(() => { const v = vuesDesLieux(P); return N.map((x) => imagesDuRecit(x, P, v)); }, [N, P]);
  // téléphone : quelques récits marquants, en images, les plus proches de nous d'abord
  const une = useMemo(() => N.map((n, i) => ({ n, i, y: keyYear(n) })).filter((x) => MARQUANTS.has(x.n.t) && images[x.i][0]).sort((a, b) => (b.y || 0) - (a.y || 0))
    .filter((x, k, l) => l.findIndex((z) => images[z.i][0].im.src === images[x.i][0].im.src) === k).slice(0, 8), [N, images]); // jamais deux fois le même visage
  // la liste suit le récit ouvert
  const liste = useRef(null);
  useEffect(() => { const b = liste.current && liste.current.querySelector('li .on'); if (b) b.scrollIntoView({ block: 'nearest' }); }, [cur]);
  // récit précédent et suivant : dans l'ordre de la liste affichée
  const pos = pool.indexOf(cur);
  const avant = pos > 0 ? pool[pos - 1] : null;
  const sens = useRef(1); // vers quel côté le nouveau récit arrive
  const apres = pos >= 0 && pos < pool.length - 1 ? pool[pos + 1] : pos < 0 && pool.length ? pool[0] : null;

  const vers = (i, s) => { if (i == null) return; sens.current = s; setCur(i); };
  const page = useBalayer({ gauche: () => vers(apres, 1), droite: () => vers(avant, -1) }); // téléphone : balayer pour lire le suivant

  return (
    <div className="recits">
      <div className={'recits-list' + (n ? ' has-open' : '')} ref={liste}>
        <header>
          <h2>Anecdotes</h2>
          <p>{N.length} histoires tirées de l'arbre.</p>
          {une.length > 0 && (
            <div className="r-une">
              <h3>Pour commencer</h3>
              <div>
                <button onClick={voirToutes}>
                  <img src={imgPerso('ma1775v.jpg')} alt="" loading="lazy" style={{ objectPosition: '50% 20%' }} />
                  <strong>Les personnalités autour de la famille</strong><small>De Marie-Antoinette à Kathy Kelly</small>
                </button>
                {une.map(({ i, n: x }) => { const im = images[i][0].im; return (
                <button key={i} onClick={() => choisir(i)}>
                  <img src={im.v ? vignette({ src: im.src, v: im.v }, 384) : im.src} alt="" loading="lazy" onError={(e) => { if (e.currentTarget.src !== im.src) e.currentTarget.src = im.src; }} />
                  <strong>{x.t}</strong><small>{x.p}</small>
                </button>); })}
              </div>
            </div>
          )}
          <CeJour model={model} onOpen={onOpen} />
          <div className="seg recits-seg">
            <button className={!only ? 'on' : ''} onClick={() => setOnly(false)}>Toutes</button>
            <button className={only ? 'on' : ''} onClick={() => setOnly(true)}>Les plus marquantes</button>
            <button onClick={voirToutes}>Personnalités</button>
          </div>
          <label className="theme-pick">
            <span>Thème</span>
            <select value={theme} onChange={(e) => setTheme(e.target.value)}>
              <option value="">Tous les thèmes</option>
              {themes.map(([t, k]) => <option key={t} value={t}>{t} ({k})</option>)}
            </select>
          </label>
          <button className="r-hasard" onClick={() => choisir(auHasard(cur))}><span className="r-long">Lire une anecdote au hasard</span><span className="r-court">Au hasard</span></button>
          <button className="r-hasard r-questions" onClick={onQuestions}>Il manque des histoires : les questions à poser en famille</button>
          {groups.length > 3 && <nav className="r-siecles" aria-label="Aller à un siècle">{groups.map((g, i) => <button key={g.h} onClick={() => liste.current.querySelectorAll('.r-cent')[i].scrollIntoView({ behavior: 'smooth', block: 'start' })}>{g.h.replace(' siècle', '')}</button>)}</nav>}
        </header>
        {count === 0 && <p className="r-empty">Aucune anecdote marquante dans ce thème. Choisissez « Toutes » ou un autre thème.</p>}
        {groups.map((g) => (
          <Fragment key={g.h}>
            <h3 className="r-cent">{g.h}</h3>
            <ol>
              {g.rows.map(({ i, n: x, star }) => (
                <li key={i}>
                  <button className={cur === i ? 'on' : ''} onClick={() => choisir(i)}>
                    {images[i][0] && images[i][0].id && <Rond p={P[images[i][0].id]} className="r-vig" />}
                    <span className="r-p">{x.p}</span>
                    <span className="r-t">{star && <span className="r-star" role="img" aria-label="Anecdote marquante"><Icone n="etoile" t={13} /> </span>}{x.t}</span>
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
          <p>Choisissez une anecdote dans la liste.</p>
          <p>Une étoile signale les plus marquantes.</p>
        </div>
      )}
      {n && (
        <article className={'recit' + (sens.current < 0 ? ' de-gauche' : '')} key={cur} ref={page}>
          <Croix onClick={retour ? retour.aller : () => setCur(null)} quoi="l'anecdote" />
          {retour && <button className="r-retour" onClick={retour.aller}><Icone n="gauche" t={14} /> Revenir {retour.ou}</button>}
          <div className="r-nav">
            <button disabled={avant == null} onClick={() => vers(avant, -1)} title={avant != null ? N[avant].t : undefined} aria-label="Anecdote précédente"><Icone n="gauche" t={14} /> Précédent</button>
            <button disabled={apres == null} onClick={() => vers(apres, 1)} title={apres != null ? N[apres].t : undefined} aria-label="Anecdote suivante">Suivant <Icone n="droite" t={14} /></button>
          </div>
          <p className="r-meta">{n.p}, {n.th.toLowerCase()} <span className={'conf conf-' + (n.fi >= 65 ? 'sur' : n.fi >= 45 ? 'probable' : 'averifier')}>{fiabilite(n.fi)}</span></p>
          <h2>{n.t}</h2>
          <Images liste={images[cur]} P={P} onOpen={onOpen} />
          {n.x.map((t, i) => <p key={i}>{t}</p>)}
          <Figure f={n.f} />
          {n.hy && <p className="hy"><strong>À vérifier : </strong>{n.hy}</p>}
          {(n.ids || []).length > 0 && (
            <>
              <h3 className="r-sous">Les personnes de cette anecdote</h3>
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
          <p className="src">Cette anecdote est {fiabilite(n.fi)} : nous estimons sa fiabilité à {n.fi} %.{n.s ? ` Origine des données : ${n.s}` : ''}</p>
          {avant != null && <button className="r-apres r-avant" onClick={() => vers(avant, -1)}><Icone n="gauche" t={16} /><small>Anecdote précédente</small>{N[avant].t}</button>}
          {apres != null && <button className="r-apres" onClick={() => vers(apres, 1)}><small>Anecdote suivante</small>{N[apres].t} <Icone n="droite" t={16} /></button>}
        </article>
      )}
    </div>
  );
}
