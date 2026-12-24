'use client';
// La recherche du bandeau : personnes, récits et textes des fiches, en trois groupes (moteur : lib/recherche.js).
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import Icone from './Icone';
import Rond from './Rond';
import { portraitDe } from '@/lib/photos';
import { years } from '@/lib/model';
import { chercher } from '@/lib/recherche';
import { shortName } from '@/lib/names';
import { BRANCHES } from '@/lib/colors';

const PEU = { personnes: 6, recits: 3, faits: 6 }; // réponses montrées d'abord dans chaque groupe, quand il y en a dans plusieurs
const TITRE = { personnes: 'Personnes', recits: 'Anecdotes', faits: 'Dans les fiches' };

const Extrait = ({ x }) => <span className="r-sub">{x.map((y, i) => (y.m ? <mark key={i}>{y.t}</mark> : y.t))}</span>;

// onPersonne(id), onRecit(rang), onFait(id, place dans la fiche)
export default function Recherche({ model, phone, ouverte, setOuverte, champ, onPersonne, onRecit, onFait }) {
  const P = model.P;
  const [q, setQ] = useState('');
  const [vue, setVue] = useState(false); // la liste est affichée
  const [ici, setIci] = useState(0); // réponse choisie au clavier
  const [tout, setTout] = useState([]); // groupes dépliés
  const liste = useRef(null);
  const qd = useDeferredValue(q); // la frappe reste fluide sur un petit téléphone
  const r = useMemo(() => chercher(model, qd), [model, qd]);
  const groupes = useMemo(() => {
    const g = ['personnes', 'recits', 'faits'].filter((k) => r[k].length);
    return g.map((k) => {
      const n = tout.includes(k) || g.length === 1 ? 60 : PEU[k];
      return { k, n: k === 'faits' ? r.nFaits : r[k].length, l: r[k].slice(0, n) };
    });
  }, [r, tout]);
  const plat = groupes.flatMap((g) => g.l.map((x) => ({ k: g.k, x })));
  const nPersonnes = Object.keys(P).length;

  // la réponse choisie avec les flèches reste visible
  useEffect(() => { const e = ici > 0 && liste.current && liste.current.querySelector('button.on'); if (e) e.scrollIntoView({ block: 'nearest' }); }, [ici]);

  const fermer = () => { setVue(false); setOuverte(false); if (champ.current) champ.current.blur(); };
  const choisir = ({ k, x }) => {
    // une personne : la recherche est finie ; un texte : on garde le mot, pour revenir lire les autres réponses
    if (k === 'personnes') { setQ(''); onPersonne(x); }
    if (k === 'recits') onRecit(x.i);
    if (k === 'faits') onFait(x.id, x.pos);
    fermer();
  };
  let rang = -1;
  return (
    <div className={'search' + (ouverte ? ' ouverte' : '')} role="combobox" aria-expanded={vue && plat.length > 0} aria-haspopup="listbox">
      <Icone n="loupe" />
      <input
        ref={champ} type="search" value={q} placeholder={phone ? 'Un nom, un lieu, un mot' : 'Chercher un nom, un lieu, un métier, un mot'}
        aria-label={`Chercher parmi ${nPersonnes.toLocaleString('fr-FR')} personnes, les anecdotes et les archives`}
        onChange={(e) => { setQ(e.target.value); setVue(true); setIci(0); setTout([]); }}
        onFocus={(e) => { setVue(true); setIci(0); if (phone) setOuverte(true); if (q) e.target.select(); }}
        onBlur={() => setTimeout(() => { setVue(false); setOuverte(false); }, 150)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setIci(Math.min(ici + 1, plat.length - 1)); }
          if (e.key === 'ArrowUp') { e.preventDefault(); setIci(Math.max(ici - 1, 0)); }
          if (e.key === 'Enter' && plat[ici]) choisir(plat[ici]);
          if (e.key === 'Escape') fermer();
        }}
      />
      {vue && plat.length > 0 && (
        <ul className="results" role="listbox" ref={liste}>
          {groupes.map((g) => (
            <li key={g.k} role="presentation">
              {(groupes.length > 1 || g.k !== 'personnes') && <h3>{TITRE[g.k]}</h3>}
              <ul role="group" aria-label={TITRE[g.k]}>
                {g.l.map((x) => {
                  rang++;
                  const i = rang, id = g.k === 'personnes' ? x : x.id;
                  const br = id && BRANCHES[model.branchOf[id]];
                  return (
                    <li key={g.k + i} role="option" aria-selected={i === ici}>
                      <button className={i === ici ? 'on' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => choisir({ k: g.k, x })}>
                        {g.k === 'recits' ? <span className="info-i" aria-hidden="true">i</span> : portraitDe(P[id]) ? <Rond p={P[id]} t={96} /> : <i style={{ background: br ? br.c : '#C4CFD4' }} />}
                        <span className="r-name">{g.k === 'recits' ? x.t : g.k === 'personnes' ? P[x].n : shortName(P, x.id)}</span>
                        {g.k === 'personnes'
                          ? <span className="r-sub">{[years(P[x], true), P[x].job].filter(Boolean).join(', ')}</span>
                          : <Extrait x={x.x} />}
                      </button>
                    </li>
                  );
                })}
              </ul>
              {g.n > g.l.length && !tout.includes(g.k) && groupes.length > 1 && (
                <button className="r-plus" onMouseDown={(e) => e.preventDefault()} onClick={() => setTout([...tout, g.k])}>
                  {g.k === 'recits' ? `Voir les ${g.n} anecdotes` : g.k === 'personnes' ? `Voir plus de personnes (${g.n > 199 ? 'plus de 200' : g.n} en tout)` : `Voir plus de réponses (${g.n} en tout)`}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {vue && q.trim().length > 1 && qd === q && plat.length === 0 && <div className="results empty">Rien trouvé. Essayez un nom de famille, un lieu, ou un seul mot, comme « notaire » ou « incendie ».</div>}
    </div>
  );
}
