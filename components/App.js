'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { flushSync } from 'react-dom';
import Roue from './Roue';
import Branches from './Branches';
import Repere from './Repere';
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
import { shortName, prenom } from '@/lib/names';
import { retablir } from '@/lib/transport';
import { completerEvenements } from '@/lib/evenements';
import { suivre, cleDe, parentsDe, deQui } from '@/lib/roue';
import Rond from './Rond';
import { LigneRecit } from './InfoRecit';
import { portraitDe } from '@/lib/photos';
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
  ['portraits', 'Portraits'],
  ['lignees', 'Lignées'],
  ['ciel', 'Constellation'],
];
const COTES = [[null, 'Les deux'], ['carole', 'Carole'], ['olivier', 'Olivier']]; // la roue entière, ou un seul côté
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
    const { fiches, src, ...reste } = base;
    base = { ...reste, people: retablir({ fiches, src }) };
  } catch (e) {
    const [people, geo, notices] = await Promise.all(
      ['people', 'geo', 'notices'].map((n) => j(`/data/${n}.json`)));
    base = { people, geo, notices, source: 'fichiers' };
  }
  return { ...base, geo: completerEvenements(base.geo, base.people), wheels, voyages, frise, ciel, allies };
}

// titre d'un récit écrit comme dans une adresse (même règle dans widget-du-jour/faire.mjs)
const adresse = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function readHash() {
  if (typeof window === 'undefined') return {};
  return Object.fromEntries(new URLSearchParams(window.location.hash.slice(1)));
}

