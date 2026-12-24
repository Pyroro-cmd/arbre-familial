'use client';
import { useMemo, useState } from 'react';
import Icone from './Icone';
import { SECTEURS, AUTRES, NOM, EPOQUES, buildMetiers, transmission } from '@/lib/metiers';
import { years } from '@/lib/model';
import { BRANCHES, BRANCH_ORDER } from '@/lib/colors';

// la phrase du haut, selon le premier secteur
const PHRASE = { terre: 'vivaient de la terre' };
const pct = (a, b) => (b ? Math.round((100 * a) / b) : 0);
const fmt = (n) => n.toLocaleString('fr-FR');

// Teinte du tableau par siècle : une seule couleur, plus foncée quand la part est grande.
function shade(p) {
  if (!p) return 'transparent';
  const t = Math.min(1, p / 60);
  return `color-mix(in srgb, #4F9B8F ${Math.round(12 + t * 78)}%, white)`;
}

function Seg({ value, onChange, options, label }) {
  return (
    <div className="met-seg" role="group" aria-label={label}>
      {options.map(([k, l]) => (
        <button key={k} className={value === k ? 'on' : ''} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  );
}

function People({ list, P, onOpen, max = 60 }) {
  const [all, setAll] = useState(false);
  const shown = all ? list : list.slice(0, max);
  return (
    <>
      <div className="chips">
        {shown.map((r) => (
          <button key={r.id} className="chip" onClick={() => onOpen(r.id)}>
            <span>{r.n}</span>
            <small>{[years(P[r.id], true), r.text.length > 60 ? r.text.slice(0, 58) + '…' : r.text].filter(Boolean).join(' · ')}</small>
          </button>
        ))}
      </div>
      {list.length > max && (
        <button className="linkbtn met-more" onClick={() => setAll(!all)}>{all ? 'Voir moins' : `Voir les ${list.length} personnes`}</button>
      )}
    </>
  );
}

// Une question, sa réponse en une phrase ; le détail s'ouvre au toucher (Roman, 24 décembre 2026 : l'essentiel d'abord).
function Volet({ titre, reponse, children }) {
  return (
    <details className="met-sec met-volet">
      <summary><h3>{titre}</h3><span>{reponse}</span><Icone n="droite" t={18} /></summary>
      <div>{children}</div>
    </details>
  );
}

export default function Metiers({ model, onOpen }) {
  const P = model.P;
  const all = useMemo(() => buildMetiers(P, model.branchOf), [P, model.branchOf]);
  const [cote, setCote] = useState('tous');
  const [qui, setQui] = useState('tous');
  const [directOnly, setDirectOnly] = useState(false);
  const [open, setOpen] = useState(null); // secteur ouvert
  const [epOpen, setEpOpen] = useState(null); // case du tableau ouverte : 'secteur|epoque'

  const rows = useMemo(() => all.filter((r) =>
    (cote === 'tous' || r.cote === cote) &&
    (qui === 'tous' || r.sx === qui) &&
    (!directOnly || r.direct)), [all, cote, qui, directOnly]);
  const W = rows.filter((r) => r.travaille);

  // effectifs de base, pour la part des femmes
  const pop = useMemo(() => {
    const ps = Object.entries(P).filter(([id, p]) => (cote === 'tous' || p.anc === cote) && (!directOnly || p.direct));
    return { M: ps.filter(([, p]) => p.sx === 'M').length, F: ps.filter(([, p]) => p.sx === 'F').length };
  }, [P, cote, directOnly]);
  const allW = all.filter((r) => r.travaille && (cote === 'tous' || r.cote === cote) && (!directOnly || r.direct));
  const wM = allW.filter((r) => r.sx === 'M').length, wF = allW.filter((r) => r.sx === 'F').length;

  const bySect = SECTEURS.map((s) => ({ ...s, list: W.filter((r) => r.sect === s.k) }))
    .filter((s) => s.list.length).sort((a, b) => b.list.length - a.list.length);
  const maxN = Math.max(1, ...bySect.map((s) => s.list.length));

  // tableau par siècle (part de chaque secteur parmi ceux qui travaillaient à cette époque)
  const epN = Object.fromEntries(EPOQUES.map((e) => [e.k, W.filter((r) => r.ep === e.k).length]));
  const cell = (s, e) => W.filter((r) => r.sect === s && r.ep === e);

  // métiers les plus fréquents
  const labels = {};
  W.forEach((r) => { (labels[r.label] = labels[r.label] || []).push(r); });
  const top = Object.entries(labels).sort((a, b) => b[1].length - a[1].length).slice(0, 16);

  const plusieurs = W.filter((r) => r.sects.length > 1);
  const femmes = all.filter((r) => r.sx === 'F' && (cote === 'tous' || r.cote === cote) && (!directOnly || r.direct));
  const tr = transmission(rows);
  const ch = {};
  rows.forEach((r) => r.charges.forEach((c) => (ch[c] = ch[c] || []).push(r)));
  const chList = Object.entries(ch).sort((a, b) => b[1].length - a[1].length);
  const avecCharge = rows.filter((r) => r.charges.length);
  const autres = AUTRES.map((s) => ({ ...s, list: rows.filter((r) => !r.travaille && r.sect === s.k) }));

  // les réponses en une phrase
  const pleines = EPOQUES.filter((e) => epN[e.k] >= 10), s1 = bySect[0], part = (e) => pct(cell(s1.k, e.k).length, epN[e.k]);
  const siecle = (e) => (/^[XVI]/.test(e.nom) ? 'au ' : '') + e.nom.replace(' s.', ' siècle');
  const siecles = s1 && pleines.length > 1 ? `${s1.nom} : ${part(pleines[0])} % ${siecle(pleines[0])}, ${part(pleines[pleines.length - 1])} % ${siecle(pleines[pleines.length - 1])}` : 'La part de chaque métier, siècle par siècle';
  const enTete = BRANCH_ORDER.map((b) => { const c = {}; W.forEach((x) => { if (x.branche === b) c[x.sect] = (c[x.sect] || 0) + 1; }); const t = Object.entries(c).sort((x, y) => y[1] - x[1])[0]; return t && t[0]; }).filter(Boolean);
  const branches = s1 ? `${s1.nom} en tête dans ${enTete.filter((k) => k === s1.k).length} branches sur ${enTete.length}` : '';

  return (
    <div className="metiers">
      <div className="met-body">
        <header className="met-head">
          <h2>Les métiers de la famille</h2>
          <p className="met-phrase">{bySect.length > 0 ? <><b>{pct(bySect[0].list.length, W.length)} %</b> {PHRASE[bySect[0].k] || `travaillaient dans « ${bySect[0].nom.toLowerCase()} »`}.</> : 'Aucun métier connu pour ce choix.'}</p>
          <p>On connaît le métier de {fmt(W.length)} personnes{cote === 'tous' && qui === 'tous' && !directOnly ? ` sur les ${fmt(Object.keys(P).length)} de l'arbre` : ' pour ce choix'}.</p>
          <div className="met-filters">
            <Seg label="Côté" value={cote} onChange={setCote} options={[['tous', 'Les deux'], ['c', 'Côté Carole'], ['o', 'Côté Olivier']]} />
            <Seg label="Qui" value={qui} onChange={setQui} options={[['tous', 'Tous'], ['M', 'Hommes'], ['F', 'Femmes']]} />
            <label className="met-check"><input type="checkbox" checked={directOnly} onChange={(e) => setDirectOnly(e.target.checked)} /> Ancêtres directs seulement</label>
          </div>
        </header>

        <section className="met-sec">
          <h3>De quoi vivaient-ils ?</h3>
          <p className="met-note">Touchez une ligne pour voir les personnes.</p>
          {!W.length && <p>Aucune personne avec un métier connu pour ce choix.</p>}
          <ul className="met-bars">
            {bySect.map((s) => (
              <li key={s.k}>
                <button className={'met-bar' + (open === s.k ? ' on' : '')} onClick={() => setOpen(open === s.k ? null : s.k)} aria-expanded={open === s.k}
                  title={`${s.nom} : ${s.list.length} personnes (${pct(s.list.length, W.length)} %) ; ${s.d}`}>
                  <span className="met-bar-name">{s.nom}<small>{s.d}</small></span>
                  <span className="met-bar-track"><i style={{ width: `${(100 * s.list.length) / maxN}%` }} /></span>
                  <span className="met-bar-val"><b>{pct(s.list.length, W.length)} %</b><small>{s.list.length}</small></span>
                </button>
                {open === s.k && <div className="met-open"><People list={s.list} P={P} onOpen={onOpen} /></div>}
              </li>
            ))}
          </ul>
        </section>

        <Volet titre="D'un siècle à l'autre" reponse={siecles}>
          <p className="met-note">Part de chaque secteur parmi ceux qui travaillaient, selon le siècle de naissance. Plus la case est foncée, plus la part est grande. Touchez une case pour voir les personnes.</p>
          <div className="met-table-wrap">
            <table className="met-table">
              <thead>
                <tr><th scope="col">Secteur</th>{EPOQUES.map((e) => <th key={e.k} scope="col">{e.nom}<small>{epN[e.k]} pers.</small></th>)}</tr>
              </thead>
              <tbody>
                {SECTEURS.filter((s) => W.some((r) => r.sect === s.k)).map((s) => (
                  <tr key={s.k}>
                    <th scope="row">{s.nom}</th>
                    {EPOQUES.map((e) => {
                      const l = cell(s.k, e.k), p = pct(l.length, epN[e.k]), peu = epN[e.k] < 10;
                      const key = s.k + '|' + e.k;
                      return (
                        <td key={e.k} className={peu ? 'peu' : ''} style={peu ? undefined : { background: shade(p), color: p > 40 ? '#fff' : undefined }}>
                          {l.length ? (
                            <button className={epOpen === key ? 'on' : ''} onClick={() => setEpOpen(epOpen === key ? null : key)} title={`${s.nom}, ${e.nom} : ${l.length} sur ${epN[e.k]}`}>
                              {p} %
                            </button>
                          ) : <span aria-label="aucun">·</span>}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {epOpen && (() => {
            const [s, e] = epOpen.split('|');
            return <div className="met-open"><p className="met-note"><b>{NOM[s]}, {EPOQUES.find((x) => x.k === e).nom}</b></p><People list={cell(s, e)} P={P} onOpen={onOpen} /></div>;
          })()}
          <p className="met-note">Une colonne en gris compte moins de 10 personnes : ses pourcentages disent peu de chose.</p>
        </Volet>

        {cote === 'tous' && (
          <Volet titre="Branche par branche" reponse={branches}>
            <p className="met-note">Les deux secteurs les plus fréquents dans chaque branche (grand-parent de Carole ou d'Olivier).</p>
            <ul className="met-bars">
              {BRANCH_ORDER.map((b) => {
                const l = W.filter((r) => r.branche === b);
                if (!l.length) return null;
                const c = {};
                l.forEach((r) => (c[r.sect] = (c[r.sect] || 0) + 1));
                const [s1, s2] = Object.entries(c).sort((x, y) => y[1] - x[1]);
                return (
                  <li key={b}>
                    <div className="met-bar static" title={`${BRANCHES[b].nom} : ${l.length} personnes avec un métier`}>
                      <span className="met-bar-name">{BRANCHES[b].nom}<small>{BRANCHES[b].qui}</small></span>
                      <span className="met-branch">
                        <b>{NOM[s1[0]]} {pct(s1[1], l.length)} %</b>
                        {s2 && <span>puis {NOM[s2[0]].toLowerCase()} {pct(s2[1], l.length)} %</span>}
                      </span>
                      <span className="met-bar-val"><small>{l.length} pers.</small></span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </Volet>
        )}

        <Volet titre="Les métiers les plus fréquents" reponse={`${top.slice(0, 3).map(([l]) => l).join(', ')}…`}>
          <div className="chips">
            {top.map(([l, list]) => (
              <span key={l} className="chip met-chip"><span>{l}</span><small>{list.length} · {NOM[list[0].sect]}</small></span>
            ))}
          </div>
          {plusieurs.length > 0 && (
            <p className="met-note">
              {plusieurs.length} personnes ({pct(plusieurs.length, W.length)} %) avaient au moins deux activités de secteurs différents,
              par exemple {plusieurs.slice(0, 3).map((r) => `${r.n} (${r.text.charAt(0).toLowerCase() + r.text.slice(1)})`).join(' ; ')}.
            </p>
          )}
        </Volet>

        <Volet titre="Et les femmes ?" reponse={`${pct(wF, pop.F)} % ont un métier écrit, contre ${pct(wM, pop.M)} % des hommes`}>
          <div className="met-tiles">
            <div className="met-tile"><b>{pct(wM, pop.M)} %</b><span>des hommes de l'arbre ont un métier écrit ({fmt(wM)} sur {fmt(pop.M)})</span></div>
            <div className="met-tile"><b>{pct(wF, pop.F)} %</b><span>des femmes ({fmt(wF)} sur {fmt(pop.F)})</span></div>
            <div className="met-tile"><b>{pct(wF, wM + wF)} %</b><span>de femmes parmi ceux qui travaillaient</span></div>
          </div>
          <p>
            Cela ne veut pas dire que les femmes ne travaillaient pas. Dans les registres, on écrivait le métier du mari ou du père,
            et la femme était dite « épouse de » ou « ménagère ». Pourtant, à la ferme, à l'auberge ou au métier à tisser, elles
            travaillaient souvent avec lui, et beaucoup filaient la laine à la maison. Les veuves reprenaient parfois l'affaire
            (une « censière », une « maîtresse de poste »). Voici les activités qu'on a écrites pour elles :
          </p>
          {femmes.length ? <People list={femmes} P={P} onOpen={onOpen} max={40} /> : <p className="met-note">Aucune pour ce choix.</p>}
        </Volet>

        <Volet titre="De père en fils" reponse={tr.paires ? `${pct(tr.memeSecteur, tr.paires)} % des enfants restent dans le secteur de leur père` : 'Pas assez de cas connus pour ce choix'}>
          {tr.paires ? (
            <>
              <div className="met-tiles">
                <div className="met-tile"><b>{pct(tr.memeSecteur, tr.paires)} %</b><span>des enfants restent dans le secteur de leur père</span></div>
                <div className="met-tile"><b>{pct(tr.memeMetier, tr.paires)} %</b><span>font exactement le même métier</span></div>
                <div className="met-tile"><b>{tr.paires}</b><span>fois où l'on connaît le métier du père et celui de l'enfant</span></div>
              </div>
              <ul className="met-bars met-small">
                {EPOQUES.filter((e) => tr.parEpoque[e.k]?.paires >= 3).map((e) => {
                  const x = tr.parEpoque[e.k];
                  return (
                    <li key={e.k}>
                      <div className="met-bar static" title={`${x.memeSecteur} sur ${x.paires}`}>
                        <span className="met-bar-name">Nés au {e.nom.replace('avant 1600', 'XVIe s. ou avant')}</span>
                        <span className="met-bar-track"><i style={{ width: `${pct(x.memeSecteur, x.paires)}%` }} /></span>
                        <span className="met-bar-val"><b>{pct(x.memeSecteur, x.paires)} %</b><small>{x.memeSecteur} sur {x.paires}</small></span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="met-note">Part des enfants qui restent dans le secteur du père, selon leur siècle de naissance.</p>
            </>
          ) : <p className="met-note">Pas assez de pères et d'enfants dont on connaît le métier pour ce choix.</p>}
        </Volet>

        <Volet titre="Au service du village et de la ville" reponse={`${avecCharge.length} personnes ont tenu une charge : échevin, bailli…`}>
          <p>
            {avecCharge.length} personnes ont tenu une charge, le plus souvent en plus de leur métier. Dans la Flandre d'Ancien Régime, les
            <b> échevins</b> jugeaient et géraient la paroisse, le <b>bailli</b> représentait le seigneur, et son <b>lieutenant</b> le
            remplaçait ; ces charges allaient souvent aux gros fermiers (les <b>censiers</b>).
          </p>
          <div className="chips">
            {chList.map(([c, list]) => (
              <span key={c} className="chip met-chip"><span>{c}</span><small>{list.length} personne{list.length > 1 ? 's' : ''}</small></span>
            ))}
          </div>
        </Volet>

        <Volet titre="Ceux qui ne travaillaient pas (ou pas d'un métier écrit)" reponse={`${autres.reduce((n, x) => n + x.list.length, 0)} personnes : rentiers, « au foyer »…`}>
          <ul className="met-list">
            {autres.map((s) => (
              <li key={s.k}><b>{s.nom}</b> : {s.list.length} ({s.d}){s.list.length > 0 && <> ; par exemple {s.list.slice(0, 3).map((r, i) => (
                <span key={r.id}>{i ? ', ' : ''}<button className="linkbtn" onClick={() => onOpen(r.id)}>{r.n}</button></span>
              ))}</>}</li>
            ))}
            <li><b>Une charge seulement</b> : {rows.filter((r) => !r.sect && r.charges.length).length} (échevin, bailli… sans métier écrit)</li>
          </ul>
        </Volet>

        <p className="met-note met-method">
          Méthode : le métier vient du champ « métier » des fiches et, sinon, du début de la note quand il nomme clairement un métier.
          Le siècle est celui de la naissance (ou du décès moins 40 ans). Un mot mal classé ? Signalez-le depuis la fiche de la personne.
        </p>
      </div>
    </div>
  );
}
