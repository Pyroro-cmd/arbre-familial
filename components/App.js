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
import { buildModel, searchPeople, years, pathToRoot } from '@/lib/model';
import { shortName } from '@/lib/names';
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
  const [wheelGens, setWheelGens] = useState(4); // générations de la roue : 4 (au départ, tous les noms tiennent) | 5 | 'all'
  const [root, setRoot] = useState(null); // roue d'une seule personne (null = Carole et Olivier)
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
  const [hint, setHint] = useState(false); // aide « touchez une personne… », jusqu'à la première roue ouverte
  const [tools, setTools] = useState(false); // réglages repliés au départ
  const wheelRef = useRef(null);
  const pendingFocus = useRef(null);
  const lastRoot = useRef(null);

  useEffect(() => {
    loadData().then(setRaw).catch((e) => setErr(String(e)));
    setFont(getComputedStyle(document.body).fontFamily);
    setOldFont((getComputedStyle(document.documentElement).getPropertyValue('--font-old') || 'serif').trim() + ', Georgia, serif');
    try { setHint(localStorage.getItem('roue-aide') !== 'vue'); } catch (e) { setHint(true); }
    const h = readHash();
    if (h.v && VIEWS.some(([k]) => k === h.v)) setView(h.v);
    if (h.p) { setSelected(h.p); pendingFocus.current = h.p; }
    if (h.r) { setRoot(h.r); lastRoot.current = h.r; }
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
    if (view === 'roue' && shape === 'cercle' && root) h.set('r', root);
    if (selected) h.set('p', selected);
    const s = h.toString();
    const url = s ? '#' + s : window.location.pathname;
    // changer de roue ajoute une étape : le bouton « retour » du navigateur revient à la roue d'avant
    if (root !== lastRoot.current) window.history.pushState(null, '', url);
    else window.history.replaceState(null, '', url);
    lastRoot.current = root;
  }, [view, selected, shape, look, treeBranch, root]);
  useEffect(() => {
    const back = () => {
      const h = readHash();
      lastRoot.current = h.r || null;
      setRoot(h.r || null);
      setSelected(h.p || null);
      setView(h.v && VIEWS.some(([k]) => k === h.v) ? h.v : 'roue');
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  // roue affichée
  const all = wheelGens === 'all';
  const geo = useMemo(() => (model ? model.geoFor({ root, gens: wheelGens, direct }) : null), [model, root, wheelGens, direct]);
  const hasIn = (g, id) => id === g.root || (!g.root && (id === 'carole' || id === 'olivier')) || g.w.some((w) => w[0] === id);

  // Montrer une personne sur la roue : dans la roue ouverte si elle y est, sinon dans celle de
  // Carole et Olivier, sinon dans la roue d'un de ses descendants (2 générations plus bas, pour la
  // voir avec ses enfants et ses parents). Renvoie faux si elle n'est sur aucune roue.
  const locate = useCallback((id) => {
    if (!model || !model.P[id]) return false;
    const opt = { gens: wheelGens, direct: false };
    const cur = model.geoFor({ root, gens: wheelGens, direct });
    if (hasIn(cur, id)) return true;
    setSide('both');
    if (hasIn(model.geoFor(opt), id)) { setDirect(false); setRoot(null); return true; }
    const path = pathToRoot(model, id) || [];
    for (const d of [2, 3, 1, 4]) {
      const r = path[d];
      if (r && hasIn(model.geoFor({ ...opt, root: r }), id)) { setDirect(false); setRoot(r); return true; }
    }
    return false;
  }, [model, root, wheelGens, direct]);

  // ouvrir la roue d'une personne (elle passe au centre)
  const openWheel = useCallback((id) => {
    if (!model || !model.P[id] || !(model.P[id].par || []).some((x) => model.P[x.id])) return;
    setSelected(null);
    setSide('both');
    setShape('cercle');
    setView('roue');
    setRoot(id);
    setHint(false);
    try { localStorage.setItem('roue-aide', 'vue'); } catch (e) { /* stockage refusé : sans importance */ }
  }, [model]);

  // centrer une personne dans la roue après changement de vue
  useEffect(() => {
    if (!model || view !== 'roue' || !pendingFocus.current) return;
    const id = pendingFocus.current;
    const t = setTimeout(() => {
      if (!wheelRef.current) return;
      if (wheelRef.current.focus(id)) pendingFocus.current = null;
      else if (shape === 'cercle' && (wheelRef.current.has(id) || !locate(id))) pendingFocus.current = null;
    }, 120);
    return () => clearTimeout(t);
  });

  const inWheel = useCallback((id) => {
    if (!model) return false;
    return model.wheels.full.w.some((w) => w[0] === id) || id === 'carole' || id === 'olivier';
  }, [model]);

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
      if (hasIn(model.geoFor({ root, gens: wheelGens, direct }), id) && side === 'both') { if (wheelRef.current) wheelRef.current.focus(id); }
      else if (locate(id)) { setSide('both'); pendingFocus.current = id; }
    }
  }, [model, view, shape, look, root, wheelGens, direct, side, locate]);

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
  // chemin de Carole ou Olivier jusqu'à la personne au centre de la roue
  const center = root && P[root] ? root : null;
  const chemin = center ? (pathToRoot(model, center) || [center]).slice().reverse() : [];
  const short = chemin.length > 4 ? chemin.slice(-3) : chemin;
  const cut = chemin.length - short.length;
  const nextBranch = (d) => setTreeBranch(BRANCH_ORDER[(BRANCH_ORDER.indexOf(treeBranch) + d + BRANCH_ORDER.length) % BRANCH_ORDER.length]);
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
            type="search" value={q} placeholder="Nom, lieu ou métier"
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
              <Wheel ref={wheelRef} model={model} data={geo} side={side} colorMode={colorMode} selected={selected}
                onSelect={(id) => setSelected(id)} onOpenWheel={openWheel} fontFamily={font} />
            )}
            {shape === 'cercle' && center && (
              <nav className="chemin" aria-label="Chemin jusqu'à cette roue" ref={(el) => { if (el) el.scrollLeft = el.scrollWidth; }}>
                <button onClick={() => setRoot(null)}>Carole &amp; Olivier</button>
                {cut > 0 && <><i>›</i><button onClick={() => openWheel(chemin[cut - 1])} title={P[chemin[cut - 1]].n} aria-label={`Revenir à ${P[chemin[cut - 1]].n}`}>…</button></>}
                {short.map((id) => (
                  <span key={id}><i>›</i>{id === center ? <strong aria-current="page">{shortName(P, id)}</strong> : <button onClick={() => openWheel(id)}>{shortName(P, id)}</button>}</span>
                ))}
              </nav>
            )}
            {shape === 'arbre' && look !== 'ancien' && (
              <div className="chemin">
                {treeBranch ? (
                  <>
                    <button className="bp-arrow" onClick={() => nextBranch(-1)} aria-label="Branche précédente">‹</button>
                    <strong title={BRANCHES[treeBranch].qui}><b style={{ background: BRANCHES[treeBranch].c }} />{BRANCHES[treeBranch].nom} <small>{BRANCH_ORDER.indexOf(treeBranch) + 1}/{BRANCH_ORDER.length}</small></strong>
                    <button className="bp-arrow" onClick={() => nextBranch(1)} aria-label="Branche suivante">›</button>
                    <button onClick={() => setTreeBranch(null)}>Tout l'arbre</button>
                  </>
                ) : <button onClick={() => setTreeBranch(BRANCH_ORDER[0])}>Une branche à la fois</button>}
              </div>
            )}
            {shape === 'cercle' && hint && !center && !selected && (
              <p className="aide-roue">Touchez une personne, puis «&nbsp;Voir&nbsp;sa&nbsp;roue&nbsp;» pour remonter sa branche.</p>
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
                    {[[4, '4'], [5, '5'], ['all', 'Toutes']].map(([k, t]) => (
                      <button key={k} className={wheelGens === k ? 'on' : ''} onClick={() => setWheelGens(k)}>{t}</button>
                    ))}
                  </div>
                )}
              </div>
              {!(shape === 'arbre' && look !== 'ancien' && treeBranch) && !(shape === 'cercle' && center) && <div className="tool">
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
              {shape === 'cercle' && <label className="check">
                <input type="checkbox" checked={direct} onChange={(e) => setDirect(e.target.checked)} />
                Ancêtres seulement
              </label>}
              </>)}
            </div>
            <div className="zoom">
              <button onClick={() => wheelRef.current && wheelRef.current.zoom(1.5)} aria-label="Zoomer">+</button>
              <button onClick={() => wheelRef.current && wheelRef.current.zoom(1 / 1.5)} aria-label="Dézoomer">−</button>
              <button className="z-text" onClick={() => wheelRef.current && wheelRef.current.home()}>Recentrer</button>
              {(shape === 'arbre' || all) && <button className="z-text" onClick={() => wheelRef.current && wheelRef.current.fit()}>Vue globale</button>}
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
                    {shape === 'cercle' && !all && <span><i className="k-more" />trait au bord : ses parents sont connus, sa roue continue</span>}
                    <span><i className="k-thread" />{shape === 'cercle' && !all ? 'chemin vers le centre' : 'fil vers Carole ou Olivier'}</span>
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
          onWheel={(view === 'roue' && shape === 'cercle' && center === selected) || !(P[selected].par || []).some((x) => P[x.id]) ? null : () => openWheel(selected)}
          onClose={() => setSelected(null)}
          onMap={(id) => { setMapReq({ person: id, t: Date.now() }); setView('carte'); }}
          onNotice={(i) => { setNoticeReq(i); setView('recits'); }} />
      )}
    </div>
  );
}