export default function App() {
  const [raw, setRaw] = useState(null);
  const [err, setErr] = useState(null);
  const [view, setView] = useState('roue');
  const [selected, setSelected] = useState(null);
  // D'où partent les branches (la roue, elle, montre toujours toute la famille) : root = la personne de départ (null = Carole et Olivier) ;
  // cle = le chemin jusqu'à elle (« cpm » : Carole, son père, la mère de celui-ci ; '' au départ ; null si elle n'est pas
  // un ancêtre direct). Voir lib/roue.js.
  const [lieu, setLieu] = useState({ root: null, cle: '' });
  const { root, cle } = lieu;
  const [selCle, setSelCle] = useState(null); // chemin complet de la case choisie, quand la personne en a plusieurs
  const [shape, setShape] = useState('cercle'); // cercle | arbre
  const [cote, setCote] = useState(null); // roue : null = Carole et Olivier, sinon « carole » ou « olivier » seulement
  const [menu, setMenu] = useState(false); // téléphone : le menu ouvert
  const [autres, setAutres] = useState(false); // … et les autres façons de voir l'arbre dépliées
  const [cherche, setCherche] = useState(false); // téléphone : la recherche ouverte dans la barre du haut
  const [mapMode, setMapMode] = useState('lieux'); // carte : lieux | migrations | origines
  const [direct, setDirect] = useState(true); // roue sans les frères et sœurs (au départ : parents directs seulement)
  const [stage, setStage] = useState(null); // taille de la zone de la roue
  const [photos, setPhotos] = useState(true); // ronds de profil sur la roue
  const [mini, setMini] = useState(true); // téléphone : carte courte au toucher ; false : fiche entière ; 'rien' : la roue seule
  const [colorMode, setColorMode] = useState('lignees');
  const [q, setQ] = useState('');
  const [qOpen, setQOpen] = useState(false);
  const [qi, setQi] = useState(0);
  const [mapReq, setMapReq] = useState({});
  const [noticeReq, setNoticeReq] = useState(null); // récit demandé : { i, t } (t change à chaque demande, même pour le même récit)
  const [font, setFont] = useState('sans-serif');
  const [showKey, setShowKey] = useState(false); // familles alliées masquées par défaut
  const [tools, setTools] = useState(false); // réglages repliés au départ
  const [impression, setImpression] = useState(null); // page à imprimer : { root } (null = Carole et Olivier)
  const [ici, setIci] = useState(null); // ce que la roue montre au milieu de l'écran, quand on a zoomé
  const wheelRef = useRef(null);
  const repereRef = useRef(null);
  const pendingFocus = useRef(null); // personne à montrer dès que la vue est prête
  const pendingCadre = useRef(null); // … et à cadrer avec tous ses ancêtres
  const lastRoot = useRef(null);
  const recitVoulu = useRef(null); // récit demandé par l'adresse
  const [venu, setVenu] = useState(null); // récit ouvert depuis une personne : { id, key, ou } pour y revenir
  const venuRef = useRef(null);
  venuRef.current = venu;
  const etape = useRef(false); // la prochaine adresse est une nouvelle étape : « retour » du navigateur revient en arrière
  const sousRef = useRef(null);
  const champ = useRef(null); // le champ de recherche

  useEffect(() => {
    loadData().then(setRaw).catch((e) => setErr(String(e)));
    setFont(getComputedStyle(document.body).fontFamily);
    // frères et sœurs et photos : le dernier choix ; au départ, parents directs seulement, avec les photos
    try {
      setDirect(localStorage.getItem('roue-fratries') !== 'oui');
      setPhotos(localStorage.getItem('roue-photos') !== 'non');
    } catch (e) { /* stockage refusé : réglages de départ */ }
    const h = readHash();
    if (h.v && CONNUES.includes(h.v)) setView(h.v);
    if (h.p) { setSelected(h.p); pendingFocus.current = h.p; }
    recitVoulu.current = h.n || null;
    // une personne de départ : pour les branches ; sur la roue, on la montre avec ses ancêtres
    if (h.r && h.f === 'arbre') { setLieu({ root: h.r, cle: undefined }); lastRoot.current = h.r; } // le chemin est cherché une fois l'arbre chargé
    else if (h.r) { setSelected(h.r); pendingCadre.current = h.r; }
    if (h.c === 'carole' || h.c === 'olivier') setCote(h.c);
    if (h.f === 'arbre') { setShape('arbre'); if (GP_OF[h.b]) { setLieu({ root: GP_OF[h.b], cle: undefined }); lastRoot.current = GP_OF[h.b]; } }
  }, []);
  const model = useMemo(() => (raw ? buildModel(raw) : null), [raw]);
  // une adresse avec un récit (#v=recits&n=le-debut-du-titre) : le widget du téléphone s'en sert
  useEffect(() => {
    const n = model && recitVoulu.current;
    if (!n) return;
    recitVoulu.current = null;
    const i = (model.raw.notices || []).findIndex((x) => adresse(x.t).startsWith(n));
    if (i >= 0) setNoticeReq({ i, t: 0 });
  }, [model]);
  // une adresse avec une personne : son chemin, ou le départ si elle est inconnue ou sans parents connus
  useEffect(() => {
    if (!model || cle !== undefined) return;
    setLieu(model.P[root] && parentsDe(model.P, root).some(Boolean) ? { root, cle: cleDe(model.P, root) } : { root: null, cle: '' });
  }, [model, root, cle]);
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
    if (view === 'roue' && shape === 'arbre') h.set('f', 'arbre');
    if (view === 'roue' && shape === 'cercle' && cote) h.set('c', cote);
    const deBranches = view === 'roue' && shape === 'arbre' ? root : null;
    if (deBranches) h.set('r', deBranches);
    if (selected) h.set('p', selected);
    const s = h.toString();
    const url = s ? '#' + s : window.location.pathname;
    // avancer dans les branches ajoute une étape : le bouton « retour » du navigateur revient en arrière
    if (deBranches !== lastRoot.current || etape.current) window.history.pushState({ cle }, '', url);
    else window.history.replaceState({ cle }, '', url);
    lastRoot.current = deBranches;
    etape.current = false;
  }, [view, selected, shape, root, cle, cote]);
  useEffect(() => {
    const back = (e) => {
      const h = readHash();
      lastRoot.current = h.r || null;
      setLieu({ root: h.r || null, cle: h.r ? (e.state ? e.state.cle : undefined) : '' });
      // retour d'un récit : on retrouve la personne d'où l'on venait
      const v = venuRef.current && h.v !== 'recits' ? venuRef.current : null;
      setVenu(null);
      setSelected(v ? v.id : h.p || null);
      setSelCle(v ? v.cle : null);
      if (v) { setMini(true); pendingFocus.current = v.id; }
      setView(h.v && CONNUES.includes(h.v) ? h.v : 'roue');
      // sans cela, l'adresse revenait aux branches mais l'écran restait sur la roue
      if (!h.v) { setShape(h.f === 'arbre' ? 'arbre' : 'cercle'); if (h.f !== 'arbre') setCote(h.c === 'carole' || h.c === 'olivier' ? h.c : null); }
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);

  // roue affichée
  const phone = !!stage && stage.w < 760;
  const strip = !!stage && (phone || (stage.w < 1100 && stage.w < stage.h * 1.5)); // pas assez large pour le fil à gauche : il passe en haut
  const bars = phone ? { top: 58, bottom: 62 } : strip ? { top: 166, bottom: 0 } : { top: 0, bottom: 0 };
  // rayon libre pour la roue, en pixels (arrondi : une petite variation ne recalcule pas tout)
  const avail = stage ? Math.max(150, Math.floor((Math.min(stage.w, stage.h - bars.top - bars.bottom) / 2 - 3) / 3) * 3) : 340;
  const rond = photos ? (phone ? 26 : 30) : 0; // diamètre minimal des ronds de profil
  const opts = useMemo(() => ({ fratries: !direct, avail, rond }), [direct, avail, rond]);
  const geo = useMemo(() => (model ? model.roueDe({ ...opts, root: cote }) : null), [model, opts, cote]);
  const pre = cote ? cote[0] : ''; // début du chemin complet d'une case : « c » ou « o » quand un seul côté est affiché
  // d'où l'on vient : une génération plus bas
  const dessous = useMemo(() => {
    if (!model || !root) return null;
    if (cle) {
      const k = cle.slice(0, -1), ids = suivre(model.P, k);
      return { id: k ? ids[ids.length - 1] : null, cle: k, key: k ? cle.slice(-1) : cle };
    }
    // quelqu'un de la famille, hors de la lignée directe : l'ancêtre le plus proche sur son fil
    const p = (pathToRoot(model, root) || []).slice(1).find((x) => cleDe(model.P, x));
    return p && p !== 'carole' && p !== 'olivier' ? { id: p, cle: cleDe(model.P, p), key: '?' } : { id: null, cle: '', key: '?' };
  }, [model, root, cle]);

  // Peut-on montrer cette personne ? Sur la roue : oui si elle y est, au besoin en changeant de côté
  // ou en affichant les frères et sœurs. Dans les
  // branches : on part de deux générations plus bas, pour la voir avec ses enfants et ses parents.
  const locate = useCallback((id) => {
    if (!model || !model.P[id]) return false;
    if (shape === 'cercle') {
      for (const f of direct ? [false, true] : [true]) for (const c of cote ? [cote, cote === 'carole' ? 'olivier' : 'carole'] : [null]) {
        if (!model.roueDe({ ...opts, fratries: f, root: c }).cases.some((x) => x.id === id)) continue;
        if (c !== cote) setCote(c);
        if (f === direct) setDirect(!f);
        return true;
      }
      return false;
    }
    const k = cleDe(model.P, id);
    if (!k || (k.startsWith(cle) && k.length - cle.length <= 2)) return !!k;
    const c = k.length > 3 ? k.slice(0, -2) : '', ids = suivre(model.P, c);
    setLieu(c ? { root: ids[ids.length - 1], cle: c } : { root: null, cle: '' });
    return true;
  }, [model, opts, direct, shape, cle, cote]);

  // Branches : partir d'une autre personne. id nul : Carole et Olivier. c : son chemin exact, s'il est connu
  const allerChez = useCallback((id, c) => {
    if (!model) return;
    const P = model.P;
    if (id && !(P[id] && parentsDe(P, id).some(Boolean))) return;
    setSelected(null);
    setSelCle(null);
    setLieu(id ? { root: id, cle: c === undefined ? cleDe(P, id) : c } : { root: null, cle: '' });
  }, [model]);
  // « Voir ses ancêtres » : dans les branches, on part d'elle ; sinon la roue la cadre avec tous ses ancêtres
  const openWheel = useCallback((id, c) => {
    if (!model || !model.P[id] || !parentsDe(model.P, id).some(Boolean)) return;
    if (view === 'roue' && shape === 'arbre') { allerChez(id, c); return; }
    setView('roue');
    setShape('cercle');
    setSelected(id);
    setMini('rien'); // téléphone : toute la place pour ses ancêtres
    pendingFocus.current = null;
    pendingCadre.current = id;
  }, [model, view, shape, allerChez]);

  // centrer une personne dans la roue après changement de vue
  useEffect(() => {
    if (!model || view !== 'roue' || !(pendingFocus.current || pendingCadre.current)) return;
    const cadre = pendingCadre.current, id = cadre || pendingFocus.current, fini = () => { pendingFocus.current = null; pendingCadre.current = null; };
    const t = setTimeout(() => {
      if (!wheelRef.current) return;
      if (shape === 'cercle' && !wheelRef.current.has(id)) { if (!locate(id)) fini(); return; }
      const k = selCle && selCle.startsWith(pre) ? selCle.slice(pre.length) : null;
      if (cadre && wheelRef.current.cadrer) wheelRef.current.cadrer(id, k); else wheelRef.current.focus(id, k);
      fini();
    }, 120);
    return () => clearTimeout(t);
  });

  const inWheel = useCallback((id) => {
    if (!model) return false;
    return !!cleDe(model.P, id) || (model.P[id].sib || []).some((x) => cleDe(model.P, x.id));
  }, [model]);

  const openPerson = useCallback((id, { focus = true } = {}) => {
    if (!model || !model.P[id]) return;
    setMini((m) => (m === 'rien' ? true : m));
    setSelected(id);
    setSelCle(null);
    if (!focus) return;
    if (view !== 'roue') return;
    if (locate(id) && shape === 'cercle') pendingFocus.current = id;
  }, [model, view, shape, locate]);
  // téléphone : la façon de regarder choisie reste visible dans la barre, qui défile
  useEffect(() => {
    const b = sousRef.current, on = b && b.querySelector('.on');
    if (on && b.scrollWidth > b.clientWidth) b.scrollTo({ left: on.offsetLeft - (b.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }, [view, shape, model]);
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
  const center = root && P[root] ? root : null; // personne d'où partent les branches
  const cartesBr = view === 'roue' && shape === 'arbre'; // Branches
  const roue = view === 'roue' && shape === 'cercle';
  // téléphone : au toucher sur la roue, une carte courte en bas ; la fiche entière sur demande
  const carte = phone && roue && mini === true && selected && P[selected] ? P[selected] : null;
  const fiche = selected && P[selected] && !carte && !(phone && roue && mini === 'rien');
  const peutOuvrir = selected && P[selected] && !(cartesBr && center === selected) && (P[selected].par || []).some((x) => P[x.id]);
  const bas = !!stage && !phone && stage.h < 420; // téléphone couché : la roue à droite des commandes
  // fiche ouverte sur un écran étroit : elle montre le fil elle-même, le panneau de gauche lui laisse la place
  const serre = !!fiche && !!stage && !phone && !strip && stage.w - 646 < 2 * avail;
  const inset = { ...bars, left: strip || serre ? 0 : bas ? Math.max(236, Math.min(530, stage.w - 2 * avail - 10)) : 236, right: fiche && !phone ? 410 : 0, ...(carte ? { bottom: model.noticesBy[selected] ? 238 : 172 } : {}) };
  // chemin complet de la personne choisie (sa case exacte si on la connaît), ou de celle d'où partent les branches
  const filCle = selected ? (selCle && suivre(P, selCle).pop() === selected ? selCle : cleDe(P, selected)) : cartesBr ? cle || null : null;
  // toucher un nom du fil : le montrer sur la roue, ou partir de lui dans les branches (le chemin suivi est gardé)
  const surFil = (id) => {
    const i = filCle ? suivre(P, filCle).indexOf(id) : -1, c = i >= 0 ? filCle.slice(0, i + 1) : undefined;
    if (cartesBr) { if (id !== center && parentsDe(P, id).some(Boolean)) allerChez(id, c); else openPerson(id); return; }
    openPerson(id);
    if (c) setSelCle(c);
  };
  // case touchée sur la roue
  const toucher = (id, key) => {
    setMini(true);
    setSelected(id);
    setSelCle(id && key && !key.includes('/') ? pre + key : null);
  };
  // cases d'une même personne, quand elle est l'ancêtre de plusieurs branches
  const places = roue && selected ? geo.cases.filter((c) => c.id === selected && c.kind !== 1).map((c) => pre + c.key) : [];
  // ouvrir un récit depuis une personne ; le bouton « retour » ramène à elle
  const lireRecit = (i, id, k = null) => {
    if (view !== 'recits') {
      etape.current = true;
      setVenu({ id, cle: k, ou: { cercle: 'à la roue', arbre: 'aux branches', portraits: 'aux portraits', lignees: 'aux lignées', ciel: 'à la constellation', carte: 'à la carte', metiers: 'aux métiers' }[view === 'roue' ? shape : view] });
    }
    setNoticeReq({ i, t: Date.now() });
    setView('recits');
    setSelected(null);
    setSelCle(null);
  };
  const retour = () => { if (dessous) allerChez(dessous.id, dessous.cle); };
  // la roue a bougé : le cadre de la petite carte suit, et le texte « Vous êtes ici » quand on change d'endroit
  const surVue = (v) => {
    if (repereRef.current) repereRef.current.vue(v);
    const k = v.it ? pre + v.it.key : null;
    setIci((o) => ((o ? o.key : null) === k && (!o || o.lu === v.lu) ? o : v.it ? { key: k, id: v.it.id, g: v.it.g, lu: v.lu } : null));
  };
  const lieuDit = (() => {
    if (!ici || !roue || !ici.key.startsWith(pre)) return null;
    const ids = suivre(P, ici.key), b = ids[Math.min(2, ids.length - 1)], p = P[ici.id], an = ((p.b || p.d || '').match(/\d{4}/) || [])[0];
    return { b, lien: relation(model, b).text.toLowerCase().replace('carole', 'Carole').replace("d'olivier", "d'Olivier"), gens: ici.lu ? ici.g : 0, de: ici.key[0] === 'c' ? 'Carole' : 'Olivier', an: an ? Math.round(+an / 10) * 10 : null };
  })();
  // façon de regarder l'arbre : roue, branches, dessin, portraits, lignées, constellation
  const sous = view !== 'roue' ? view : shape;
  const allerA = (k) => {
    setTools(false);
    if (DANS_ARBRE.includes(k)) { setView(k); if (phone) setSelected(null); return; }
    setView('roue');
    setShape(k === 'cercle' ? 'cercle' : 'arbre');
    if (selected) pendingFocus.current = selected;
  };

  // Choisir un côté de la famille. Dans les branches : partir de Carole ou d'Olivier.
  const coteOn = cartesBr ? (cle ? (cle[0] === 'c' ? 'carole' : 'olivier') : null) : cote;
  const choisirCote = (c) => {
    if (cartesBr) { allerChez(c, c ? c[0] : undefined); return; }
    if (c === cote) return;
    const k = c && selected ? cleDe(P, selected) : null;
    if (c && selected && !(k && k[0] === c[0])) { setSelected(null); setSelCle(null); } // la personne choisie est de l'autre côté
    else if (selCle && c && selCle[0] !== c[0]) setSelCle(null);
    setCote(c);
    setIci(null);
    requestAnimationFrame(() => wheelRef.current && wheelRef.current.home());
  };
  const Cotes = (
    <div className="cotes" role="group" aria-label="Côté de la famille">
      {COTES.map(([k, t]) => <button key={t} className={coteOn === k ? 'on' : ''} aria-pressed={coteOn === k} onClick={() => choisirCote(k)}>{t}</button>)}
    </div>
  );
  const FratriesBtn = (
    <button className="fratries" role="switch" aria-checked={!direct} onClick={() => fratries(direct)}>
      <i />Frères et sœurs
    </button>
  );
  // téléphone : tout est dans un seul menu ; la barre du haut dit où l'on est
  const nomVue = [...SOUS, ...VIEWS].find(([k]) => k === (DANS_ARBRE.includes(view) ? sous : view))[1];
  const ouvrir = (v, k) => {
    setMenu(false);
    if (v === 'arbre') allerA(k);
    else { setView(v); setSelected(null); }
  };
  const ouvrirMenu = () => { setAutres(DANS_ARBRE.includes(view) && !roue); setMenu(true); }; // déplié si l'on est déjà dans une autre vue de l'arbre
  const Menu = menu && (
    <div className="menu" role="dialog" aria-label="Menu" onClick={() => setMenu(false)}>
      <nav onClick={(e) => e.stopPropagation()}>
        <h2>Carole &amp; Olivier</h2>
        <button className={roue ? 'on' : ''} onClick={() => ouvrir('arbre', 'cercle')}>Arbre</button>
        <button className={view === 'carte' ? 'on' : ''} onClick={() => ouvrir('carte')}>Carte</button>
        <button className={view === 'recits' ? 'on' : ''} onClick={() => ouvrir('recits')}>Récits</button>
        <button className={view === 'metiers' ? 'on' : ''} onClick={() => ouvrir('metiers')}>Métiers</button>
        <hr />
        <button className="discret" aria-expanded={autres} onClick={() => setAutres(!autres)}>Voir l'arbre autrement<i /></button>
        {autres && <div>{SOUS.slice(1).map(([k, t]) => <button key={k} className={DANS_ARBRE.includes(view) && sous === k ? 'on' : ''} onClick={() => ouvrir('arbre', k)}>{t}</button>)}</div>}
        <a className="discret" href="/photos">Envoyer des photos</a>
      </nav>
    </div>
  );

  return (
    <div className={'app view-' + view + (fiche ? ' has-fiche' : '') + (carte ? ' has-carte' : '')}>
      <header className="top">
        <div className="brand">
          <h1>Carole &amp; Olivier</h1>
          <a className="send-photos" href="/photos">Envoyer des photos</a>
        </div>
        <div className="barre-tel">
          <button className="burger" onClick={ouvrirMenu} aria-label="Ouvrir le menu" aria-expanded={menu}><i /><i /><i /></button>
          <strong onClick={ouvrirMenu}>{nomVue}</strong>
          <button className="loupe" onClick={() => { flushSync(() => setCherche(true)); champ.current.focus(); }} aria-label="Chercher une personne"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 21 21" /></svg></button>
        </div>
        <div className={'search' + (cherche ? ' ouverte' : '')} role="combobox" aria-expanded={qOpen && results.length > 0} aria-haspopup="listbox">
          <input
            ref={champ} type="search" value={q} placeholder={phone ? 'Nom, lieu ou métier' : `Chercher parmi ${Object.keys(P).length.toLocaleString('fr-FR')} personnes`}
            aria-label="Chercher une personne"
            onChange={(e) => { setQ(e.target.value); setQOpen(true); setQi(0); }}
            onFocus={() => setQOpen(true)}
            onBlur={() => setTimeout(() => { setQOpen(false); setCherche(false); }, 150)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setQi(Math.min(qi + 1, results.length - 1)); }
              if (e.key === 'ArrowUp') { e.preventDefault(); setQi(Math.max(qi - 1, 0)); }
              if (e.key === 'Enter' && results[qi]) choose(results[qi]);
              if (e.key === 'Escape') { setQOpen(false); e.currentTarget.blur(); }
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
                      <i style={{ background: br ? br.c : '#C5CABD' }} />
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

      {Menu}

      <main className={'stage' + (DANS_ARBRE.includes(view) ? ' a-sous' : '')} ref={stageRef}>
        {DANS_ARBRE.includes(view) && (
          <nav className="sous" ref={sousRef} aria-label="Façons de regarder l'arbre">
            {SOUS.map(([k, t]) => <button key={k} className={sous === k ? 'on' : ''} aria-current={sous === k ? 'page' : undefined} onClick={() => allerA(k)}>{t}</button>)}
          </nav>
        )}
        {view === 'roue' && (
          <>
            {cartesBr && stage && cle !== undefined && (
              <Branches model={model} root={center} cle={cle} stage={stage} phone={phone} dessous={dessous} onRetour={retour} fiche={fiche && !phone ? 410 : 0}
                place={{ top: phone ? 78 : 124, bottom: phone ? 72 : 24, left: phone ? 6 : 20, right: phone ? 6 : 20 }}
                selected={selected} onSelect={(id) => { setMini(true); setSelected(id); }} onRoot={(id, c) => allerChez(id, c)} onRecit={lireRecit} />
            )}
            {shape === 'cercle' && (
              <Roue ref={wheelRef} onRecit={(id, key) => lireRecit(model.noticesBy[id][0], id, key && !key.includes('/') ? pre + key : null)} model={model} geo={geo} cle={pre} colorMode={colorMode} photos={photos} selected={selected ? { id: selected, key: selCle && selCle.startsWith(pre) ? selCle.slice(pre.length) : null } : null}
                onSelect={toucher} onVue={surVue} fontFamily={font} inset={inset} />
            )}
            {((shape === 'cercle' && strip) || cartesBr) && (
              selected || (cartesBr && center)
                ? <Fil model={model} id={selected || center} cle={filCle} center={cartesBr ? center : null} ligne onOpen={surFil} onHome={cartesBr ? () => allerChez(null) : () => { setSelected(null); wheelRef.current && wheelRef.current.home(); }} />
                : lieuDit
                  ? <p className="fil fil-ligne fil-aide"><span><strong>Du côté {deQui(shortName(P, lieuDit.b))}</strong><br />{lieuDit.gens > 3 ? `${lieuDit.gens} générations avant ${lieuDit.de}` : lieuDit.lien}{lieuDit.gens > 3 && lieuDit.an ? `, vers ${lieuDit.an}` : ''}</span></p>
                  : <p className="fil fil-ligne fil-aide"><span>{cartesBr ? (phone ? <>Au-dessus de chaque personne : ses parents.<br />« Suite » mène à leurs ancêtres.</> : <>À droite de chaque personne : son père et sa mère.<br />Au bout d'une ligne, le bouton « ancêtres » mène plus loin.</>) : <>Écartez deux doigts pour zoomer,<br />touchez un <i className="info-i">i</i> pour lire une histoire.</>}</span></p>
            )}
            {shape === 'cercle' && strip && !carte && (
              <Repere ref={repereRef} model={model} geo={geo} taille={phone ? 84 : 120} className={'repere-coin' + (lieuDit ? '' : ' repos')} onAller={(u, v) => wheelRef.current && wheelRef.current.aLEndroit(u, v)} />
            )}
            {shape === 'cercle' && !strip && !serre && (
              <aside className="fil-panneau">
                <h2>{selected ? 'Son lien' : lieuDit ? 'Vous êtes ici' : cote ? `Les ancêtres ${deQui(P[cote].n.split(' ')[0])}` : "L'arbre de Carole et Olivier"}</h2>
                {selected
                  ? <Fil model={model} id={selected} cle={filCle} onOpen={surFil} />
                  : lieuDit
                    ? <p><strong>Du côté {deQui(shortName(P, lieuDit.b))}</strong>, {lieuDit.lien}.{lieuDit.gens > 3 ? ` ${lieuDit.gens} générations avant ${lieuDit.de}${lieuDit.an ? `, vers ${lieuDit.an}` : ''}.` : ''}</p>
                    : (
                      <>
                        <p>{cote ? P[cote].n.split(' ')[0] + ' est au centre' : 'Carole et Olivier sont au centre'}. Au-dessus de chaque personne : son père et sa mère.</p>
                        <p><strong>Zoomez</strong> avec la molette, <strong>déplacez</strong> la roue avec la souris : les noms plus anciens grandissent.</p>
                        <p>Un <i className="info-i">i</i> doré : cette personne a une histoire à lire.</p>
                      </>
                    )}
                {stage && stage.h > 520 && (
                  <div className="repere-bloc">
                    <Repere ref={repereRef} model={model} geo={geo} taille={stage.h > 640 ? 150 : 112} onAller={(u, v) => wheelRef.current && wheelRef.current.aLEndroit(u, v)} />
                  </div>
                )}
                <p className="fil-cle"><span className="est-pere">père</span><span className="est-mere">mère</span></p>
                {!selected && !lieuDit && <CeJour model={model} onOpen={(id) => openPerson(id)} court />}
              </aside>
            )}
            <div className={'choix' + (cartesBr ? ' en-haut' : '')}>{Cotes}{shape === 'cercle' && !phone && FratriesBtn}</div>
            {!cartesBr && <div className={'wheel-tools' + (tools ? '' : ' closed')}>
              <button className="tools-toggle" onClick={() => setTools(!tools)} aria-expanded={tools} aria-label="Réglages">{tools ? 'Fermer les réglages' : phone ? <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2.2" /><circle cx="9" cy="17" r="2.2" /></svg> : 'Réglages'}</button>
              {tools && (<>
              {phone && FratriesBtn}
              {shape === 'cercle' && <div className="tool">
                <span>Couleurs</span>
                <div className="seg">
                  <button className={colorMode === 'lignees' ? 'on' : ''} onClick={() => setColorMode('lignees')} title="Une couleur par nom de famille">Par nom</button>
                  <button className={colorMode === 'branches' ? 'on' : ''} onClick={() => setColorMode('branches')} title="Une couleur par grand-parent de Carole ou d'Olivier">Par grand-parent</button>
                </div>
              </div>}
              {shape === 'cercle' && <label className="check">
                <input type="checkbox" checked={photos} onChange={(e) => { setPhotos(e.target.checked); try { localStorage.setItem('roue-photos', e.target.checked ? 'oui' : 'non'); } catch (x) { /* stockage refusé */ } }} />
                Photos sur la roue
              </label>}
              {shape === 'cercle' && phone && <button className="branch-all" onClick={() => { setTools(false); setImpression({ root: cote }); }}>Imprimer la roue</button>}
              {shape === 'cercle' && phone && <button className="branch-all" onClick={() => { setShowKey(!showKey); setTools(false); }}>{showKey ? 'Masquer les couleurs' : 'Que veulent dire les couleurs ?'}</button>}
              </>)}
            </div>}
            <div className="zoom">
              {phone && cartesBr && center && dessous && <button className="z-text z-retour" onClick={retour}>‹ {dessous.id ? prenom(P, dessous.id) : 'Carole et Olivier'}</button>}
              {shape === 'cercle' && <>
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1.7)} aria-label="Zoomer">+</button>
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1 / 1.7)} aria-label="Dézoomer">−</button>
                <button className="z-text" onClick={() => wheelRef.current && wheelRef.current.home()}>{phone ? 'Tout voir' : 'Voir toute la roue'}</button>
                {!phone && <button className="z-text" onClick={() => setImpression({ root: cote })}>Imprimer</button>}
              </>}
            </div>
            {!cartesBr && <div className={'legend' + (showKey ? '' : ' closed')}>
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
                    <span><i className="k-pere" />père</span><span><i className="k-mere" />mère</span>
                    <span><i className="info-i">i</i>a une histoire à lire</span>
                  </p>
                </>
              )}
            </div>}
          </>
        )}
        {view === 'carte' && (
          <MapView model={model} mode={mapMode} setMode={setMapMode} person={mapReq.person} voyage={mapReq.voyage} year={mapReq.year} demande={mapReq.t} onOpen={(id) => setSelected(id)} />
        )}
        {view === 'lignees' && <Lignees model={model} onOpen={(id) => setSelected(id)} onRecit={lireRecit} />}
        {view === 'portraits' && <Portraits model={model} onOpen={(id) => setSelected(id)} onRecit={lireRecit} />}
        {view === 'metiers' && <Metiers model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'recits' && (
          <Recits model={model} openIndex={noticeReq && noticeReq.i} demande={noticeReq && noticeReq.t} retour={venu && { ou: venu.ou, aller: () => window.history.back() }} onOpen={(id) => setSelected(id)}
            onMap={(pid, y) => { setMapReq({ person: pid || undefined, year: y, t: Date.now() }); setMapMode('lieux'); setView('carte'); }}
            onVoyage={(v) => { setMapReq({ voyage: v, t: Date.now() }); setMapMode('migrations'); setView('carte'); }} />
        )}
        {view === 'ciel' && <Constellation model={model} selected={selected} onOpen={(id) => setSelected(id)} fontFamily={font} />}
      </main>

      {carte && (
        <div className="carte" role="dialog" aria-label={carte.n}>
          <button className="close" onClick={() => setSelected(null)} aria-label="Fermer">×</button>
          {portraitDe(carte) ? <Rond p={carte} /> : <a className="sans-photo" href={'/photos?p=' + encodeURIComponent(selected)}>Ajouter sa photo</a>}
          <h2>{shortName(P, selected)}</h2>
          <p>{relation(model, selected).text}</p>
          {years(carte) && <p>{years(carte, true)}</p>}
          <LigneRecit model={model} id={selected} onRecit={(i, id) => lireRecit(i, id, filCle)} />
          <div>
            {peutOuvrir && <button className="plein" onClick={() => openWheel(selected, filCle || undefined)}>Voir ses ancêtres</button>}
            <button onClick={() => setMini(false)}>Voir sa fiche</button>
          </div>
        </div>
      )}
      {fiche && (
        <Fiche avecFil={!roue || strip || serre} model={model} id={selected} inWheel={inWheel(selected)}
          others={places.length}
          onOther={() => { const i = places.indexOf(filCle), k = places[(i + 1) % places.length]; setSelCle(k); pendingFocus.current = selected; }}
          onOpen={(id) => openPerson(id)}
          onWheel={peutOuvrir || ((P[selected].par || []).some((x) => P[x.id]) && !roue && !cartesBr) ? () => openWheel(selected, filCle || undefined) : null}
          onPrint={(P[selected].par || []).some((x) => P[x.id]) ? () => setImpression({ root: selected }) : null}
          onClose={() => { setSelected(null); setMini(true); }}
          onMap={(id) => { setMapReq({ person: id, t: Date.now() }); setMapMode('lieux'); setView('carte'); if (phone) setSelected(null); }}
          onNotice={(i) => lireRecit(i, selected, filCle)} />
      )}
      {impression && <Imprimer model={model} root={impression.root} cle={impression.root ? cleDe(P, impression.root) : ''} direct={direct} photos={photos} colorMode={colorMode} fontFamily={font} onClose={() => setImpression(null)} />}
    </div>
  );
}
