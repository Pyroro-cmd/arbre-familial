'use client';
// Mur des portraits : tous les visages connus, par génération, du plus proche au plus ancien. À la fin, les
// ancêtres proches (jusqu'aux arrière-grands-parents) dont on n'a pas encore de photo, en silhouette.
import { useMemo, useRef, useState } from 'react';
import { pathToRoot, relation, years, firstYear } from '@/lib/model';
import { shortName } from '@/lib/names';
import { portraitDe } from '@/lib/photos';
import Rond from './Rond';
import InfoRecit from './InfoRecit';
import { EtoilePerso, ToutesPerso } from './Personnalites';

const TITRES = {
  0: 'Carole, Olivier, leurs frères et sœurs',
  1: 'Les parents, les oncles et les tantes',
  2: 'Les grands-parents, leurs frères et sœurs',
  3: 'Les arrière-grands-parents, leurs frères et sœurs',
};

// Combien de générations au-dessus de Carole ou d'Olivier, et de quel côté.
function niveau(model, id) {
  const P = model.P;
  const path = pathToRoot(model, id);
  if (!path) {
    const c = (P[id].spl || []).find((x) => P[x.id] && pathToRoot(model, x.id));
    return c ? niveau(model, c.id) : null;
  }
  let g = 0;
  for (let i = 0; i < path.length - 1; i++) g += P[path[i]].ch.some((x) => x.id === path[i + 1]) ? 1 : -1;
  return { g, cote: path[path.length - 1] === 'carole' ? 'c' : 'o', direct: relation(model, id).anc };
}

// Les ancêtres les plus proches (jusqu'aux arrière-grands-parents) qui n'ont pas encore de photo.
export function visagesManquants(model) {
  const P = model.P, vides = [];
  let row = ['carole', 'olivier'];
  for (let g = 1; g <= 3; g++) {
    row = [...new Set(row.flatMap((id) => P[id].par.map((x) => x.id).filter((x) => P[x])))];
    for (const id of row) if (!portraitDe(P[id])) vides.push({ id, ...niveau(model, id) });
  }
  return vides;
}

function Visage({ model, id, onOpen, onRecit, vide = false }) {
  const p = model.P[id];
  return (
    <li>
      <button onClick={() => onOpen(id)} className={vide ? 'pt-vide' : ''}>
        {vide ? <span className="rond pt-sil" aria-hidden="true"><svg viewBox="0 0 40 40"><circle cx="20" cy="16" r="7" /><ellipse cx="20" cy="38" rx="13" ry="12" /></svg></span> : <Rond p={p} t={384} />}
        <strong>{shortName(model.P, id)}</strong>
        <span>{relation(model, id).text.replace(/, \d+ générations avant .*/, '')}</span>
        <small>{years(p, true)}</small>
      </button>
      <InfoRecit model={model} id={id} onRecit={onRecit} />
      <EtoilePerso model={model} id={id} onOpen={onOpen} onRecit={onRecit} />
    </li>
  );
}

export default function Portraits({ model, onOpen, onRecit, onQuestions }) {
  const P = model.P;
  const [cote, setCote] = useState('');
  const fin = useRef(null);
  const { groupes, connus, manque } = useMemo(() => {
    const m = new Map();
    let k = 0;
    for (const id of Object.keys(P)) {
      const n = portraitDe(P[id]) && niveau(model, id);
      if (!n) continue;
      k++;
      if (!m.has(n.g)) m.set(n.g, []);
      m.get(n.g).push({ id, ...n, y: firstYear(P[id].b) || firstYear(P[id].d) || 0 });
    }
    const vides = visagesManquants(model);
    const out = [...m].sort((a, b) => a[0] - b[0]).map(([g, l]) => ({
      g, l: l.sort((a, b) => (b.direct ? 1 : 0) - (a.direct ? 1 : 0) || (a.cote < b.cote ? -1 : a.cote > b.cote ? 1 : 0) || a.y - b.y),
    }));
    return { groupes: out, connus: k, manque: vides };
  }, [model, P]);
  const titre = ({ g, l }) => {
    if (g < 0) return 'Les enfants et petits-enfants';
    if (TITRES[g]) return TITRES[g];
    const ys = l.map((x) => x.y).filter(Boolean).sort((a, b) => a - b);
    const y = ys[Math.floor(ys.length / 2)];
    return `${g} générations avant${y ? `, vers ${Math.round(y / 10) * 10}` : ''}`;
  };

  return (
    <div className="portraits">
      <header>
        <h2>Portraits</h2>
        <p>{connus} visages retrouvés, du plus proche au plus ancien. Touchez-en un pour lire sa vie.</p>
        <div className="pt-outils">
          <div className="seg">
            {[['', 'Tous'], ['c', 'Côté Carole'], ['o', 'Côté Olivier']].map(([k, t]) => <button key={k} className={cote === k ? 'on' : ''} onClick={() => setCote(k)}>{t}</button>)}
          </div>
          {manque.length > 0 && <button className="linkbtn" onClick={() => fin.current && fin.current.scrollIntoView({ behavior: 'smooth' })}>{manque.length} proches n'ont pas encore de photo</button>}
        </div>
      </header>
      {groupes.map((gr) => {
        const l = gr.l.filter((x) => !cote || x.cote === cote);
        if (!l.length) return null;
        return (
          <section key={gr.g}>
            <h3>{titre(gr)}</h3>
            <ul>{l.map(({ id }) => <Visage key={id} model={model} id={id} onOpen={onOpen} onRecit={onRecit} />)}</ul>
          </section>
        );
      })}
      {manque.length > 0 && (
        <section ref={fin}>
          <h3>Avez-vous leur photo ?</h3>
          <a className="btn-plein" href="/photos">Envoyer des photos</a>
          <p className="pt-aide">Même petite ou abîmée, elle nous sera utile. Il manque aussi des histoires : <button className="linkbtn" onClick={onQuestions}>voir les questions à poser en famille</button>.</p>
          <ul>{manque.filter((x) => !cote || x.cote === cote).map(({ id }) => <Visage key={id} model={model} id={id} onOpen={onOpen} onRecit={onRecit} vide />)}</ul>
        </section>
      )}
      <section>
        <h3>Et autour de la famille</h3>
        <p className="pt-aide">Des personnalités connues sont liées à l'arbre, par le sang, un mariage ou une amitié.</p>
        <ToutesPerso model={model} onOpen={onOpen} onRecit={onRecit} />
      </section>
    </div>
  );
}
