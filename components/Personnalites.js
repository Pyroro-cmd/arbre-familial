'use client';
// Les personnalités connues liées à la famille : étoile sur les cartes, bloc dans la fiche, liste complète.
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PERSONNALITES, TYPES, SURETE, persoBy, imgPerso } from '@/lib/personnalites';
import { shortName } from '@/lib/names';
import { borner, cadrage } from '@/lib/photos';
import Icone from './Icone';
import { useCouche } from '@/lib/retour';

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

function Une({ model, p, lien, proches, onOpen, onRecit }) {
  const i = recitDe(model, p);
  const [grand, setGrand] = useState(false);
  return (
    <li className={p.img ? `avec-img${grand ? ' grand' : ''}${p.img.length > 1 ? ' deux' : ''}` : undefined}>
      {p.img && <ImagesPerso p={p} grand={grand} onClick={() => setGrand(!grand)} />}
      <div>
        {lien && <small>{lien}</small>}
        <strong>{p.nom}</strong>
        <span>{p.qui}{p.d ? ` (${p.d})` : ''}</span>
        {proches && (
          <ul className="perso-proches">
            {p.l.filter(([id]) => model.P[id]).map(([id, t]) => <li key={id}>Pour <button className="linkbtn" onClick={() => onOpen(id)}>{shortName(model.P, id)}</button> : {t[0].toLowerCase() + t.slice(1)}</li>)}
          </ul>
        )}
        {(SURETE[p.s] || p.doute) && <em>{p.doute || SURETE[p.s]}</em>}
        {(i >= 0 || p.u) && (
          <p>
            {i >= 0 && <button className="linkbtn" onClick={() => onRecit(i)}>Lire le récit</button>}
            {p.u && <a href={p.u} target="_blank" rel="noreferrer">Voir la source</a>}
          </p>
        )}
        {p.img && p.img.map((x) => <div key={x.f} className="perso-legende">{(grand || proches) && `${x.t}. `}<a href={x.u} target="_blank" rel="noreferrer">{x.c}</a></div>)}
      </div>
    </li>
  );
}

export function Fenetre({ model, id, onOpen, onRecit, onClose }) {
  const [toutes, setToutes] = useState(!id);
  const ref = useRef(null);
  useCouche(true, onClose);
  useEffect(() => {
    const d = ref.current, avant = document.activeElement;
    d.showModal();
    return () => { if (avant && avant.focus) avant.focus(); };
  }, []);
  const fin = (f) => (...a) => { onClose(); f(...a); };
  const outils = { model, onOpen: fin(onOpen), onRecit: fin((i) => onRecit(i, id)) };
  return createPortal(
    <dialog ref={ref} className="perso-fen" aria-label="Personnalités liées à la famille" onClose={onClose}
      onKeyDown={(e) => { if (e.key === 'Escape') e.stopPropagation(); }} onClick={(e) => { e.stopPropagation(); if (e.target === ref.current) onClose(); }}>
      <div>
        <button className="close" onClick={onClose} aria-label="Fermer"><Icone n="fermer" /></button>
        <h2>{toutes ? 'Les personnalités autour de la famille' : shortName(model.P, id)}</h2>
        {toutes
          ? Object.entries(TYPES).map(([k, t]) => (
            <section key={k}>
              <h3>{t}</h3>
              <ul className="perso-liste">{PERSONNALITES.filter((p) => p.k === k).map((p) => <Une key={p.nom} p={p} proches {...outils} />)}</ul>
            </section>
          ))
          : <ul className="perso-liste">{persoBy[id].map((x) => <Une key={x.p.nom} {...x} {...outils} />)}</ul>}
        {!toutes && <button className="perso-toutes" onClick={() => setToutes(true)}>Voir toutes les personnalités</button>}
      </div>
    </dialog>, document.body);
}

// L'étoile posée sur une carte.
export function EtoilePerso({ model, id, onOpen, onRecit, long = false }) {
  const [vue, setVue] = useState(false);
  const l = persoBy[id];
  if (!l) return null;
  const t = `Personnalités liées : ${l.map((x) => x.p.nom).join(', ')}`;
  return (
    <>
      {long
        ? <button className="carte-recit" onClick={() => setVue(true)} aria-label={t}><span className="info-i etoile-p" aria-hidden="true"><Icone n="etoile" t={14} /></span><span>{l[0].p.nom}{l.length > 1 ? ` et ${l.length - 1} autre${l.length > 2 ? 's' : ''}` : ''}</span></button>
        : <button className="info-i etoile-p" onClick={(e) => { e.stopPropagation(); setVue(true); }} title={t} aria-label={t}><Icone n="etoile" t={15} /></button>}
      {vue && <Fenetre model={model} id={id} onOpen={onOpen} onRecit={onRecit} onClose={() => setVue(false)} />}
    </>
  );
}

// En haut de la fiche, une ligne : elle mène au bloc, plus bas.
export function LignePerso({ model, id, onVoir }) {
  const l = persoBy[id];
  if (!l) return null;
  const n = l.length - 1;
  return (
    <button className="ligne-perso" onClick={onVoir}>
      <span className="info-i etoile-p" aria-hidden="true"><Icone n="etoile" t={16} /></span>
      <span><small>{l[0].lien || 'Personnalité liée'}</small><strong>{l[0].p.nom}{n > 0 ? ` et ${n} autre${n > 1 ? 's' : ''}` : ''}</strong></span>
    </button>
  );
}

// Dans la fiche : la liste.
export function BlocPerso({ model, id, onOpen, onRecit }) {
  const l = persoBy[id];
  if (!l) return null;
  return (
    <section className="bloc-perso" id="f-perso">
      <h3><Icone n="etoile" t={18} /> {l.length > 1 ? 'Personnalités liées' : 'Personnalité liée'}</h3>
      <ul className="perso-liste">{l.map((x) => <Une key={x.p.nom} model={model} {...x} onOpen={onOpen} onRecit={onRecit} />)}</ul>
    </section>
  );
}

export function ToutesPerso({ model, onOpen, onRecit }) {
  const [vue, setVue] = useState(false);
  return (
    <>
      <button className="perso-toutes" onClick={() => setVue(true)}><Icone n="etoile" t={16} /> Voir toutes les personnalités</button>
      {vue && <Fenetre model={model} onOpen={onOpen} onRecit={onRecit} onClose={() => setVue(false)} />}
    </>
  );
}
