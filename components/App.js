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
import Fil from './Fil';
import Portraits from './Portraits';
import CeJour from './CeJour';
import Imprimer from './Imprimer';
import { buildModel, searchPeople, years, pathToRoot, relation } from '@/lib/model';
import { shortName } from '@/lib/names';
import Rond from './Rond';
import { BRANCHES, BRANCH_ORDER, FAMILLES, FAMILY_ORDER, ALLIED, OTHER } from '@/lib/colors';

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="loading">Chargement de la carte…</div> });

// Quatre onglets ; l'onglet Arbre réunit toutes les façons de regarder la famille (Roman, 23 décembre 2026).
const VIEWS = [
  ['roue', 'Arbre'],
  ['carte', 'Carte'],
  ['metiers', 'Métiers'],
  ['recits', 'Récits'],
];
const SOUS = [
  ['cercle', 'Roue'],
  ['arbre', 'Branches'],
  ['ancien', 'Dessin'],
  ['portraits', 'Portraits'],
  ['lignees', 'Lignées'],
  ['ciel', 'Constellation'],
];
const DANS_ARBRE = ['roue', 'portraits', 'lignees', 'ciel'];
const CONNUES = [...VIEWS.map(([k]) => k), ...DANS_ARBRE]; // vues possibles dans un lien (#v=…)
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
  const [wheelGens, setWheelGens] = useState('all'); // générations de la roue : 'all' (toutes, au départ) | 5 | 4 | 'auto' (autant que l'écran en écrit en grand)
  const [root, setRoot] = useState(null); // roue d'une seule personne (null = Carole et Olivier)
  const [shape, setShape] = useState('cercle'); // cercle | arbre
  const [treeGens, setTreeGens] = useState('all'); // 3 | 5 | 'all'
  const [direct, setDirect] = useState(true); // roue sans les frères et sœurs (au départ : parents directs seulement)
  const [stage, setStage] = useState(null); // taille de la zone de la roue
  const [photos, setPhotos] = useState(true); // ronds de profil sur la roue
  const [mini, setMini] = useState(true); // téléphone : carte courte au toucher, fiche entière sur demande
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
  const [tools, setTools] = useState(false); // réglages repliés au départ
  const [impression, setImpression] = useState(null); // page à imprimer : { root } (null = Carole et Olivier)
  const wheelRef = useRef(null);
  const pendingFocus = useRef(null);
  const lastRoot = useRef(null);
  const sousRef = useRef(null);

  useEffect(() => {
    loadData().then(setRaw).catch((e) => setErr(String(e)));
    setFont(getComputedStyle(document.body).fontFamily);
    setOldFont((getComputedStyle(document.documentElement).getPropertyValue('--font-old') || 'serif').trim() + ', Georgia, serif');
    // frères et sœurs et photos : le dernier choix ; au départ, parents directs seulement, avec les photos
    try {
      setDirect(localStorage.getItem('roue-fratries') !== 'oui');
      setPhotos(localStorage.getItem('roue-photos') !== 'non');
    } catch (e) { /* stockage refusé : réglages de départ */ }
    const h = readHash();
    if (h.v && CONNUES.includes(h.v)) setView(h.v);
    if (h.p) { setSelected(h.p); pendingFocus.current = h.p; }
    if (h.r) { setRoot(h.r); lastRoot.current = h.r; }
    if (h.f === 'ancien') { setShape('arbre'); setLook('ancien'); }
    if (h.f === 'arbre') { setShape('arbre'); if (h.b !== undefined) setTreeBranch(BRANCH_ORDER.includes(h.b) ? h.b : null); }
  }, []);
  const model = useMemo(() => (raw ? buildModel(raw) : null), [raw]);
  // taille de la zone de la roue, suivie en continu (rotation du téléphone, fenêtre redimensionnée)
  const ro = useRef(null);
  const stageRef = useCallback((el) => {
    if (ro.current) ro.current.disconnect();
    if (!el) return;
    ro.current = new ResizeObserver(() => {
      const w = Math.round(el.clientWidth), h = Math.round(el.clientHeight);
      setStage((o) => (o && o.w === w && o.h === h ? o : { w, h }));
    });
    ro.current.observe(el);
  }, []);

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
      setView(h.v && CONNUES.includes(h.v) ? h.v : 'roue');
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  // roue affichée
  const all = wheelGens === 'all';
  const phone = !!stage && stage.w < 760;
  const strip = !!stage && (phone || (stage.w < 1100 && stage.w < stage.h * 1.5)); // pas assez large pour le fil à gauche : il passe en haut
  const bars = phone ? { top: 108, bottom: 64 } : strip ? { top: 116, bottom: 0 } : { top: 0, bottom: 0 };
  // rayon libre pour la roue, en pixels (arrondi : une petite variation ne recalcule pas tout)
  const avail = stage ? Math.max(150, Math.floor((Math.min(stage.w, stage.h - bars.top - bars.bottom) / 2 - 3) / 3) * 3) : 340;
  const rond = photos ? (phone ? 26 : 30) : 0; // diamètre minimal des ronds de profil
  const opts = useMemo(() => ({ gens: wheelGens, direct, avail, rond }), [wheelGens, direct, avail, rond]);
  const geo = useMemo(() => (model ? model.geoFor({ ...opts, root }) : null), [model, root, opts]);
  const hasIn = (g, id) => id === g.root || (!g.root && (id === 'carole' || id === 'olivier')) || g.w.some((w) => w[0] === id);

  // Montrer une personne sur la roue : dans la roue ouverte si elle y est, sinon dans celle de
  // Carole et Olivier, sinon dans la roue d'un de ses descendants (2 générations plus bas, pour la
  // voir avec ses enfants et ses parents). Renvoie faux si elle n'est sur aucune roue.
  const locate = useCallback((id) => {
    if (!model || !model.P[id]) return false;
    if (hasIn(model.geoFor({ ...opts, root }), id)) return true;
    setSide('both');
    const path = pathToRoot(model, id) || [];
    // d'abord sans changer le réglage ; un frère ou une sœur demande d'afficher les fratries
    for (const d of direct ? [true, false] : [false]) {
      const o = { ...opts, direct: d };
      if (hasIn(model.geoFor(o), id)) { setDirect(d); setRoot(null); return true; }
      for (const k of [2, 3, 1, 4]) {
        if (path[k] && hasIn(model.geoFor({ ...o, root: path[k] }), id)) { setDirect(d); setRoot(path[k]); return true; }
      }
    }
    return false;
  }, [model, root, opts, direct]);

  // ouvrir la roue d'une personne (elle passe au centre)
  const openWheel = useCallback((id) => {
    if (!model || !model.P[id] || !(model.P[id].par || []).some((x) => model.P[x.id])) return;
    setSelected(null);
    setSide('both');
    setShape('cercle');
    setView('roue');
    setRoot(id);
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
      if (hasIn(model.geoFor({ ...opts, root }), id) && side === 'both') { if (wheelRef.current) wheelRef.current.focus(id); }
      else if (locate(id)) { setSide('both'); pendingFocus.current = id; }
    }
  }, [model, view, shape, look, root, opts, side, locate]);
  // téléphone : la façon de regarder choisie reste visible dans la barre, qui défile
  useEffect(() => {
    const b = sousRef.current, on = b && b.querySelector('.on');
    if (on && b.scrollWidth > b.clientWidth) b.scrollTo({ left: on.offsetLeft - (b.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }, [view, shape, look, model]);
  const fratries = (on) => {
    setDirect(!on);
    try { localStorage.setItem('roue-fratries', on ? 'oui' : 'non'); } catch (e) { /* stockage refusé */ }
  };

  const results = useMemo(() => (model && q.length > 1 ? searchPeople(model, q) : []), [model, q]);
  const choose = (id) => {
    setQ('');
    setQOpen(false);
    if (view !== 'roue') {
      setSelected(id);
      if (view !== 'carte' && view !== 'metiers') { setView('roue'); pendingFocus.current = id; }
      return;
    }
    openPerson(id);
  };

  if (err) return <div className="loading">Impossible de charger l'arbre. {err}</div>;
  if (!model) return <div className="loading"><span className="spin" />Chargement de l'arbre…</div>;

  const P = model.P;
  const center = root && P[root] ? root : null; // personne au centre de la roue
  const roue = view === 'roue' && shape === 'cercle';
  // téléphone : au toucher sur la roue, une carte courte en bas ; la fiche entière sur demande
  const carte = phone && roue && mini && selected && P[selected] ? P[selected] : null;
  const fiche = selected && P[selected] && !carte;
  const peutOuvrir = selected && P[selected] && center !== selected && (P[selected].par || []).some((x) => P[x.id]);
  const bas = !!stage && !phone && stage.h < 420; // téléphone couché : la roue à droite des commandes
  const inset = { ...bars, left: strip ? 0 : bas ? Math.max(236, Math.min(530, stage.w - 2 * avail - 10)) : 236, right: fiche && !phone ? 410 : 0, ...(carte ? { bottom: 172 } : {}) };
  const suivre = (id) => { if ((P[id].par || []).some((x) => P[x.id]) && id !== center) openWheel(id); else openPerson(id); };
  // façon de regarder l'arbre : roue, branches, dessin, portraits, lignées, constellation
  const sous = view !== 'roue' ? view : shape === 'cercle' ? 'cercle' : look === 'ancien' ? 'ancien' : 'arbre';
  const allerA = (k) => {
    setTools(false);
    if (DANS_ARBRE.includes(k)) { setView(k); if (phone) setSelected(null); return; }
    setView('roue');
    setShape(k === 'cercle' ? 'cercle' : 'arbre');
    if (k !== 'cercle') setLook(k === 'ancien' ? 'ancien' : 'moderne');
    if (k === 'arbre') setTreeBranch((b) => b || BRANCH_ORDER[0]);
    if (selected) pendingFocus.current = selected;
  };
  const nextBranch = (d) => setTreeBranch(BRANCH_ORDER[(BRANCH_ORDER.indexOf(treeBranch) + d + BRANCH_ORDER.length) % BRANCH_ORDER.length]);

  return (
    <div className={'app view-' + view + (fiche ? ' has-fiche' : '') + (carte ? ' has-carte' : '')}>
      <header className="top">
        <div className="brand">
          <h1>Carole &amp; Olivier</h1>
          <a className="send-photos" href="/photos">Envoyer des photos</a>
        </div>
        <div className="search" role="combobox" aria-expanded={qOpen && results.length > 0} aria-haspopup="listbox">
          <input
            type="search" value={q} placeholder={phone ? 'Nom, lieu ou métier' : `Chercher parmi ${Object.keys(P).length.toLocaleString('fr-FR')} personnes`}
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
                      <span className="r-sub">{[years(p, true), p.job].filter(Boolean).join(', ')}</span>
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
            <button key={k} className={view === k || (k === 'roue' && DANS_ARBRE.includes(view)) ? 'on' : ''} aria-current={view === k ? 'page' : undefined} onClick={() => {
              setView(k);
              if (k === 'roue' && selected) pendingFocus.current = selected;
              else if (phone) setSelected(null); // téléphone : la fiche ouverte cacherait la page choisie
            }}>{t}</button>
          ))}
        </nav>
      </header>

      <main className={'stage' + (DANS_ARBRE.includes(view) ? ' a-sous' : '')} ref={stageRef}>
        {DANS_ARBRE.includes(view) && (
          <nav className="sous" ref={sousRef} aria-label="Façons de regarder l'arbre">
            {SOUS.map(([k, t]) => <button key={k} className={sous === k ? 'on' : ''} aria-current={sous === k ? 'page' : undefined} onClick={() => allerA(k)}>{t}</button>)}
          </nav>
        )}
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
                onSelect={(id) => { setMini(true); setSelected(id); }} onOpenWheel={openWheel} fontFamily={font} inset={inset} />
            )}
            {shape === 'cercle' && strip && (
              selected || center
                ? <Fil model={model} id={selected || center} center={center} ligne onOpen={suivre} onHome={() => { setSelected(null); setRoot(null); }} />
                : <p className="fil fil-ligne fil-aide">Chaque cercle remonte d'une génération.<br />Touchez une personne pour voir son lien.</p>
            )}
            {shape === 'cercle' && !strip && (
              <aside className="fil-panneau">
                <h2>{selected || center ? 'Le fil' : "L'arbre de Carole et Olivier"}</h2>
                {selected || center
                  ? <Fil model={model} id={selected || center} center={center} onOpen={suivre} onHome={center ? () => { setSelected(null); setRoot(null); } : null} />
                  : (
                    <>
                      <p>Carole et Olivier sont au centre. Chaque cercle autour d'eux remonte d'une génération : leurs parents, leurs grands-parents, et ainsi de suite.</p>
                      <p>Touchez une personne pour voir son lien avec eux. « Voir sa roue » remonte encore plus loin.</p>
                    </>
                  )}
                <p className="fil-cle"><span className="est-pere">père</span><span className="est-mere">mère</span></p>
                {!selected && !center && <CeJour model={model} onOpen={(id) => openPerson(id)} court />}
              </aside>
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
            {shape === 'cercle' && (
              <button className="fratries" role="switch" aria-checked={!direct} onClick={() => fratries(direct)}>
                <i />Frères et sœurs
              </button>
            )}
            <div className={'wheel-tools' + (tools ? '' : ' closed')}>
              <button className="tools-toggle" onClick={() => setTools(!tools)} aria-expanded={tools}>{tools ? 'Fermer les réglages' : 'Réglages'}</button>
              {tools && (<>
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
                    {[['all', 'Toutes'], [5, '5'], [4, '4'], ['auto', 'Proches']].map(([k, t]) => (
                      <button key={k} className={wheelGens === k ? 'on' : ''} onClick={() => setWheelGens(k)}>{t}</button>
                    ))}
                  </div>
                )}
              </div>
              {!(shape === 'arbre' && look !== 'ancien' && treeBranch) && !(shape === 'cercle' && (center || !all)) && <div className="tool">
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
                  <button className={colorMode === 'lignees' ? 'on' : ''} onClick={() => setColorMode('lignees')} title="Une couleur par nom de famille">Par nom</button>
                  <button className={colorMode === 'branches' ? 'on' : ''} onClick={() => setColorMode('branches')} title="Une couleur par grand-parent de Carole ou d'Olivier">Par grand-parent</button>
                </div>
              </div>
              {shape === 'cercle' && <label className="check">
                <input type="checkbox" checked={photos} onChange={(e) => { setPhotos(e.target.checked); try { localStorage.setItem('roue-photos', e.target.checked ? 'oui' : 'non'); } catch (x) { /* stockage refusé */ } }} />
                Photos sur la roue
              </label>}
              {shape === 'cercle' && phone && <button className="branch-all" onClick={() => { setTools(false); setImpression({ root: center }); }}>Imprimer cette roue</button>}
              {phone && <button className="branch-all" onClick={() => { setShowKey(!showKey); setTools(false); }}>{showKey ? 'Masquer les couleurs' : 'Que veulent dire les couleurs ?'}</button>}
              </>)}
            </div>
            <div className="zoom">
              <button onClick={() => wheelRef.current && wheelRef.current.zoom(1.5)} aria-label="Zoomer">+</button>
              <button onClick={() => wheelRef.current && wheelRef.current.zoom(1 / 1.5)} aria-label="Dézoomer">−</button>
              <button className="z-text" onClick={() => wheelRef.current && wheelRef.current.home()}>Recentrer</button>
              {shape === 'arbre' && <button className="z-text" onClick={() => wheelRef.current && wheelRef.current.fit()}>Tout voir</button>}
              {shape === 'cercle' && !phone && <button className="z-text" onClick={() => setImpression({ root: center })}>Imprimer</button>}
            </div>
            <div className={'legend' + (showKey ? '' : ' closed')}>
              <button className="legend-toggle" onClick={() => setShowKey(!showKey)} aria-expanded={showKey}>{showKey ? 'Masquer les couleurs' : 'Que veulent dire les couleurs ?'}</button>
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
                      <p className="legend-note">Une couleur par nom de famille transmis de père en fils sur 3 générations ou plus. Le chiffre est le nombre de générations. En gris : les noms portés moins longtemps.</p>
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
                    {shape === 'cercle' && !all && <span><i className="k-more" />trait foncé au bord : la branche continue</span>}
                    {shape === 'cercle' ? <><span><i className="k-pere" />père</span><span><i className="k-mere" />mère</span></> : <span><i className="k-thread" />fil vers Carole ou Olivier</span>}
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
        {view === 'portraits' && <Portraits model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'metiers' && <Metiers model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'recits' && (
          <Recits model={model} openIndex={noticeReq} onOpen={(id) => setSelected(id)}
            onMap={(pid, y) => { setMapReq({ person: pid || undefined, year: y, t: Date.now() }); setView('carte'); }}
            onVoyage={(v) => { setMapReq({ voyage: v, t: Date.now() }); setView('carte'); }} />
        )}
        {view === 'ciel' && <Constellation model={model} selected={selected} onOpen={(id) => setSelected(id)} fontFamily={font} />}
      </main>

      {carte && (
        <div className="carte" role="dialog" aria-label={carte.n}>
          <button className="close" onClick={() => setSelected(null)} aria-label="Fermer">×</button>
          <Rond p={carte} />
          <h2>{shortName(P, selected)}</h2>
          <p>{relation(model, selected).text}</p>
          {years(carte) && <p>{years(carte, true)}</p>}
          <div>
            {peutOuvrir && <button className="plein" onClick={() => openWheel(selected)}>Voir sa roue</button>}
            <button onClick={() => setMini(false)}>Voir sa fiche</button>
          </div>
        </div>
      )}
      {fiche && (
        <Fiche avecFil={!roue || strip} model={model} id={selected} inWheel={inWheel(selected)}
          others={view === 'roue' && shape === 'cercle' && wheelRef.current && wheelRef.current.count ? wheelRef.current.count(selected) : 0}
          onOther={() => wheelRef.current && wheelRef.current.focusOther(selected)}
          onOpen={(id) => openPerson(id)}
          onWheel={peutOuvrir || (P[selected].par || []).some((x) => P[x.id]) && !roue ? () => openWheel(selected) : null}
          onPrint={(P[selected].par || []).some((x) => P[x.id]) ? () => setImpression({ root: selected }) : null}
          onClose={() => { setSelected(null); setMini(true); }}
          onMap={(id) => { setMapReq({ person: id, t: Date.now() }); setView('carte'); }}
          onNotice={(i) => { setNoticeReq(i); setView('recits'); }} />
      )}
      {impression && <Imprimer model={model} root={impression.root} direct={direct} colorMode={colorMode} fontFamily={font} onClose={() => setImpression(null)} />}
    </div>
  );
}
