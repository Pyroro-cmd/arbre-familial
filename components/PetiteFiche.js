'use client';
// Téléphone : la personne touchée sur la roue, en bas de l'écran. Un toucher sur son père, sa mère ou son enfant y mène tout de suite ;
// pousser vers le haut (ou toucher le haut) ouvre sa fiche entière ; tirer vers le bas la réduit à une ligne pour laisser voir la roue,
// tirer encore la ferme.
import { useEffect, useMemo, useState } from 'react';
import Rond from './Rond';
import { EtoilePerso } from './Personnalites';
import { useGlisser } from '@/lib/glisser';
import { capital, relation, years } from '@/lib/model';
import { dequoi } from '@/lib/parente';
import { parentsDe } from '@/lib/roue';
import { shortName, prenom, metierEcrit } from '@/lib/names';
import { portraitDe } from '@/lib/photos';
import Croix from './Croix';
import Silhouette from './Silhouette';


export default function PetiteFiche({ model, id, cle, surRoue, onFermer, onFiche, onAncetres, onRecit, onPersonne, onHauteur }) {
  const P = model.P, p = P[id];
  const [bas, setBas] = useState(false);
  const ref = useGlisser({ versHaut: bas ? () => setBas(false) : onFiche, versBas: bas ? onFermer : () => setBas(true), reste: () => (bas ? 0 : 74) });
  const [recit] = model.noticesBy[id] || [];
  // ses proches qui sont sur la roue : parents, conjoint, enfants ; c = leur chemin, quand on le connaît
  const proches = useMemo(() => {
    const l = [], vus = new Set([id]), F = (x) => P[x].sx === 'F';
    const mettre = (x, mot, c) => { if (x && P[x] && !vus.has(x) && surRoue(x)) { vus.add(x); l.push({ id: x, mot, c }); } };
    parentsDe(P, id).forEach((x, i) => mettre(x, i ? 'sa mère' : 'son père', cle ? cle + 'pm'[i] : undefined));
    (p.spl || []).forEach((x) => mettre(x.id, P[x.id] && F(x.id) ? 'sa femme' : 'son mari', cle && cle.length > 1 ? cle.slice(0, -1) + (cle.endsWith('p') ? 'm' : 'p') : undefined));
    (p.ch || []).forEach((x) => mettre(x.id, P[x.id] && F(x.id) ? 'sa fille' : 'son fils', cle && cle.length > 1 ? cle.slice(0, -1) : undefined));
    return l;
  }, [P, id, cle, surRoue]); // eslint-disable-line
  // la roue garde libre la place que prend cette fiche
  useEffect(() => {
    const ro = new ResizeObserver(() => ref.current && onHauteur(ref.current.offsetHeight));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []); // eslint-disable-line
  const [sens, setSens] = useState(0);
  useEffect(() => { setSens((n) => n + 1); }, [id]);
  return (
    <div className={'carte' + (bas ? ' reduite' : '')} role="dialog" aria-label={p.n} ref={ref}>
      <button className="poignee" onClick={() => setBas(!bas)} aria-label={bas ? 'Agrandir' : 'Réduire'} aria-expanded={!bas}><i /></button>
      <Croix onClick={onFermer} />
      <div className="carte-vient" key={sens}>
        <div className="carte-tete">
          {portraitDe(p) ? <Rond p={p} /> : <a className="sans-photo" href={'/photos?p=' + encodeURIComponent(id)} aria-label="Ajouter sa photo"><Silhouette p={p} className="sil" />Ajouter</a>}
          <button onClick={bas ? () => setBas(false) : onFiche}>
            <h2>{shortName(P, id)}</h2>
            <span>{relation(model, id).text}</span>
            {(years(p) || p.job) && <span className="carte-dates">{[years(p, true), metierEcrit(p.job)].filter(Boolean).join(', ')}</span>}
          </button>
        </div>
        <div className="carte-actions">
          <button className="plein" onClick={onFiche}>Sa fiche</button>
          {recit != null && <button className="carte-recit" onClick={() => onRecit(recit, id)} aria-label={"Lire l'anecdote : " + model.raw.notices[recit].t}><i className="info-i" aria-hidden="true">i</i><span>{capital('anecdote ' + dequoi(P, id, model.raw.notices[recit], true))}</span></button>}
          <EtoilePerso model={model} id={id} onOpen={(x) => onPersonne(x)} onRecit={onRecit} long />
          {onAncetres && <button onClick={onAncetres}>Ses ancêtres</button>}
        </div>
        {proches.length > 0 && (
          <div className="carte-proches" role="group" aria-label="Sa famille proche">
            {proches.map((x) => (
              <button key={x.id} onClick={() => onPersonne(x.id, x.c)} className={x.mot === 'son père' ? 'est-pere' : x.mot === 'sa mère' ? 'est-mere' : undefined}>
                {portraitDe(P[x.id]) ? <Rond p={P[x.id]} /> : <Silhouette p={P[x.id]} />}
                <small>{x.mot}</small><strong>{prenom(P, x.id)}</strong>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
