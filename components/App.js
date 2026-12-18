'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Wheel from './Wheel';
import Tree from './Tree';
import Crown from './Crown';
import Fiche from './Fiche';
import Lignees from './Lignees';
import Recits from './Recits';
import Constellation from './Constellation';
import Metiers from './Metiers';
import { buildModel, searchPeople, years, relation } from '@/lib/model';
import { BRANCHES, BRANCH_ORDER, FAMILLES, FAMILY_ORDER, ALLIED, OTHER } from '@/lib/colors';

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="loading">Chargement de la carte…</div> });

const VIEWS = [
  ['roue', 'Arbre'],
  ['carte', 'Carte'],
  ['lignees', 'Lignées'],
  ['metiers', 'Métiers'],
  ['recits', 'Récits'],
  ['ciel', 'Constellation'],
];
const GP_OF = { vanhille: 'andre', leman: 'leman_jeanne', lepoutre: 'germaine', certain: 'gabriel_c', rabourdin: 'rb_therese', pennehouat: 'pen_p', auffret: 'pen_m' };

async function loadData() {
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  // Données calculées depuis l'artefact (roues, voyages, frise, constellation, familles alliées) :
  // toujours lues dans les fichiers, régénérés à chaque intégration.
  const [wheels, voyages, frise, ciel, allies] = await Promise.all(
    ['wheels', 'voyages', 'frise', 'ciel', 'allies'].map((n) => j(`/data/${n}.json`)));
  let base;
  try {
    base = await j('/api/arbre');
    if (base.error) throw new Error(base.error);
  } catch (e) {
    const [people, geo, notices] = await Promise.all(
      ['people', 'geo', 'notices'].map((n) => j(`/data/${n}.json`)));
    base = { people, geo, notices, source: 'fichiers' };
  }
  return { ...base, wheels, voyages, frise, ciel, allies };
}

function readHash() {
  if (typeof window === 'undefined') return {};
  return Object.fromEntries(new URLSearchParams(window.location.hash.slice(1)));
}

