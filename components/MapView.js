'use client';
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { BRANCHES, BRANCH_ORDER, FAMILLES, FAMILY_ORDER, THREAD, deep } from '@/lib/colors';
import { contextAt, epoque, capital } from '@/lib/model';
import { makeOrigins, REGIONS, REGION_ORDER, SOCLE } from '@/lib/origines';

const STYLE = 'https://tiles.openfreemap.org/styles/positron';
const Y0 = 1300, Y1 = 2000;
// cadrage commun à tous les onglets de la carte (Lieux, Berceaux, Trajets, Origines) :
// l'Europe, de l'Irlande à la mer Noire (choix de Nils, 15 décembre 2026)
const EUROPE = [[-6, 37], [34, 57]];
// téléphone : l'ouest de l'Europe seulement, sinon les lieux de la famille sont trop petits pour être touchés
const OUEST = [[-5.5, 42.5], [12, 52]];
const petit = () => window.innerWidth <= 760;
const cadre = () => (petit() ? OUEST : EUROPE);
// place libre : à droite du panneau sur grand écran, sous le panneau sur téléphone
const padOf = (panel) => (petit() ? { top: (panel ? Math.min(panel.offsetHeight, window.innerHeight * 0.4) : 60) + 24, bottom: 84, left: 16, right: 16 }
  : window.innerWidth > 900 ? { top: 60, bottom: 110, left: 370, right: 40 } : { top: 40, bottom: 120, left: 20, right: 20 });

// Noms de pays et de villes en français (le fond de carte les donne en anglais et dans la langue locale).
function enFrancais(map) {
  for (const l of map.getStyle().layers) {
    const t = l.type === 'symbol' && l.layout && l.layout['text-field'];
    if (t && JSON.stringify(t).includes('name')) map.setLayoutProperty(l.id, 'text-field', ['coalesce', ['get', 'name:fr'], ['get', 'name:latin'], ['get', 'name']]);
  }
}

function dominant(counter) {
  let best = null, n = -1;
  for (const k in counter) if (counter[k] > n) { n = counter[k]; best = k; }
  return best;
}

