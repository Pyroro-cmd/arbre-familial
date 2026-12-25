'use client';
// Les personnalités connues liées à la famille : étoile sur les cartes, bloc dans la fiche, liste complète.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { SURETE, persoBy, imgPerso } from '@/lib/personnalites';
import { shortName } from '@/lib/names';
import { borner, cadrage } from '@/lib/photos';
import Icone from './Icone';
import { useCouche } from '@/lib/retour';
import Croix from './Croix';

const recitDe = (model, p) => (p.n ? (model.raw.notices || []).findIndex((x) => x.t.startsWith(p.n)) : -1);

// Les images d'une personnalité : cadrées sur le visage, elles s'ouvrent en entier à la même place quand on en touche une.
function ImagesPerso({ p, grand, onClick }) {
  const ref = useRef(null);
  useEffect(() => { if (grand) ref.current.scrollIntoView({ block: 'center' }); }, [grand]);
  return (
    <div className="perso-imgs" ref={ref}>
      {p.img.map(({ f, t, v }) => (
        <button key={f} className={v ? undefined : 'entiere'} onClick={onClick} aria-expanded={grand} aria-label={`${grand ? 'Réduire' : 'Agrandir'} l'image : ${t}`}>
          <img key={grand} src={imgPerso(f)} alt={t} loading="lazy" onLoad={grand ? undefined : borner(v)} style={grand || !v ? undefined : cadrage(v)} />
        </button>
      ))}
    </div>
  );
}

function Une({ model, p, lien, onRecit }) {
  const i = recitDe(model, p);
  const [grand, setGrand] = useState(false);
  return (
    <li className={p.img ? `avec-img${grand ? ' grand' : ''}${p.img.length > 1 ? ' deux' : ''}` : undefined}>
      {p.img && <ImagesPerso p={p} grand={grand} onClick={() => setGrand(!grand)} />}
      <div>
        {lien && <small>{lien}</small>}
        <strong>{p.nom}</strong>
        <span>{p.qui}{p.d ? ` (${p.d})` : ''}</span>
        {(SURETE[p.s] || p.doute) && <em>{p.doute || SURETE[p.s]}</em>}
        {(i >= 0 || p.u) && (
          <p>
            {i >= 0 && <button className="linkbtn" onClick={() => onRecit(i)}>Lire l'anecdote</button>}
            {p.u && <a href={p.u} target="_blank" rel="noreferrer">Voir la source</a>}
          </p>
        )}
        {p.img && p.img.map((x) => <div key={x.f} className="perso-legende">{grand && `${x.t}. `}<a href={x.u} target="_blank" rel="noreferrer">{x.c}</a></div>)}
      </div>
    </li>
  );
}

// aller à la page des personnalités, d'où que l'on soit (App.js écoute)
export const voirToutes = () => window.dispatchEvent(new Event('voir-personnalites'));

function Fenetre({ model, id, onRecit, onClose }) {
  const ref = useRef(null);
  useCouche(true, onClose);
  useEffect(() => {
    const d = ref.current, avant = document.activeElement;
    d.showModal();
    return () => { if (avant && avant.focus) avant.focus(); };
  }, []);
  const fin = (f) => (...a) => { onClose(); f(...a); };
  const outils = { model, onRecit: fin((i) => onRecit(i, id)) };
  return createPortal(
    <dialog ref={ref} className="perso-fen" aria-label="Personnalités liées à la famille" onClose={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') e.stopPropagation(); }} onClick={(e) => { e.stopPropagation(); if (e.target === ref.current) onClose(); }}>
      <div>
        <Croix onClick={onClose} />
        <h2>{shortName(model.P, id)}</h2>
        <ul className="perso-liste">{persoBy[id].map((x) => <Une key={x.p.nom} {...x} {...outils} />)}</ul>
        <button className="perso-toutes" onClick={fin(voirToutes)}>Voir toutes les personnalités</button>
      </div>
    </dialog>, document.body);
}

// L'étoile posée sur une carte.
export function EtoilePerso({ model, id, onRecit, long = false }) {
  const [vue, setVue] = useState(false);
  const l = persoBy[id];
  if (!l) return null;
  const t = `Personnalités liées : ${l.map((x) => x.p.nom).join(', ')}`;
  return (
    <>
      {long
        ? <button className="carte-recit" onClick={() => setVue(true)} aria-label={t}><span className="info-i etoile-p" aria-hidden="true"><Icone n="etoile" t={14} /></span><span>{l[0].p.nom}{l.length > 1 ? ` et ${l.length - 1} autre${l.length > 2 ? 's' : ''}` : ''}</span></button>
        : <button className="info-i etoile-p" onClick={(e) => { e.stopPropagation(); setVue(true); }} title={t} aria-label={t}><Icone n="etoile" t={15} /></button>}
      {vue && <Fenetre model={model} id={id} onRecit={onRecit} onClose={() => setVue(false)} />}
    </>
  );
}

// Dans la fiche : la liste.
export function BlocPerso({ model, id, onRecit }) {
  const l = persoBy[id];
  return l ? <ul className="perso-liste">{l.map((x) => <Une key={x.p.nom} model={model} {...x} onRecit={onRecit} />)}</ul> : null;
}

export function ToutesPerso() {
  return <button className="perso-toutes" onClick={voirToutes}><Icone n="etoile" t={16} /> Voir toutes les personnalités</button>;
}