export default function App() {
  const [raw, setRaw] = useState(null);
  const [err, setErr] = useState(null);
  const [view, setView] = useState('roue');
  const [selected, setSelected] = useState(null);
  const [wheelView, setWheelView] = useState('full'); // full | synth
  const [shape, setShape] = useState('cercle'); // cercle | arbre
  const [treeGens, setTreeGens] = useState('all'); // 3 | 5 | 'all'
  const [direct, setDirect] = useState(false);
  const [side, setSide] = useState('both');
  const [colorMode, setColorMode] = useState('lignees');
  const [q, setQ] = useState('');
  const [qOpen, setQOpen] = useState(false);
  const [qi, setQi] = useState(0);
  const [mapReq, setMapReq] = useState({});
  const [noticeReq, setNoticeReq] = useState(null);
  const [font, setFont] = useState('sans-serif');
  const [oldFont, setOldFont] = useState('serif');
  const [look, setLook] = useState('moderne'); // apparence de l'arbre : moderne | ancien
  const [showKey, setShowKey] = useState(false); // familles alliées masquées par défaut
  const [treeBranch, setTreeBranch] = useState('vanhille'); // forme Arbre : une branche à la fois (null = tout l'arbre)
  const [tools, setTools] = useState(true);
  const wheelRef = useRef(null);
  const pendingFocus = useRef(null);

  useEffect(() => {
    loadData().then(setRaw).catch((e) => setErr(String(e)));
    setFont(getComputedStyle(document.body).fontFamily);
    setOldFont((getComputedStyle(document.documentElement).getPropertyValue('--font-old') || 'serif').trim() + ', Georgia, serif');
    if (window.innerWidth < 760) setTools(false);
    const h = readHash();
    if (h.v && VIEWS.some(([k]) => k === h.v)) setView(h.v);
    if (h.p) { setSelected(h.p); pendingFocus.current = h.p; }
    if (h.f === 'ancien') { setShape('arbre'); setLook('ancien'); }
    if (h.f === 'arbre') { setShape('arbre'); if (h.b !== undefined) setTreeBranch(BRANCH_ORDER.includes(h.b) ? h.b : null); }
  }, []);
  const model = useMemo(() => (raw ? buildModel(raw) : null), [raw]);

  // lien partageable
  useEffect(() => {
    const h = new URLSearchParams();
    if (view !== 'roue') h.set('v', view);
    if (view === 'roue' && shape === 'arbre') h.set('f', look === 'ancien' ? 'ancien' : 'arbre');
    if (view === 'roue' && shape === 'arbre' && look !== 'ancien') h.set('b', treeBranch || 'tout');
    if (selected) h.set('p', selected);
    const s = h.toString();
    window.history.replaceState(null, '', s ? '#' + s : window.location.pathname);
  }, [view, selected, shape, look, treeBranch]);

  const vkey = wheelView === 'synth' ? 'synth' : direct ? 'direct' : 'full';

  // centrer une personne dans la roue après changement de vue
  useEffect(() => {
    if (!model || view !== 'roue' || !pendingFocus.current) return;
    const id = pendingFocus.current;
    const t = setTimeout(() => {
      if (wheelRef.current && wheelRef.current.focus(id)) pendingFocus.current = null;
    }, 120);
    return () => clearTimeout(t);
  });

  const inWheel = useCallback((id) => {
    if (!model) return false;
    return model.wheels[vkey].w.some((w) => w[0] === id) || id === 'carole' || id === 'olivier';
  }, [model, vkey]);

  const openPerson = useCallback((id, { focus = true } = {}) => {
    if (!model || !model.P[id]) return;
    setSelected(id);
    if (!focus) return;
    if (view === 'roue' && shape === 'arbre') {
      // personne au-delà des générations affichées : on affiche tout l'arbre
      if (wheelRef.current && wheelRef.current.has(id)) wheelRef.current.focus(id);
      else if (model.wheels.full.w.some((w) => w[0] === id)) {
        // personne hors de la branche affichée : on passe à sa branche, ou à tout l'arbre
        const b = model.branchOf[id];
        if (look !== 'ancien') setTreeBranch(BRANCH_ORDER.includes(b) ? b : null);
        setTreeGens('all'); setSide('both'); pendingFocus.current = id;
      }
    } else if (view === 'roue') {
      // si la personne n'est pas dans la vue actuelle, passer à la vue complète
      const inCur = model.wheels[vkey].w.some((w) => w[0] === id);
      const inFull = model.wheels.full.w.some((w) => w[0] === id);
      if (!inCur && inFull) { setWheelView('full'); setDirect(false); setSide('both'); }
      if (!inCur && inFull) pendingFocus.current = id;
      else if (wheelRef.current) wheelRef.current.focus(id);
    }
  }, [model, view, vkey, shape, look]);

  const results = useMemo(() => (model && q.length > 1 ? searchPeople(model, q) : []), [model, q]);
  const choose = (id) => {
    setQ('');
    setQOpen(false);
    if (view === 'carte' || view === 'ciel' || view === 'lignees' || view === 'recits') {
      setSelected(id);
      if (view !== 'carte') { setView('roue'); pendingFocus.current = id; }
      return;
    }
    openPerson(id);
  };

  if (err) return <div className="loading">Impossible de charger l'arbre. {err}</div>;
  if (!model) return <div className="loading"><span className="spin" />Chargement de l'arbre…</div>;

  const P = model.P;
  const ancCount = Object.values(P).filter((p) => p.anc).length;

  return (
    <div className={'app view-' + view + (selected ? ' has-fiche' : '')}>
      <header className="top">
        <div className="brand">
          <h1>Carole &amp; Olivier</h1>
          <p>{Object.keys(P).length.toLocaleString('fr-FR')} personnes, dont {ancCount.toLocaleString('fr-FR')} ancêtres. <a className="send-photos" href="/photos">Envoyer des photos</a></p>
        </div>
        <div className="search" role="combobox" aria-expanded={qOpen && results.length > 0} aria-haspopup="listbox">
          <input
            type="search" value={q} placeholder="Chercher une personne, un lieu, un métier"
            aria-label="Chercher une personne"
            onChange={(e) => { setQ(e.target.value); setQOpen(true); setQi(0); }}
            onFocus={() => setQOpen(true)}
            onBlur={() => setTimeout(() => setQOpen(false), 150)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setQi(Math.min(qi + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setQi(Math.max(qi - 1, 0)); }
              if (e.key === 'Enter' && results[qi]) choose(results[qi]);
              if (e.key === 'Escape') setQOpen(false);
            }}
          />
          {qOpen && results.length > 0 && (
            <ul className="results" role="listbox">
              {results.map((id, i) => {
                const p = P[id];
                const br = BRANCHES[model.branchOf[id]];
                return (
                  <li key={id} role="option" aria-selected={i === qi}>
                    <button className={i === qi ? 'on' : ''} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(id)}>
                      <i style={{ background: br ? br.c : '#C5CCD6' }} />
                      <span className="r-name">{p.n}</span>
                      <span className="r-sub">{[years(p), p.job].filter(Boolean).join(', ')}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {qOpen && q.length > 1 && results.length === 0 && <div className="results empty">Aucune personne ne correspond. Essayez un nom de famille ou un lieu.</div>}
        </div>
        <nav className="tabs" aria-label="Vues">
          {VIEWS.map(([k, t]) => (
            <button key={k} className={view === k ? 'on' : ''} aria-current={view === k ? 'page' : undefined} onClick={() => { setView(k); if (k === 'roue' && selected) pendingFocus.current = selected; }}>{t}</button>
          ))}
        </nav>
      </header>

      <main className="stage">
        {view === 'roue' && (
          <>
            {shape === 'arbre' ? (
              look === 'ancien' ? (
                <Crown ref={wheelRef} model={model} gens={treeGens} selected={selected} onSelect={(id) => setSelected(id)} fontFamily={oldFont} />
              ) : (
                <Tree ref={wheelRef} model={model} gens={treeGens} side={side} branch={treeBranch ? GP_OF[treeBranch] : null} colorMode={colorMode} selected={selected}
                  onSelect={(id) => setSelected(id)} fontFamily={font} />
              )
            ) : (
              <Wheel ref={wheelRef} model={model} view={vkey} side={side} colorMode={colorMode} selected={selected}
                onSelect={(id) => setSelected(id)} fontFamily={font} />
            )}
            <div className={'wheel-tools' + (tools ? '' : ' closed')}>
              <button className="tools-toggle" onClick={() => setTools(!tools)} aria-expanded={tools}>{tools ? 'Fermer les réglages' : 'Réglages'}</button>
              {tools && (<>
              <div className="tool">
                <span>Forme</span>
                <div className="seg">
                  <button className={shape === 'cercle' ? 'on' : ''} onClick={() => setShape('cercle')}>Roue</button>
                  <button className={shape === 'arbre' && look !== 'ancien' ? 'on' : ''} onClick={() => { setShape('arbre'); setLook('moderne'); setTreeBranch((b) => b || BRANCH_ORDER[0]); }}>Arbre</button>
                  <button className={shape === 'arbre' && look === 'ancien' ? 'on' : ''} onClick={() => { setShape('arbre'); setLook('ancien'); }}>Ancien</button>
                </div>
              </div>
              <div className="tool">
                <span>Générations</span>
                {shape === 'arbre' ? (
                  <div className="seg">
                    {[[3, '3'], [5, '5'], ['all', 'Toutes']].map(([k, t]) => (
                      <button key={k} className={treeGens === k ? 'on' : ''} onClick={() => setTreeGens(k)}>{t}</button>
                    ))}
                  </div>
                ) : (
                  <div className="seg">
                    <button className={wheelView === 'full' ? 'on' : ''} onClick={() => setWheelView('full')}>Toutes</button>
                    <button className={wheelView === 'synth' ? 'on' : ''} onClick={() => setWheelView('synth')}>5</button>
                  </div>
                )}
              </div>
              {shape === 'arbre' && look !== 'ancien' && (
                <div className="tool">
                  <span>Branche</span>
                  {treeBranch ? (() => {
                    const i = BRANCH_ORDER.indexOf(treeBranch);
                    const n = BRANCH_ORDER.length;
                    return (
                      <>
                        <div className="branch-pick">
                          <button onClick={() => setTreeBranch(BRANCH_ORDER[(i - 1 + n) % n])} aria-label="Branche précédente">‹</button>
                          <span className="bp-name" title={BRANCHES[treeBranch].qui}><i style={{ background: BRANCHES[treeBranch].c }} />{BRANCHES[treeBranch].nom} <small>{i + 1}/{n}</small></span>
                          <button onClick={() => setTreeBranch(BRANCH_ORDER[(i + 1) % n])} aria-label="Branche suivante">›</button>
                        </div>
                        <button className="branch-all" onClick={() => setTreeBranch(null)}>Voir tout l'arbre</button>
                      </>
                    );
                  })() : (
                    <button className="branch-all" onClick={() => setTreeBranch(BRANCH_ORDER[0])}>Voir une branche à la fois</button>
                  )}
                </div>
              )}
              {!(shape === 'arbre' && look !== 'ancien' && treeBranch) && <div className="tool">
                <span>Côté</span>
                <div className="seg">
                  <button className={side === 'both' ? 'on' : ''} onClick={() => setSide('both')}>Les deux</button>
                  <button className={side === 'c' ? 'on' : ''} onClick={() => setSide('c')}>Carole</button>
                  <button className={side === 'o' ? 'on' : ''} onClick={() => setSide('o')}>Olivier</button>
                </div>
              </div>}
              <div className="tool">
                <span>Couleurs</span>
                <div className="seg">
                  <button className={colorMode === 'lignees' ? 'on' : ''} onClick={() => setColorMode('lignees')}>Lignées</button>
                  <button className={colorMode === 'branches' ? 'on' : ''} onClick={() => setColorMode('branches')}>Branches</button>
                </div>
              </div>
              {shape === 'cercle' && <label className={'check' + (wheelView === 'synth' ? ' off' : '')}>
                <input type="checkbox" checked={direct} disabled={wheelView === 'synth'} onChange={(e) => setDirect(e.target.checked)} />
                Ancêtres seulement
              </label>}
              <div className="zoom">
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1.5)} aria-label="Zoomer">+</button>
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1 / 1.5)} aria-label="Dézoomer">−</button>
                <button onClick={() => wheelRef.current && wheelRef.current.fit()}>Vue globale</button>
                <button onClick={() => wheelRef.current && wheelRef.current.home()}>Recentrer</button>
              </div>
              </>)}
            </div>
            <div className={'legend' + (showKey ? '' : ' closed')}>
              <button className="legend-toggle" onClick={() => setShowKey(!showKey)} aria-expanded={showKey}>{showKey ? 'Masquer les familles alliées' : 'Familles alliées'}</button>
              {showKey && (
                <>
                  {colorMode === 'branches' ? (
                    <div className="legend-items">
                      {BRANCH_ORDER.map((k) => (
                        <button key={k} onClick={() => openPerson(GP_OF[k])} title={BRANCHES[k].qui}>
                          <i style={{ background: BRANCHES[k].c }} />{BRANCHES[k].nom}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      <p className="legend-note">Une couleur par lignée (même nom de père en fils) sur 3 générations ou plus. En gris, les lignées plus courtes.</p>
                      <div className="legend-items lin-list">
                        {model.lineage.list.map((l) => (
                          <button key={l.id} onClick={() => openPerson(l.id)} title={`Plus ancien connu : ${model.P[l.id].n}`}>
                            <i style={{ background: l.c }} />{l.nom} <small>{l.gens}</small>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                  <p className="legend-key">
                    <span><i className="k-full" />ancêtre</span>
                    <span><i className="k-pale" />frère ou sœur</span>
                    <span><i className="k-ref" />déjà dessiné ailleurs</span>
                    {shape === 'arbre' && <span><i className="k-star" />à savoir</span>}
                    <span><i className="k-thread" />fil vers Carole ou Olivier</span>
                  </p>
                </>
              )}
            </div>
          </>
        )}
        {view === 'carte' && (
          <MapView model={model} person={mapReq.person} voyage={mapReq.voyage} year={mapReq.year} onOpen={(id) => setSelected(id)} />
        )}
        {view === 'lignees' && <Lignees model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'metiers' && <Metiers model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'recits' && (
          <Recits model={model} openIndex={noticeReq} onOpen={(id) => setSelected(id)}
            onMap={(pid, y) => { setMapReq({ person: pid || undefined, year: y, t: Date.now() }); setView('carte'); }}
            onVoyage={(v) => { setMapReq({ voyage: v, t: Date.now() }); setView('carte'); }} />
        )}
        {view === 'ciel' && <Constellation model={model} selected={selected} onOpen={(id) => setSelected(id)} fontFamily={font} />}
      </main>

      {selected && P[selected] && (
        <Fiche model={model} id={selected} inWheel={inWheel(selected)}
          others={view === 'roue' && shape === 'cercle' && wheelRef.current && wheelRef.current.count ? wheelRef.current.count(selected) : 0}
          onOther={() => wheelRef.current && wheelRef.current.focusOther(selected)}
          onOpen={(id) => openPerson(id)}
          onClose={() => setSelected(null)}
          onMap={(id) => { setMapReq({ person: id, t: Date.now() }); setView('carte'); }}
          onNotice={(i) => { setNoticeReq(i); setView('recits'); }} />
      )}
    </div>
  );
}