export default function MapView({ model, mode, setMode, person, voyage, year: yearProp, demande, onOpen }) {
  const el = useRef(null);
  const panel = useRef(null);
  const [plus, setPlus] = useState(false); // téléphone : le reste du panneau, replié au départ pour laisser voir la carte
  const mapRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [year, setYear] = useState(yearProp || Y1);
  const [playing, setPlaying] = useState(false);
  const [branches, setBranches] = useState(() => new Set(BRANCH_ORDER));
  const [popup, setPopup] = useState(null);
  const [activeVoyage, setActiveVoyage] = useState(voyage || null);
  const [focusPerson, setFocusPerson] = useState(person || null);
  const [cible, setCible] = useState('enfants');
  const [region, setRegion] = useState(null);
  const geo = model.raw.geo;
  const voyages = model.raw.voyages || [];

  useEffect(() => { if (person) { setFocusPerson(person); setActiveVoyage(null); } }, [person, demande]);
  useEffect(() => { if (voyage) { setActiveVoyage(voyage); setFocusPerson(null); } }, [voyage, demande]);
  useEffect(() => { if (yearProp) setYear(yearProp); }, [yearProp, demande]);

  // événements géolocalisés
  const evs = useMemo(() => {
    const out = [];
    for (const e of geo.ev) {
      const pl = geo.places[e.pl];
      if (!pl || e.y == null) continue;
      const br = model.branchOf[e.ids[0]] || 'c';
      out.push({ ...e, lat: pl[0], lon: pl[1], br });
    }
    return out;
  }, [geo, model.branchOf]);

  // berceaux : lieux de naissance les plus fréquents par branche et par famille
  const cradles = useMemo(() => {
    const res = [];
    const groups = [
      ...BRANCH_ORDER.map((k) => ({ key: 'b:' + k, nom: 'Branche ' + BRANCHES[k].nom, c: BRANCHES[k].c, test: (e) => e.br === k })),
      ...FAMILY_ORDER.map((k) => ({ key: 'f:' + k, nom: 'Famille ' + FAMILLES[k].nom, c: FAMILLES[k].c, test: (e) => model.P[e.ids[0]]?.line === k })),
    ];
    // une branche = tous les ancêtres d'un grand-parent ; une famille = ceux qui portent le nom
    for (const g of groups) {
      const births = evs.filter((e) => e.t === 'naissance' && g.test(e));
      if (!births.length) continue;
      const cnt = {};
      births.forEach((e) => (cnt[e.pl] = (cnt[e.pl] || 0) + 1));
      const top = Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3);
      const oldest = births.reduce((a, b) => (a.y <= b.y ? a : b));
      res.push({ ...g, n: births.length, top, oldest, place: top[0][0], ll: geo.places[top[0][0]] });
    }
    return res;
  }, [evs, geo.places, model.P]);

  // origines potentielles : pourcentages par région (calcul sur l'arbre) et arrivées estimées
  const originsOf = useMemo(() => makeOrigins(model), [model]);
  const cibles = useMemo(() => {
    const c = [['enfants', 'Leurs enfants', ['carole', 'olivier']], ['carole', 'Carole', ['carole']], ['olivier', 'Olivier', ['olivier']]]
      .filter(([, , ids]) => ids.every((id) => model.P[id]));
    if (focusPerson && model.P[focusPerson] && !['carole', 'olivier'].includes(focusPerson)) c.push(['perso', model.P[focusPerson].n.split(' ')[0], [focusPerson]]);
    return c;
  }, [model.P, focusPerson]);
  useEffect(() => { if (focusPerson && !['carole', 'olivier'].includes(focusPerson)) setCible('perso'); }, [focusPerson]);
  const origins = useMemo(() => {
    if (mode !== 'origines') return null;
    const c = cibles.find((x) => x[0] === cible) || cibles[0];
    if (!c) return null;
    const r = originsOf(c[2]);
    const rows = REGION_ORDER.filter((k) => r.parts[k] >= 0.005).map((k) => ({ k, v: r.parts[k] })).sort((a, b) => b.v - a.v);
    return { rows, suppose: r.suppose, qui: c[1] };
  }, [mode, cible, cibles, originsOf]);

  // création de la carte
  useEffect(() => {
    let map;
    let cancelled = false;
    import('maplibre-gl').then(({ default: maplibregl }) => {
      if (cancelled) return;
      map = new maplibregl.Map({
        container: el.current, style: STYLE, bounds: cadre(), fitBoundsOptions: { padding: padOf(panel.current) }, minZoom: 2, maxZoom: 13,
        attributionControl: { compact: true }, cooperativeGestures: false,
      });
      map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'bottom-right');
      mapRef.current = map;
      map.on('load', () => {
        enFrancais(map);
        const empty = { type: 'FeatureCollection', features: [] };
        ['places', 'moves', 'cradles', 'route', 'stops', 'life', 'orig', 'orig-arrows'].forEach((id) => map.addSource(id, { type: 'geojson', data: empty }));
        map.addLayer({ id: 'orig-arrows', type: 'line', source: 'orig-arrows', layout: { 'line-cap': 'round' },
          paint: { 'line-color': ['get', 'd'], 'line-width': ['get', 'w'], 'line-opacity': 0.75, 'line-dasharray': [2, 2] } });
        map.addLayer({ id: 'orig-arrows-label', type: 'symbol', source: 'orig-arrows', layout: {
          'symbol-placement': 'line-center', 'text-field': ['get', 'label'], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-offset': [0, -0.8] },
          paint: { 'text-color': ['get', 'd'], 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 } });
        map.addLayer({ id: 'orig', type: 'circle', source: 'orig', paint: { 'circle-color': ['get', 'c'], 'circle-opacity': 0.55, 'circle-radius': ['get', 'r'], 'circle-stroke-color': ['get', 'd'], 'circle-stroke-width': ['get', 'sw'] } });
        map.addLayer({ id: 'orig-label', type: 'symbol', source: 'orig', layout: {
          'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 13, 'symbol-sort-key': ['-', 0, ['get', 'r']] },
          paint: { 'text-color': ['get', 'd'], 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 } });
        map.addLayer({ id: 'moves', type: 'line', source: 'moves', paint: { 'line-color': ['get', 'd'], 'line-width': 1.6, 'line-opacity': 0.5 } });
        map.addLayer({ id: 'cradles', type: 'circle', source: 'cradles', paint: { 'circle-color': ['get', 'c'], 'circle-opacity': 0.35, 'circle-radius': ['get', 'r'], 'circle-stroke-color': ['get', 'd'], 'circle-stroke-width': 1.5 } });
        map.addLayer({ id: 'places', type: 'circle', source: 'places', paint: {
          'circle-color': ['get', 'c'], 'circle-radius': ['get', 'r'], 'circle-opacity': 0.9,
          'circle-stroke-color': ['get', 'd'], 'circle-stroke-width': 1 } });
        map.addLayer({ id: 'places-label', type: 'symbol', source: 'places', filter: ['>=', ['get', 'n'], 6], layout: {
          'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'], 'text-size': 12, 'text-offset': [0, 1.3], 'text-anchor': 'top', 'text-allow-overlap': false },
          paint: { 'text-color': '#141B2B', 'text-halo-color': '#FFFFFF', 'text-halo-width': 1.6 } });
        map.addLayer({ id: 'cradles-label', type: 'symbol', source: 'cradles', layout: {
          'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 13,
          'text-variable-anchor': ['center', 'right', 'left', 'top', 'bottom', 'top-left', 'top-right', 'bottom-left', 'bottom-right'], 'text-radial-offset': 1.4, 'text-justify': 'auto', 'symbol-sort-key': ['-', 0, ['get', 'r']] },
          paint: { 'text-color': ['get', 'd'], 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 } });
        map.addLayer({ id: 'life', type: 'line', source: 'life', paint: { 'line-color': THREAD, 'line-width': 3 } });
        map.addLayer({ id: 'route', type: 'line', source: 'route', layout: { 'line-cap': 'round' }, paint: { 'line-color': THREAD, 'line-width': 3, 'line-dasharray': [2, 1.5] } });
        map.addLayer({ id: 'stops', type: 'circle', source: 'stops', paint: { 'circle-color': THREAD, 'circle-radius': 6, 'circle-stroke-color': '#fff', 'circle-stroke-width': 2 } });
        map.addLayer({ id: 'stops-label', type: 'symbol', source: 'stops', layout: {
          'text-field': ['get', 'label'], 'text-font': ['Noto Sans Bold'], 'text-size': 12.5, 'text-offset': [0, 1.2], 'text-anchor': 'top', 'text-allow-overlap': true },
          paint: { 'text-color': '#141B2B', 'text-halo-color': '#FFFFFF', 'text-halo-width': 2 } });
        const clickPlace = (ev) => {
          const f = ev.features && ev.features[0];
          if (!f) return;
          setPopup({ name: f.properties.name, x: ev.point.x, y: ev.point.y });
        };
        map.on('click', 'places', clickPlace);
        map.on('click', 'stops', (ev) => {
          const f = ev.features[0];
          setPopup({ text: f.properties.text, name: f.properties.label, x: ev.point.x, y: ev.point.y });
        });
        map.on('click', 'cradles', clickPlace);
        map.on('click', 'orig', (ev) => { const f = ev.features && ev.features[0]; if (f) setRegion(f.properties.k); });
        ['places', 'stops', 'cradles', 'orig'].forEach((l) => {
          map.on('mouseenter', l, () => (map.getCanvas().style.cursor = 'pointer'));
          map.on('mouseleave', l, () => (map.getCanvas().style.cursor = ''));
        });
        map.on('movestart', () => setPopup(null));
        setReady(true);
      });
    });
    return () => { cancelled = true; map && map.remove(); mapRef.current = null; };
  }, []);

  // lieux (selon l'année et les branches)
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const byPl = {};
    for (const e of evs) {
      if (mode === 'origines' || e.y > year) continue;
      if (BRANCH_ORDER.includes(e.br) && !branches.has(e.br)) continue;
      if (focusPerson && !e.ids.includes(focusPerson)) continue;
      const o = (byPl[e.pl] = byPl[e.pl] || { n: 0, br: {}, lat: e.lat, lon: e.lon });
      o.n++;
      o.br[e.br] = (o.br[e.br] || 0) + 1;
    }
    const features = Object.entries(byPl).map(([name, o]) => {
      const br = dominant(o.br);
      return { type: 'Feature', geometry: { type: 'Point', coordinates: [o.lon, o.lat] },
        properties: { name, n: o.n, c: (BRANCHES[br] || BRANCHES.c).c, d: deep((BRANCHES[br] || BRANCHES.c).c), r: Math.min(26, 3.5 + Math.sqrt(o.n) * 2.2) } };
    });
    map.getSource('places').setData({ type: 'FeatureCollection', features });
    // migrations
    const mv = mode === 'migrations' ? geo.moves.filter((m) => m.y <= year && geo.places[m.f] && geo.places[m.to] && m.f !== m.to)
      .filter((m) => branches.has(model.branchOf[m.id]) || !BRANCH_ORDER.includes(model.branchOf[m.id]))
      .map((m) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[geo.places[m.f][1], geo.places[m.f][0]], [geo.places[m.to][1], geo.places[m.to][0]]] },
        properties: { d: deep((BRANCHES[model.branchOf[m.id]] || BRANCHES.c).c) } })) : [];
    map.getSource('moves').setData({ type: 'FeatureCollection', features: mv });
    // berceaux
    const cr = mode === 'berceaux' ? cradles.filter((c) => c.key.startsWith('b:') && branches.has(c.key.slice(2))).map((c) => ({
      type: 'Feature', geometry: { type: 'Point', coordinates: [c.ll[1], c.ll[0]] },
      properties: { c: c.c, d: deep(c.c), r: 16 + Math.sqrt(c.top[0][1]) * 3.2, label: `${c.nom.replace('Branche ', '')} : ${c.place}`, name: c.place } })) : [];
    map.getSource('cradles').setData({ type: 'FeatureCollection', features: cr });
  }, [ready, evs, year, branches, mode, focusPerson, cradles, geo, model.branchOf]);

  // origines potentielles sur la carte
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const empty = { type: 'FeatureCollection', features: [] };
    if (!origins) { map.getSource('orig').setData(empty); map.getSource('orig-arrows').setData(empty); return; }
    const pts = origins.rows.filter((r) => REGIONS[r.k].centre).map((r) => {
      const R = REGIONS[r.k];
      return { type: 'Feature', geometry: { type: 'Point', coordinates: [R.centre[1], R.centre[0]] },
        properties: { k: r.k, c: R.c, d: deep(R.c), r: 8 + Math.sqrt(r.v) * 40, sw: region === r.k ? 3 : 1.2, label: `${R.nom}\n${pct(r.v)}` } };
    });
    const line = (a, b, label, c, w) => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: [[a[1], a[0]], [b[1], b[0]]] }, properties: { label, d: deep(c), w } });
    const arrows = SOCLE.map((s) => line(s.de, s.vers, s.label, '#8D99AB', 1.4));
    origins.rows.filter((r) => r.v >= 0.01 && REGIONS[r.k].centre).forEach((r) => {
      const R = REGIONS[r.k];
      R.fleches.forEach((f) => arrows.push(line(f.de, R.centre, f.label, R.c, region === r.k ? 3.5 : 2)));
    });
    map.getSource('orig').setData({ type: 'FeatureCollection', features: pts });
    map.getSource('orig-arrows').setData({ type: 'FeatureCollection', features: arrows });
  }, [ready, origins, region]);
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    if (mode === 'origines') setYear(Y1);
    // un parcours ou un voyage demandé garde son propre cadrage
    else if (focusPerson || activeVoyage) return;
    map.fitBounds(cadre(), { padding: padOf(panel.current), duration: 1000 });
  }, [ready, mode]); // eslint-disable-line
  useEffect(() => {
    const map = mapRef.current;
    const c = region && REGIONS[region].centre;
    if (map && c) map.flyTo({ center: [c[1], c[0]], zoom: region === 'levant' ? 5 : 6.3, speed: 1.4 });
  }, [region]);

  // parcours d'une personne
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const empty = { type: 'FeatureCollection', features: [] };
    if (!focusPerson) { map.getSource('life').setData(empty); return; }
    const pts = evs.filter((e) => e.ids.includes(focusPerson)).sort((a, b) => a.y - b.y);
    if (!pts.length) { map.getSource('life').setData(empty); return; }
    map.getSource('life').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: pts.map((e) => [e.lon, e.lat]) } });
    setYear(Y1);
    fitTo(map, pts.map((e) => [e.lon, e.lat]), 0, panel.current);
  }, [ready, focusPerson, evs]);

  // voyages remarquables : tracé progressif
  useEffect(() => {
    const map = mapRef.current;
    if (!ready || !map) return;
    const empty = { type: 'FeatureCollection', features: [] };
    if (!activeVoyage) { map.getSource('route').setData(empty); map.getSource('stops').setData(empty); return; }
    const v = voyages.find((x) => x.id === activeVoyage);
    if (!v) return;
    const coords = v.etapes.map((e) => [e.ll[1], e.ll[0]]);
    const stops = v.etapes.filter((e) => !e.cache);
    fitTo(map, coords, 900, panel.current);
    setYear(Y1);
    let raf, t0 = performance.now() + 900;
    const total = 3200;
    const tick = (now) => {
      const k = Math.max(0, Math.min(1, (now - t0) / total));
      const n = coords.length - 1;
      const pos = k * n, i = Math.floor(pos), f = pos - i;
      const line = coords.slice(0, i + 1);
      if (i < n) line.push([coords[i][0] + (coords[i + 1][0] - coords[i][0]) * f, coords[i][1] + (coords[i + 1][1] - coords[i][1]) * f]);
      map.getSource('route').setData({ type: 'Feature', geometry: { type: 'LineString', coordinates: line.length > 1 ? line : [coords[0], coords[0]] } });
      const reached = stops.filter((s) => v.etapes.indexOf(s) <= pos + 0.001);
      map.getSource('stops').setData({ type: 'FeatureCollection', features: reached.map((s) => ({
        type: 'Feature', geometry: { type: 'Point', coordinates: [s.ll[1], s.ll[0]] }, properties: { label: `${s.n} (${s.y})`, text: s.t } })) });
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [ready, activeVoyage, voyages]);

  // lecture chronologique
  useEffect(() => {
    if (!playing) return;
    let raf, last = performance.now();
    const step = (now) => {
      const dt = now - last;
      last = now;
      setYear((y) => {
        const ny = y + dt * 0.03;
        if (ny >= Y1) { setPlaying(false); return Y1; }
        return ny;
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const yr = Math.round(year);
  const ctx = contextAt(model.raw.frise, yr);
  const toggleBranch = (k) => setBranches((s) => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n.size ? n : new Set(BRANCH_ORDER); });
  const atPlace = popup && popup.name && !popup.text ? evs.filter((e) => e.pl === popup.name && e.y <= year && (!focusPerson || e.ids.includes(focusPerson))).sort((a, b) => a.y - b.y) : [];

  return (
    <div className="map-view">
      <div ref={el} className="map" />
      <div ref={panel} className={'map-panel' + (plus ? '' : ' court')}>
        <div className="seg" role="tablist" aria-label="Affichage de la carte">
          {[['lieux', 'Lieux'], ['berceaux', 'Berceaux'], ['migrations', 'Trajets'], ['origines', 'Origines']].map(([k, t]) => (
            <button key={k} role="tab" aria-selected={mode === k} className={mode === k ? 'on' : ''} onClick={() => { setMode(k); setRegion(null); setPlus(false); }}>{t}</button>
          ))}
        </div>
        <p className="hint">
          {mode === 'lieux' && 'Chaque point est un lieu de naissance, de mariage ou de décès : plus il est gros, plus il y en a eu. Touchez-le pour voir qui.'}
          {mode === 'berceaux' && 'Le berceau d\'une branche est le lieu où elle compte le plus de naissances. Touchez une ligne pour y aller.'}
          {mode === 'migrations' && 'Comment la famille s\'est déplacée : chaque trait va du lieu de naissance d\'un parent à celui de son enfant, ou d\'une étape à l\'autre d\'une vie.'}
          {mode === 'origines' && <><span className="badge-est">Estimation</span> De quelles régions viennent les ancêtres, d'après leurs lieux de naissance. En pointillé : les peuples arrivés là avant les archives, connus par l'histoire.</>}
        </p>
        <button className="map-plus-btn" onClick={() => setPlus(!plus)} aria-expanded={plus}>
          {plus ? 'Replier' : { lieux: 'Choisir une branche ou un voyage', migrations: 'Choisir une branche ou un voyage', berceaux: 'Voir la liste des berceaux', origines: 'Voir les régions, en %' }[mode]}
        </button>
        <div className="map-plus">
        {mode === 'origines' && origins && (
          <div className="origines">
            {cibles.length > 1 && (
              <div className="seg small">
                {cibles.map(([k, t]) => <button key={k} className={cible === k ? 'on' : ''} onClick={() => setCible(k)}>{t}</button>)}
              </div>
            )}
            <ul className="orig-list">
              {origins.rows.map((r) => (
                <li key={r.k}>
                  <button className={region === r.k ? 'on' : ''} disabled={!REGIONS[r.k].couches.length} onClick={() => setRegion(region === r.k ? null : r.k)}>
                    <span className="orig-name"><i style={{ background: REGIONS[r.k].c }} />{REGIONS[r.k].nom}<b>{pct(r.v)}</b></span>
                    <span className="orig-bar"><span style={{ width: `${r.v * 100}%`, background: REGIONS[r.k].c }} /></span>
                  </button>
                  {region === r.k && (
                    <ol className="couches">
                      {REGIONS[r.k].couches.map(([p, t]) => <li key={p}><strong>{p}</strong> {t}</li>)}
                    </ol>
                  )}
                </li>
              ))}
            </ul>
            <p className="hint">
              Chaque parent compte pour moitié. Quand un ancêtre n'a pas de lieu connu, on suppose qu'il venait de la même région que son enfant (on se mariait surtout entre voisins) : c'est le cas pour {pct(origins.suppose)} du total. Touchez une région pour lire son histoire.
            </p>
            <details className="socle">
              <summary>Le socle commun, il y a 8 000 à 4 500 ans</summary>
              {SOCLE.map((s) => <p key={s.label}><strong>{s.label[0].toUpperCase() + s.label.slice(1)} :</strong> {s.t}</p>)}
            </details>
          </div>
        )}
        {mode !== 'origines' && <p className="hint">Une couleur par grand-parent de Carole ou d'Olivier. Touchez un nom pour enlever ou remettre sa branche.</p>}
        {mode !== 'origines' && <div className="branch-chips">
          {BRANCH_ORDER.map((k) => (
            <button key={k} className={'bchip' + (branches.has(k) ? ' on' : '')} style={{ '--b': BRANCHES[k].c }} title={BRANCHES[k].qui} onClick={() => toggleBranch(k)} aria-pressed={branches.has(k)}>
              {BRANCHES[k].nom}
            </button>
          ))}
        </div>}
        {mode === 'berceaux' && [['b:', 'Tous les ancêtres d\'un grand-parent'], ['f:', 'Seulement ceux qui portent le nom']].map(([debut, titre]) => (
          <Fragment key={debut}>
          <h3 className="cradles-titre">{titre}</h3>
          <ul className="cradles">
            {cradles.filter((c) => c.key.startsWith(debut) && (debut === 'f:' || branches.has(c.key.slice(2)))).map((c) => (
              <li key={c.key}>
                <button onClick={() => setPlus(false) || mapRef.current && mapRef.current.flyTo({ center: [c.ll[1], c.ll[0]], zoom: 9, speed: 1.4 })}>
                  <i style={{ background: c.c }} />
                  <span><strong>{c.nom.replace(/^(Branche|Famille) /, '')} : {c.place}</strong> ({c.top[0][1]} naissances)
                    <small>{c.top.length > 1 ? `Puis ${c.top.slice(1).map(([p, n]) => `${p} (${n})`).join(', ')}. ` : ''}Plus ancienne naissance connue : {c.oldest.pl}, {c.oldest.y}.</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          </Fragment>
        ))}
        {focusPerson && model.P[focusPerson] && (
          <div className="focus">
            <span>Parcours de <strong>{model.P[focusPerson].n}</strong></span>
            <button onClick={() => setFocusPerson(null)}>Tout afficher</button>
          </div>
        )}
        <div className="voyages">
          <h3>Voyages remarquables : touchez-en un pour le suivre</h3>
          {voyages.map((v) => (
            <button key={v.id} className={activeVoyage === v.id ? 'on' : ''} onClick={() => { setPlus(false); setFocusPerson(null); setActiveVoyage(activeVoyage === v.id ? null : v.id); }}>
              {v.titre} <small>{v.annee}</small>
            </button>
          ))}
          {activeVoyage && voyages.find((v) => v.id === activeVoyage)?.note && <p className="hint">{voyages.find((v) => v.id === activeVoyage).note}</p>}
        </div>
        </div>
      </div>
      <div className={'timebar' + (mode === 'origines' ? ' hidden' : '')}>
        <button className="play" onClick={() => { if (year >= Y1 - 1) setYear(Y0); setPlaying(!playing); }} aria-label={playing ? 'Pause' : 'Lire la chronologie'}>
          {playing ? '❚❚' : '▶'}
        </button>
        <div className="time-main">
          <div className="time-top">
            <strong>{yr >= Y1 ? 'De 1300 à aujourd\'hui' : `De 1300 à ${yr}`}</strong>
            <span>{yr < Y1 ? capital(epoque(ctx)) : 'Lancez la lecture pour voir la famille s\'étendre au fil des siècles'}</span>
          </div>
          <input type="range" min={Y0} max={Y1} step={1} value={yr} onChange={(e) => { setPlaying(false); setYear(+e.target.value); }} aria-label="Année" />
        </div>
      </div>
      {popup && (
        <div className="map-pop" style={{ left: Math.min(popup.x + 12, (el.current?.clientWidth || 800) - 320), top: Math.max(8, popup.y - 10) }}>
          <button className="close" onClick={() => setPopup(null)} aria-label="Fermer">×</button>
          <strong>{popup.name}</strong>
          {popup.text && <p>{popup.text}</p>}
          {atPlace.length > 0 && (
            <ul>
              {atPlace.slice(0, 40).map((e, i) => (
                <li key={i}>
                  <span className="y">{e.y}</span> {e.t}{' '}
                  {e.ids.map((id) => model.P[id] && <button key={id} className="linkbtn" onClick={() => onOpen(id)}>{model.P[id].n}</button>)}
                  {e.txt && <small>{e.txt}</small>}
                </li>
              ))}
              {atPlace.length > 40 && <li><small>et {atPlace.length - 40} autres</small></li>}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function pct(v) {
  const p = v * 100;
  return (p >= 10 || p === 0 ? Math.round(p) : p.toFixed(1).replace('.', ',')) + ' %';
}

function fitTo(map, coords, delay = 0, panel = null) {
  if (!coords.length) return;
  let w = 180, s = 90, e = -180, n = -90;
  coords.forEach(([x, y]) => { w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); });
  const pad = window.innerWidth > 900 ? { top: 80, bottom: 120, left: 380, right: 80 } : { ...padOf(panel), left: 40, right: 40 };
  setTimeout(() => {
    if (map._removed) return; // la carte a été quittée entre-temps
    if (w === e && s === n) map.flyTo({ center: [w, s], zoom: 9 });
    else map.fitBounds([[w, s], [e, n]], { padding: pad, maxZoom: 9, duration: 1200 });
  }, delay);
}
