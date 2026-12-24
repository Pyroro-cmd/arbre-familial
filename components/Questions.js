'use client';
// Questions à poser en famille : à lire à table sur le téléphone, ou à imprimer avec des lignes pour écrire (lib/questions.js).
// « Raconter » ouvre la fiche de la personne et son formulaire de souvenir : écrire, parler, ou photographier un papier.
import { useMemo, useState } from 'react';
import { FAMILLES_Q, POUR_COMMENCER } from '@/lib/questions';
import { shortName } from '@/lib/names';
import { portraitDe } from '@/lib/photos';
import { visagesManquants } from './Portraits';
import Rond from './Rond';
import Icone from './Icone';

// les signes doubles restent avec leur mot : pas de « ? » seul au début d'une ligne
const fin = (t) => t.replace(/ ([?!:;»])/g, '\u00A0$1').replace(/« /g, '«\u00A0');

export default function Questions({ model, onOpen, onRaconter }) {
  const P = model.P;
  const [cote, setCote] = useState('');
  const familles = useMemo(() => FAMILLES_Q.map((f) => ({
    ...f, l: f.l.filter(([id, , , champ]) => P[id] && (!champ || !(champ === 'photo' ? portraitDe(P[id]) : P[id][champ]))),
  })).filter((f) => f.l.length), [P]);
  const visages = useMemo(() => visagesManquants(model), [model]);
  const montre = (x) => !cote || x === cote;
  const v = visages.filter((x) => montre(x.cote));
  return (
    <div className="questions">
      <header>
        <h2>Questions à poser en famille</h2>
        <p>Ces réponses ne sont dans aucune archive, mais quelqu'un à table les connaît peut-être.<span className="q-ecran"> Touchez «{'\u00A0'}Raconter{'\u00A0'}» pour écrire la réponse, ou pour enregistrer la voix de celui qui parle.</span></p>
        <div className="pt-outils">
          <div className="seg" role="group" aria-label="Côté de la famille">
            {[['', 'Tous'], ['c', 'Côté Carole'], ['o', 'Côté Olivier']].map(([k, t]) => <button key={k} className={cote === k ? 'on' : ''} aria-pressed={cote === k} onClick={() => setCote(k)}>{t}</button>)}
          </div>
          <button className="perso-toutes q-imprimer" onClick={() => window.print()}>Imprimer la feuille</button>
        </div>
      </header>
      <section className="q-debut">
        <h3>Pour commencer</h3>
        <ul>{POUR_COMMENCER.map((q) => <li key={q}>{fin(q)}</li>)}</ul>
      </section>
      {familles.filter((f) => montre(f.c)).map((f) => (
        <section key={f.t}>
          <h3>{f.t}</h3>
          <ul className="q-liste">
            {f.l.map(([id, q, su]) => (
              <li key={id + q}>
                <button className="q-qui" onClick={() => onOpen(id)} title={`Ouvrir la fiche de ${P[id].n}`}><Rond p={P[id]} /><span>{shortName(P, id)}</span></button>
                <strong>{fin(q)}</strong>
                <p>{fin(su)}</p>
                <button className="q-raconter" onClick={() => onRaconter(id, q)}>Raconter <Icone n="droite" t={14} /></button>
                <i className="q-lignes" aria-hidden="true" />
              </li>
            ))}
          </ul>
        </section>
      ))}
      {v.length > 0 && (
        <section>
          <h3>Les visages qui manquent</h3>
          <p className="pt-aide">Les ancêtres les plus proches dont on n'a aucune photo. Même petite, floue ou de groupe, elle est la bienvenue : photographiez-la avec le téléphone.</p>
          <ul className="q-visages">
            {v.map(({ id }) => <li key={id}><a href={'/photos?p=' + encodeURIComponent(id)}>{shortName(P, id)}</a></li>)}
          </ul>
        </section>
      )}
    </div>
  );
}
