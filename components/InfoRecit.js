'use client';
import { dequoi } from '@/lib/parente';
// Le « i » doré : un récit parle de cette personne ; y toucher l'ouvre (Roman, 24 décembre 2026).
// Sur la roue, il est dessiné dans la case (components/Roue.js), avec la même couleur (OR, lib/colors.js).
export default function InfoRecit({ model, id, onRecit, className = '' }) {
  const l = model.noticesBy[id];
  if (!l) return null;
  const x = model.raw.notices[l[0]], t = `${x.t} (une anecdote ${dequoi(model.P, id, x)})`;
  return <button className={'info-i ' + className} onClick={(e) => { e.stopPropagation(); onRecit(l[0], id); }} title={`Lire l'anecdote : ${t}`} aria-label={`Lire l'anecdote : ${t}`}>i</button>;
}

// La même invitation, en toutes lettres : petite carte du téléphone et haut de la fiche.
export function LigneRecit({ model, id, onRecit, onAutres }) {
  const l = model.noticesBy[id];
  if (!l) return null;
  const n = l.length - 1;
  return (
    <div className="ligne-recit">
      <button onClick={() => onRecit(l[0], id)}>
        <span className="info-i" aria-hidden="true">i</span>
        <span><small>Une anecdote {dequoi(model.P, id, model.raw.notices[l[0]])}</small><strong>{model.raw.notices[l[0]].t}</strong></span>
      </button>
      {n > 0 && onAutres && <button className="linkbtn" onClick={onAutres}>{n > 1 ? `Et ${n} autres anecdotes` : 'Et une autre anecdote'}</button>}
    </div>
  );
}
