'use client';
// Ce que veulent dire les couleurs : une par grand-parent (au départ), ou une par nom de famille. Toucher une ligne montre la personne et ses ancêtres.
import { BRANCHES } from '@/lib/colors';
import { shortName } from '@/lib/names';

const COTES = [['carole', 'Côté Carole', ['andre', 'leman_jeanne', 'noel', 'germaine']], ['olivier', "Côté Olivier", ['gabriel_c', 'rb_therese', 'pen_p', 'pen_m']]];

// « van HILLE » s'écrit « van Hille », comme sur la roue
const joli = (n) => n.replace(/\p{Lu}[\p{Lu}'’]+/gu, (m) => m[0] + m.slice(1).toLowerCase());

export default function Legende({ model, mode, setMode, cote = null, onOpen }) {
  const { P, lineage, branchOf } = model;
  const noms = mode === 'lignees';
  return (
    <section className="legende">
      <h3>{noms ? 'Une couleur par nom de famille' : 'Une couleur par grand-parent'}</h3>
      {noms ? (
        <>
          <div className="lg-noms">
            {lineage.list.map((l) => (
              <button key={l.id} onClick={() => onOpen(l.id)} title={`Le plus ancien connu : ${P[l.id].n}`}><i style={{ background: l.c }} />{joli(l.nom)} <small>{l.gens}</small></button>
            ))}
          </div>
          <p>Le chiffre : le nombre de générations de père en fils. En gris, les noms portés moins de 3 générations.</p>
        </>
      ) : (
        <div className="lg-gens">
          {COTES.filter(([k]) => !cote || k === cote).map(([k, t, ids]) => (
            <div key={k}>
              <h4>{t}</h4>
              {ids.filter((id) => P[id]).map((id) => (
                <button key={id} onClick={() => onOpen(id)} title={`Voir les ancêtres : ${P[id].n}`}><i style={{ background: BRANCHES[branchOf[id]].c }} />{shortName(P, id)}</button>
              ))}
            </div>
          ))}
        </div>
      )}
      <button className="linkbtn" onClick={() => setMode(noms ? 'branches' : 'lignees')}>{noms ? 'Revenir à une couleur par grand-parent' : 'Voir plutôt par nom de famille'}</button>
    </section>
  );
}
