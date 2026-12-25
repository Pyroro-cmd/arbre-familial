'use client';
import { useMemo, useState } from 'react';
import { FAMILLES, FAMILY_ORDER, ALLIED } from '@/lib/colors';
import { years, firstYear, contextAt, relation, sous } from '@/lib/model';
import { portraitDe } from '@/lib/photos';
import Rond from './Rond';
import Icone from './Icone';
import InfoRecit from './InfoRecit';
import { EtoilePerso } from './Personnalites';

function placeOf(s) {
  const i = (s || '').indexOf(',');
  return i > -1 ? s.slice(i + 1).trim() : '';
}

function meta(p) {
  const y = years(p, true), pl = placeOf(p.b);
  const born = pl ? (y.startsWith('n') ? `${y} à ${pl}` : `${p.sx === 'F' ? 'née' : 'né'} à ${pl}`) : '';
  return [y.startsWith('n') && pl ? '' : y, born, p.job].filter(Boolean).join(', ');
}

// Lignée d'une famille : du plus ancien ancêtre connu jusqu'au lien avec Carole ou Olivier.
function lineage(P, line) {
  let best = null;
  for (const root of ['carole', 'olivier']) {
    const seen = new Set([root]);
    let q = [[root, [root]]];
    while (q.length && !best) {
      const nq = [];
      for (const [id, path] of q) {
        for (const x of P[id]?.par || []) {
          if (!P[x.id] || seen.has(x.id)) continue;
          seen.add(x.id);
          const np = [...path, x.id];
          if (P[x.id].line === line) { best = np; break; }
          nq.push([x.id, np]);
        }
        if (best) break;
      }
      q = nq;
    }
    if (best) break;
  }
  if (!best) return null;
  const link = best; // racine -> premier ancêtre de la lignée
  const chain = [link[link.length - 1]];
  for (;;) {
    const cur = P[chain[chain.length - 1]];
    const ps = cur.par.filter((x) => P[x.id] && P[x.id].line === line);
    const nx = ps.find((x) => P[x.id].sx === 'M') || ps[0];
    if (!nx || chain.includes(nx.id)) break;
    chain.push(nx.id);
  }
  return { chain: chain.reverse(), link };
}

export default function Lignees({ model, onOpen, onRecit }) {
  const P = model.P;
  const allies = model.raw.allies || [];
  const [fam, setFam] = useState('vh');
  const [open, setOpen] = useState({});
  const [autres, setAutres] = useState(false); // familles alliées
  const choisir = (k, e) => { setFam(k); e.currentTarget.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); };
  const info = FAMILLES[fam] || { nom: allies.find((a) => a.line === fam)?.name || '', c: ALLIED };
  const L = useMemo(() => lineage(P, fam), [P, fam]);
  const frise = model.raw.frise;

  return (
    <div className="lignees">
      <nav className="fam-nav" aria-label="Familles">
        <p className="fam-aide">Choisissez un nom : ceux qui l'ont porté, de père en fils.</p>
        {[['c', 'Côté Carole'], ['o', 'Côté Olivier']].map(([c, titre]) => (
          <div className="fam-ligne" key={c} role="group" aria-label={titre}>
            <p className="fam-group" aria-hidden="true"><span>Côté </span>{titre.slice(5)}</p>
            {FAMILY_ORDER.filter((k) => FAMILLES[k].cote === c).map((k) => (
              <button key={k} className={fam === k ? 'on' : ''} style={{ '--b': FAMILLES[k].c }} onClick={(e) => choisir(k, e)}>{FAMILLES[k].nom}</button>
            ))}
            {c === 'o' && <button className="fam-autres" aria-expanded={autres} onClick={() => setAutres(!autres)}>Familles alliées ({allies.length}) <Icone n="droite" t={14} /></button>}
          </div>
        ))}
        {autres && (
          <div className="allies-grid" role="group" aria-label="Familles alliées, entrées dans la famille par un mariage">
            <p className="allies-aide">Entrées dans la famille par un mariage.</p>
            {allies.map((a) => (
              <button key={a.id} className={fam === a.line ? 'on' : ''} onClick={(e) => choisir(a.line, e)}>
                {a.name} <small>{a.gens} générations</small>
              </button>
            ))}
          </div>
        )}
      </nav>
      <div className="fam-body" style={{ '--b': info.c }}>
        <header className="fam-head">
          <h2>Famille {info.nom}</h2>
          {L && (
            <p>
              {L.chain.length} générations qui se suivent, du plus ancien connu, {P[L.chain[0]].n} ({years(P[L.chain[0]], true) || 'dates inconnues'}),
              à {P[L.chain[L.chain.length - 1]].n}{((t) => (t ? ', ' + t.charAt(0).toLowerCase() + t.slice(1) : ''))(relation(model, L.chain[L.chain.length - 1]).text)}.
            </p>
          )}
        </header>
        {!L && <p>Aucune lignée trouvée pour cette famille.</p>}
        {L && (
          <ol className="gen-list">
            {L.chain.map((id, i) => {
              const p = P[id];
              const y = firstYear(p.b) || firstYear(p.d);
              const ctx = contextAt(frise, firstYear(p.b));
              const sp = p.spl.map((s) => s.n).join(', ');
              return (
                <li key={id} className="gen">
                  <div className="gen-when">
                    <span className="gen-y">{y || '?'}</span>
                    {ctx && ctx.head && <small>{sous(ctx.head)}</small>}
                  </div>
                  <div className={'gen-card' + (portraitDe(p) ? ' avec-ph' : '')}>
                    {portraitDe(p) && <Rond p={p} className="gen-ph" />}
                    <button className="gen-name" onClick={() => onOpen(id)}>{p.n}</button>
                    <InfoRecit model={model} id={id} onRecit={onRecit} />
                    <EtoilePerso model={model} id={id} onOpen={onOpen} onRecit={onRecit} />
                    <p className="gen-meta">
                      {meta(p)}
                    </p>
                    {sp && <p className="gen-sp">{p.sx === 'F' ? 'Mariée' : 'Marié'} avec {sp}</p>}
                    {p.an && <p className="gen-an">{p.an}</p>}
                    {p.sib.length > 0 && (
                      <>
                        <button className="gen-sib" onClick={() => setOpen({ ...open, [id]: !open[id] })} aria-expanded={!!open[id]}>
                          {open[id] ? 'Masquer' : 'Voir'} {p.sib.length} frère{p.sib.length > 1 ? 's' : ''} et sœur{p.sib.length > 1 ? 's' : ''}
                        </button>
                        {open[id] && (
                          <div className="chips">
                            {p.sib.map((s) => (
                              <button key={s.id} className="chip" onClick={() => onOpen(s.id)} disabled={!P[s.id]}>
                                <span>{s.n}</span>{P[s.id] && years(P[s.id]) && <small>{years(P[s.id], true)}</small>}
                              </button>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
            {L.link.length > 1 && (
              <li className="gen gen-link">
                <div className="gen-when"><span className="gen-y">→</span></div>
                <div className="gen-card">
                  <p className="gen-meta">
                    Puis jusqu'à {L.link[0] === 'carole' ? 'Carole' : 'Olivier'} :{' '}
                    {L.link.slice(0, -1).reverse().map((id, i, a) => (
                      <span key={id}><button className="linkbtn" onClick={() => onOpen(id)}>{P[id].n}</button>{i < a.length - 1 ? ', ' : ''}</span>
                    ))}
                  </p>
                </div>
              </li>
            )}
          </ol>
        )}
      </div>
    </div>
  );
}
