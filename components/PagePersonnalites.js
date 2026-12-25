'use client';
// Les personnalités autour de la famille : une vraie page, dans Anecdotes (Roman, 25 décembre 2026 : « c'est ça qui est intéressant »).
// Pour chacune, une grande image et une phrase qui dit le lien avec Carole ou Olivier (lib/personnalites.js, lienPerso).
import { useMemo, useState } from 'react';
import { PERSONNALITES, SURETE, lienPerso, imgPerso } from '@/lib/personnalites';
import { relation } from '@/lib/model';
import { shortName, prenom } from '@/lib/names';
import { deQui } from '@/lib/roue';
import Icone from './Icone';

const PARTIES = [
  ['rencontre', 'Ils ont croisé la famille', 'Peints, sauvés de la noyade ou voisins de ranch.'],
  ['famille', 'Ils sont de la famille', ''],
  ['mariage', 'Alliés par un mariage', ''],
];
const recitDe = (model, p) => (p.n ? (model.raw.notices || []).findIndex((x) => x.t.startsWith(p.n)) : -1);
const maj = (t) => t[0].toUpperCase() + t.slice(1);

function Carte({ model, p, lien, onOpen, onRecit }) {
  const i = recitDe(model, p), [grand, setGrand] = useState(false), im = p.img && p.img[0];
  return (
    <li className={'pc' + (im ? '' : ' pc-sans')}>
      {im && (
        <button className={'pc-img' + (grand ? ' grand' : '')} onClick={() => setGrand(!grand)} aria-expanded={grand} aria-label={`${grand ? 'Réduire' : 'Agrandir'} l'image : ${im.t}`}>
          <img src={imgPerso(im.f)} alt={im.t} loading="lazy" style={im.v ? { objectPosition: `${im.v.x * 100}% ${im.v.y * 100}%` } : undefined} />
        </button>
      )}
      {im && <p className="pc-legende">{im.t}</p>}
      <div className="pc-dit">
        <h4>{p.nom}</h4>
        <p className="pc-qui">{maj(p.qui)}{p.d ? ` (${p.d})` : ''}</p>
        {lien && <p className="pc-lien">{lien.t}</p>}
        {(SURETE[p.s] || p.doute) && <p className="pc-doute">{p.doute || SURETE[p.s]}</p>}
        <div className="pc-actions">
          {i >= 0 && <button className="pc-lire" onClick={() => onRecit(i)}><i className="info-i" aria-hidden="true">i</i>Lire l'anecdote</button>}
          {lien && lien.id && <button onClick={() => onOpen(lien.id)}>Voir {shortName(model.P, lien.id)}</button>}
        </div>
        {(p.img || p.u) && (
          <details className="pc-source">
            <summary>Sources et images</summary>
            {(p.img || []).map((x) => <p key={x.f}>{x.t}. <a href={x.u} target="_blank" rel="noreferrer">{x.c}</a></p>)}
            {p.u && <p><a href={p.u} target="_blank" rel="noreferrer">D'où vient cette information</a></p>}
          </details>
        )}
      </div>
    </li>
  );
}

export default function PagePersonnalites({ model, onOpen, onRecit, onAnecdotes }) {
  const P = model.P, [cote, setCote] = useState('');
  const tous = useMemo(() => PERSONNALITES.map((p) => { const lien = lienPerso(P, p, (id) => shortName(P, id)); return { p, lien, cote: lien && lien.id && relation(model, lien.id).root === 'olivier' ? 'o' : 'c' }; }), [P, model]);
  const vus = tous.filter((x) => !cote || x.cote === cote);
  // les cousins très lointains, rangés par ancêtre commun : une phrase pour tous, au lieu de la répéter
  const lointains = useMemo(() => {
    const m = new Map();
    for (const x of tous.filter((y) => y.p.k === 'ancetre')) { const k = x.lien.id; if (!m.has(k)) m.set(k, { id: k, t: x.lien.t, l: [] }); m.get(k).l.push(x); }
    return [...m.values()].sort((a, b) => b.l.length - a.l.length);
  }, [tous]);
  const [ouvert, setOuvert] = useState(null);
  const outils = { model, onOpen, onRecit };
  return (
    <div className="persos">
      <header>
        <div className="seg recits-seg">
          <button onClick={onAnecdotes}>Anecdotes</button>
          <button className="on" aria-current="page"><Icone n="etoile" t={14} /> Personnalités</button>
        </div>
        <h2>Les personnalités autour de la famille</h2>
        <p>{tous.length} personnes connues, et ce qui les relie à Carole ou à Olivier.</p>
        <div className="seg" role="group" aria-label="Côté de la famille">
          {[['', 'Toutes'], ['c', 'Côté Carole'], ['o', 'Côté Olivier']].map(([k, t]) => <button key={k} className={cote === k ? 'on' : ''} aria-pressed={cote === k} onClick={() => setCote(k)}>{t}</button>)}
        </div>
      </header>
      {PARTIES.map(([k, titre, dit]) => { const l = vus.filter((x) => x.p.k === k); return l.length > 0 && (
        <section key={k}>
          <h3>{titre}</h3>
          {dit && !cote && <p className="pc-aide">{dit}</p>}
          <ul className="pcs">{l.map((x) => <Carte key={x.p.nom} {...x} {...outils} />)}</ul>
        </section>); })}
      {cote !== 'o' && (
        <section>
          <h3>Cousins très lointains, peut-être</h3>
          <p className="pc-aide">D'après des arbres publiés en ligne, sans acte lu. Ces ancêtres vivaient onze à quatorze générations avant Carole : ils ont des milliers de descendants.</p>
          {lointains.map((g) => (
            <div className="pl" key={g.id}>
              <p>{g.t.replace(/^(Il|Elle) descendrait( peut-être)?, comme Carole, d(?:'un même (?:couple|ancêtre) : |e )/, 'Comme Carole, ils descendraient de ')} <button className="linkbtn" onClick={() => onOpen(g.id)}>Voir {prenom(P, g.id)}</button></p>
              <ul>
                {g.l.map(({ p }) => { const im = p.img && p.img[0]; return (
                  <li key={p.nom}>
                    <button onClick={() => setOuvert(ouvert === p.nom ? null : p.nom)} aria-expanded={ouvert === p.nom}>
                      {im ? <span className="pl-img"><img src={imgPerso(im.f)} alt="" loading="lazy" style={im.v ? { objectPosition: `${im.v.x * 100}% ${im.v.y * 100}%` } : undefined} /></span> : <span className="pl-img pl-vide" aria-hidden="true"><Icone n="etoile" t={20} /></span>}
                      <strong>{p.nom}</strong><small>{p.qui}</small>
                    </button>
                  </li>); })}
              </ul>
              {g.l.some((x) => x.p.nom === ouvert) && <ul className="pcs pl-plus"><Carte {...g.l.find((x) => x.p.nom === ouvert)} {...outils} /></ul>}
            </div>
          ))}
        </section>
      )}
    </div>
  );
}
