'use client';
import Icone from './Icone';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Roue from './Roue';
import Branches from './Branches';
import Repere from './Repere';
import Fiche from './Fiche';
import Lignees from './Lignees';
import Recits from './Recits';
import Constellation from './Constellation';
import Metiers from './Metiers';
import Fil from './Fil';
import { noter, rang, revenir, revenirA, quandRevenu, useCouche } from '@/lib/retour';
import Portraits from './Portraits';
import CeJour from './CeJour';
import Imprimer from './Imprimer';
import Recherche from './Recherche';
import Questions from './Questions';
import { buildModel, pathToRoot, relation } from '@/lib/model';
import { shortName, prenom } from '@/lib/names';
import { retablir } from '@/lib/transport';
import { completerEvenements } from '@/lib/evenements';
import { suivre, cleDe, parentsDe, deQui } from '@/lib/roue';
import Legende from './Legende';
import PetiteFiche from './PetiteFiche';
import Tirable from './Tirable';
import PagePersonnalites from './PagePersonnalites';
import Astuce from './Astuce';
import BordFiche from './BordFiche';

const MapView = dynamic(() => import('./MapView'), { ssr: false, loading: () => <div className="loading">Chargement de la carte…</div> });

// Trois onglets ; l'onglet Arbre réunit toutes les façons de regarder la famille, métiers compris (Roman, 25 décembre 2026).
const VIEWS = [
  ['roue', 'Arbre'],
  ['carte', 'Carte'],
  ['recits', 'Anecdotes'],
];
const SOUS = [
  ['cercle', 'Roue'],
  ['arbre', 'Branches'],
  ['portraits', 'Portraits'],
  ['metiers', 'Métiers'],
  ['lignees', 'Lignées'],
  ['ciel', 'Constellation'],
];
// téléphone : la façon choisie reste visible au milieu de la ligne, même ouverte par un lien
const voirChoisi = (n) => { const b = n && n.querySelector('.on'); if (b) n.scrollLeft = b.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; };
const COLONNE = 276; // largeur de la colonne à gauche de la roue, sur ordinateur
const FICHE = 410; // largeur de la fiche au départ, sur ordinateur
const COTES = [[null, 'Les deux'], ['carole', 'Carole'], ['olivier', 'Olivier']]; // la roue entière, ou un seul côté
const DANS_ARBRE = ['roue', 'portraits', 'metiers', 'lignees', 'ciel'];
const CONNUES = [...VIEWS.map(([k]) => k), ...DANS_ARBRE, 'questions', 'personnalites']; // vues possibles dans un lien (#v=…)
const GP_OF = { vanhille: 'andre', leman: 'leman_jeanne', lepoutre: 'germaine', certain: 'gabriel_c', rabourdin: 'rb_therese', pennehouat: 'pen_p', auffret: 'pen_m' };

async function loadData() {
  const j = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(u); return r.json(); });
  const arbre = j('/api/arbre'); // demandé en même temps que le reste
  arbre.catch(() => {}); // une panne est traitée plus bas
  // Données calculées depuis l'artefact (roues, voyages, frise, constellation, familles alliées) :
  // toujours lues dans les fichiers, régénérés à chaque intégration.
  const [wheels, voyages, frise, ciel, allies] = await Promise.all(
    ['wheels', 'voyages', 'frise', 'ciel', 'allies'].map((n) => j(`/data/${n}.json`)));
  let base;
  try {
    base = await arbre;
    if (base.error) throw new Error(base.error);
    const { fiches, src, ...reste } = base;
    base = { ...reste, people: retablir({ fiches, src }) };
  } catch (e) {
    const [people, geo, notices] = await Promise.all(
      ['people', 'geo', 'notices'].map((n) => j(`/data/${n}.json`)));
    const apercus = await j('/data/apercus-liens.json').catch(() => []);
    base = { people, geo, notices, apercus, source: 'fichiers' };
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
  const [hCarte, setHCarte] = useState(250); // hauteur de la petite fiche : la roue lui laisse la place
  const [pres, setPres] = useState(false); // on a zoomé sur la roue
  const [continu, setContinu] = useState(false); // zoom continu, à l'essai (Roman, 25 décembre 2026) : éteint au départ
  const [cherche, setCherche] = useState(false); // téléphone : la recherche ouverte dans la barre du haut
  const [mapMode, setMapMode] = useState('lieux'); // carte : lieux | migrations | origines
  const [direct, setDirect] = useState(true); // roue sans les frères et sœurs (au départ : parents directs seulement)
  const [stage, setStage] = useState(null); // taille de la zone de la roue
  const [photos, setPhotos] = useState(true); // ronds de profil sur la roue
  const [mini, setMini] = useState(true); // téléphone : carte courte au toucher ; false : fiche entière ; 'rien' : la roue seule
  const [colorMode, setColorMode] = useState('branches'); // branches (une couleur par grand-parent) | lignees (par nom de famille)
  const [mapReq, setMapReq] = useState({});
  const [raconte, setRaconte] = useState(null); // question à laquelle on répond, { id, q, t }
  const [cible, setCible] = useState(null); // recherche : l'élément de la fiche à montrer, { id, pos, t }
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
  const la = useRef(null); // ce que montrait l'adresse la dernière fois qu'elle a été écrite
  const depuisFiche = useRef(false); // un nom touché dans une fiche : « retour » ramène à cette fiche
  const enRetour = useRef(false); // on vient de revenir en arrière : pas de nouvelle étape
  const [largeurF, setLargeurF] = useState(FICHE); // ordinateur : la largeur choisie pour la fiche
  const [tour, setTour] = useState(0); // demande d'écrire l'adresse encore une fois
  const recitVoulu = useRef(null); // récit demandé par l'adresse
  const [listeRecits, setListeRecits] = useState(0); // demande de montrer la liste des récits
  const [recit, setRecit] = useState(null); // récit affiché (son rang), pour l'adresse
  const [venu, setVenu] = useState(null); // récit ouvert depuis un autre écran : { ou, pas }, l'endroit où la croix et « Revenir » ramènent
  const etape = useRef(false); // la prochaine adresse est une nouvelle étape : « retour » du navigateur revient en arrière
  const champ = useRef(null); // le champ de recherche

  useEffect(() => {
    loadData().then(setRaw).catch((e) => setErr(String(e)));
    setFont(getComputedStyle(document.body).fontFamily);
    // frères et sœurs et photos : le dernier choix ; au départ, parents directs seulement, avec les photos
    try {
      setDirect(localStorage.getItem('roue-fratries') !== 'oui');
      setPhotos(localStorage.getItem('roue-photos') !== 'non');
      setContinu(localStorage.getItem('roue-zoom-continu') === 'oui');
      setLargeurF(+localStorage.getItem('fiche-largeur') || FICHE);
      if (localStorage.getItem('roue-couleurs') === 'lignees') setColorMode('lignees');
    } catch (e) { /* stockage refusé : réglages de départ */ }
    const h = readHash();
    if (h.v && CONNUES.includes(h.v)) setView(h.v);
    if (h.p) { setSelected(h.p); pendingFocus.current = h.p; }
    recitVoulu.current = h.n || null;
    // une personne de départ : pour les branches ; sur la roue, on la montre avec ses ancêtres
    if (h.r && h.f === 'arbre') { setLieu({ root: h.r, cle: undefined }); } // le chemin est cherché une fois l'arbre chargé
    else if (h.r) { setSelected(h.r); pendingCadre.current = h.r; }
    if (h.c === 'carole' || h.c === 'olivier') setCote(h.c);
    if (h.f === 'arbre') { setShape('arbre'); if (GP_OF[h.b]) { setLieu({ root: GP_OF[h.b], cle: undefined }); } }
  }, []);
  const model = useMemo(() => (raw ? buildModel(raw) : null), [raw]);
  // une adresse avec un récit (#v=recits&n=le-debut-du-titre) : le widget du téléphone s'en sert
  useEffect(() => {
    const n = model && recitVoulu.current;
    if (!n) return;
    recitVoulu.current = null;
    const i = (model.raw.notices || []).findIndex((x) => adresse(x.t).startsWith(n));
    if (i >= 0) setNoticeReq({ i, t: Date.now() });
  }, [model, tour]);
  // une adresse avec une personne qui n'existe pas (ou plus) : la page sans elle
  useEffect(() => { if (model && selected && !model.P[selected]) setSelected(null); }, [model, selected]);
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

  // roue affichée
  const phone = !!stage && stage.w < 760;

  // L'adresse dit toujours où l'on est (on peut l'envoyer à quelqu'un), et le bouton « retour » revient à l'écran d'avant :
  // une étape par écran, par personne ouverte et par récit (règles : docs/TECHNIQUE.md, « Bouton retour »).
  const niveau = !selected ? 0 : phone && view === 'roue' && shape === 'cercle' && mini !== false ? 1 : 2; // rien, petite carte, fiche entière
  useEffect(() => {
    if (!model) return;
    const h = new URLSearchParams();
    if (view !== 'roue') h.set('v', view);
    if (view === 'roue' && shape === 'arbre') h.set('f', 'arbre');
    if (view === 'roue' && shape === 'cercle' && cote) h.set('c', cote);
    const deBranches = view === 'roue' && shape === 'arbre' ? root : null;
    if (deBranches) h.set('r', deBranches);
    if (view === 'recits' && recit != null && model.raw.notices[recit]) h.set('n', adresse(model.raw.notices[recit].t));
    if (selected) h.set('p', selected);
    const a = la.current, ecran = [view, view === 'roue' ? shape : '', deBranches].join('|');
    const autre = !!a && !enRetour.current && (etape.current || a.ecran !== ecran);
    const dessus = !!a && !enRetour.current && !autre && !!selected && ((niveau > a.niveau && (a.selected !== selected || a.mini !== mini)) || (depuisFiche.current && a.selected !== selected));
    const prof = autre ? 0 : ((window.history.state || {}).prof || 0) + (dessus ? 1 : 0); // combien de fiches ouvertes par-dessus l'écran
    const s = h.toString();
    noter({ cle, selCle, mini, venu, prof }, s ? '#' + s : window.location.pathname, autre || dessus, !a);
    la.current = { ecran, selected, niveau, mini, n: h.get('n') };
    etape.current = false; enRetour.current = false; depuisFiche.current = false;
  }, [model, view, selected, selCle, mini, venu, shape, root, cle, cote, recit, tour, phone]); // eslint-disable-line
  // fermer la fiche ou la petite carte : on retire aussi ses étapes, pour que « retour » ne la rouvre pas
  const fermerFiche = useCallback(() => {
    setSelected(null); setSelCle(null); setMini(true);
    const n = (window.history.state || {}).prof || 0;
    if (n) revenir(n);
  }, []);
  useEffect(() => quandRevenu(() => { enRetour.current = true; setTour((t) => t + 1); }), []);
  useEffect(() => {
    const back = (e) => {
      const h = readHash(), s = e.state || {}, v = h.v && CONNUES.includes(h.v) ? h.v : 'roue';
      enRetour.current = true;
      setTour((t) => t + 1);
      setLieu({ root: h.r || null, cle: h.r ? s.cle : '' });
      setVenu(s.venu || null);
      setSelected(h.p || null);
      setSelCle(s.selCle || null);
      setMini(s.mini === undefined ? true : s.mini);
      if (h.p && la.current && (la.current.selected !== h.p || !la.current.ecran.startsWith(v + '|'))) pendingFocus.current = h.p;
      setView(v);
      // sans cela, l'adresse revenait aux branches mais l'écran restait sur la roue
      if (v === 'roue') { setShape(h.f === 'arbre' ? 'arbre' : 'cercle'); if (h.f !== 'arbre') setCote(h.c === 'carole' || h.c === 'olivier' ? h.c : null); }
      if (v === 'recits') { if (!h.n) { setNoticeReq(null); setListeRecits((n) => n + 1); } else if (!la.current || la.current.n !== h.n) recitVoulu.current = h.n; } // déjà à l'écran : rien à rouvrir
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  useEffect(() => { const f = () => { setVenu(null); setSelected(null); setView('personnalites'); }; window.addEventListener('voir-personnalites', f); return () => window.removeEventListener('voir-personnalites', f); }, []);
  useCouche(menu, () => setMenu(false));
  useCouche(cherche && phone, () => { setCherche(false); if (champ.current) champ.current.blur(); });
  const strip = !!stage && (phone || (stage.w < 1100 && stage.w < stage.h * 1.5)); // pas assez large pour le fil à gauche : il passe en haut
  const couche = !!stage && !phone && stage.h < 420; // téléphone couché
  // ordinateur : une barre au-dessus de la roue (façons de regarder à gauche, réglages à droite), sur deux lignes si elle est étroite
  // place de la roue ou des branches, à gauche de la fiche ouverte ; étroit : une tablette tenue droite, avec une fiche
  // largeur de la fiche sur ordinateur : on la tire vers la gauche (BordFiche.js) ; il reste toujours un bout de la roue
  const maxF = stage && !phone ? Math.max(FICHE, Math.min(1240, stage.w - 340)) : FICHE;
  const lF = Math.max(FICHE, Math.min(maxF, largeurF));
  const choisirLargeur = (l) => {
    setLargeurF(l);
    setTimeout(() => { if (selected && wheelRef.current && wheelRef.current.garder) wheelRef.current.garder(selected, selCle || undefined); }, 80);
    try { localStorage.setItem('fiche-largeur', String(l)); } catch (e) { /* stockage refusé */ } };
  const large = stage ? stage.w - (selected && !phone ? lF : 0) : 0, etroit = !!stage && !phone && large < 560;
  const barre = phone || !stage ? 0 : couche || view !== 'roue' ? 60 : large < (shape === 'cercle' ? 1180 : 720) ? 100 : 60;
  const bars = phone ? { top: 58, bottom: 62 } : { top: barre + (strip && !couche ? 48 : 0), bottom: 0 };
  // rayon libre pour la roue, en pixels (arrondi : une petite variation ne recalcule pas tout)
  // le dessin ne remplit pas tout son cercle : la roue entière peut être un peu plus grande que la place libre (Roue.js la centre sur ce qui est dessiné)
  const avail = stage ? Math.max(couche ? 111 : 150, Math.floor((Math.min(phone || strip ? stage.w : stage.w - COLONNE, (stage.h - (phone ? 120 : strip && !couche ? 108 : 60)) * (phone || cote ? 1 : 1.07)) / 2 - 3) / 3) * 3) : 340;
  const rond = photos ? (phone ? 26 : 30) : 0; // diamètre minimal des ronds de profil
  const opts = useMemo(() => ({ fratries: !direct, avail, rond }), [direct, avail, rond]);
  const geo = useMemo(() => (model && stage ? model.roueDe({ ...opts, root: cote }) : null), [model, opts, cote, stage && 1]); // eslint-disable-line
  // (pas avant de connaître la taille de l'écran : la roue était calculée deux fois, plusieurs secondes sur un petit téléphone)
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
  const fratries = (on) => {
    setDirect(!on);
    try { localStorage.setItem('roue-fratries', on ? 'oui' : 'non'); } catch (e) { /* stockage refusé */ }
  };

  // Échap : fermer la fiche (sauf dans un champ ou une fenêtre ouverte, qui se ferment d'abord)
  useEffect(() => {
    const k = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.modal') || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
      if (menuRef.current) setMenu(false); else fermerFiche();
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [fermerFiche]);
  const menuRef = useRef(false);
  menuRef.current = menu;
  const choose = (id) => {
    if (view !== 'roue') {
      setSelected(id);
      if (view !== 'carte' && view !== 'metiers') { setView('roue'); pendingFocus.current = id; }
      return;
    }
    openPerson(id);
  };

  if (err) return (
    <div className="loading panne">
      <p>L'arbre ne se charge pas. Vérifiez la connexion, puis réessayez.</p>
      <button onClick={() => window.location.reload()}>Recharger la page</button>
      <small>Détail pour Roman ou Nils : {err}</small>
    </div>
  );
  if (!model) return <div className="loading"><span className="spin" />Chargement de l'arbre…</div>;

  const P = model.P;
  const center = root && P[root] ? root : null; // personne d'où partent les branches
  const cartesBr = view === 'roue' && shape === 'arbre'; // Branches
  const roue = view === 'roue' && shape === 'cercle';
  // téléphone : au toucher sur la roue, une carte courte en bas ; la fiche entière sur demande
  const carte = phone && roue && mini === true && selected && P[selected] ? P[selected] : null;
  const fiche = selected && P[selected] && !carte && !(phone && roue && mini === 'rien');
  const peutOuvrir = selected && P[selected] && !(cartesBr && center === selected) && (P[selected].par || []).some((x) => P[x.id]);
  // fiche ouverte sur un écran étroit : elle montre le fil elle-même, le panneau de gauche lui laisse la place
  const serre = !!fiche && !!stage && !phone && !strip && stage.w - lF - COLONNE < 1.8 * avail;
  const colonne = roue && !phone && !strip && !serre && !couche;
  const inset = { ...bars, left: colonne ? COLONNE : 0, right: fiche && !phone ? lF : 0, ...(carte ? { bottom: hCarte } : {}) };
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
    if (!id) { fermerFiche(); return; }
    setMini(true);
    setSelected(id);
    setSelCle(id && key && !key.includes('/') ? pre + key : null);
  };
  // cases d'une même personne, quand elle est l'ancêtre de plusieurs branches
  const places = roue && geo && selected ? geo.cases.filter((c) => c.id === selected && c.kind !== 1).map((c) => pre + c.key) : [];
  // ouvrir un récit depuis une personne, la recherche… ; « retour », « Revenir » et la croix ramènent à cet endroit (Roman, 25 décembre 2026)
  const lireRecit = (i, id, k = null) => {
    etape.current = true;
    if (view !== 'recits') {
      setVenu({ ou: { cercle: 'à la roue', arbre: 'aux branches', portraits: 'aux portraits', lignees: 'aux lignées', ciel: 'à la constellation', carte: 'à la carte', metiers: 'aux métiers', questions: 'aux questions', personnalites: 'aux personnalités' }[view === 'roue' ? shape : view], pas: rang() });
    }
    setNoticeReq({ i, t: Date.now() });
    setView('recits');
    setSelected(null);
    setSelCle(null);
  };
  const versQuestions = () => { setVenu(null); setSelected(null); setView('questions'); };
  const retour = () => { if (dessous) allerChez(dessous.id, dessous.cle); };
  // la roue a bougé : le cadre de la petite carte suit, et le texte « Vous êtes ici » quand on change d'endroit
  const surVue = (v) => {
    setPres(v.s > 1.02);
    if (repereRef.current) repereRef.current.vue(v);
    const k = v.it ? pre + v.it.key : null;
    setIci((o) => ((o ? o.key : null) === k && (!o || o.lu === v.lu) ? o : v.it ? { key: k, id: v.it.id, g: v.it.g, lu: v.lu } : null));
  };
  const surRoue = (id) => !!geo && (geo.ids || (geo.ids = new Set(geo.cases.filter((c) => c.kind !== 1 && c.id).map((c) => c.id)))).has(id);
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
  const choisirCouleurs = (m) => { setColorMode(m); try { localStorage.setItem('roue-couleurs', m); } catch (e) { /* stockage refusé */ } };
  const PhotosBtn = (
    <button className="fratries" role="switch" aria-checked={photos} onClick={() => { setPhotos(!photos); try { localStorage.setItem('roue-photos', photos ? 'non' : 'oui'); } catch (e) { /* stockage refusé */ } }}>
      <i />Photos
    </button>
  );
  const ContinuBtn = (
    <button className="fratries" role="switch" aria-checked={continu} title="Ce qui est au milieu de l'écran est grand, le reste rapetisse : on se déplace sans zoomer"
      onClick={() => { setContinu(!continu); try { localStorage.setItem('roue-zoom-continu', continu ? 'non' : 'oui'); } catch (e) { /* stockage refusé */ } }}>
      <i />Zoom continu
    </button>
  );
  const Couleurs = <Legende model={model} mode={colorMode} setMode={choisirCouleurs} cote={cote} onOpen={(id) => { setShowKey(false); if (parentsDe(P, id).some(Boolean)) openWheel(id); else openPerson(id); }} />;
  // un onglet montre toujours sa page de départ : la carte de toute la famille, la liste des récits
  const onglet = (v) => {
    if (v === 'carte') setMapReq({ t: Date.now() });
    if (v === 'recits') { setVenu(null); if (phone) { setNoticeReq(null); setRecit(null); setListeRecits((n) => n + 1); } }
    setView(v);
  };
  const ouvrir = (v, k) => {
    setMenu(false);
    if (v === 'arbre') allerA(k);
    else { onglet(v); setSelected(null); }
  };
  // téléphone (Roman, 24 décembre 2026 : trop de touchers avec un seul menu) : les quatre pages sont en bas, à portée de pouce ;
  // « Plus » ne garde que ce qui sert rarement
  const Menu = menu && (
    <div className="menu" role="dialog" aria-label="Plus" onClick={() => setMenu(false)}>
      <nav onClick={(e) => e.stopPropagation()}>
        <a href="/photos"><Icone n="photo" t={22} />Envoyer des photos</a>
        <button onClick={() => ouvrir('questions')}><Icone n="bulle" t={22} />Questions à poser en famille</button>
        <button onClick={() => ouvrir('personnalites')}><Icone n="etoile" t={22} />Personnalités autour de la famille</button>
        <button onClick={() => { setMenu(false); allerA('cercle'); setShowKey(true); }}><Icone n="couleurs" t={22} />Que veulent dire les couleurs ?</button>
        <button onClick={() => { setMenu(false); setImpression({ root: cote }); }}><Icone n="imprimer" t={22} />Imprimer la roue</button>
      </nav>
    </div>
  );
  const dansArbre = DANS_ARBRE.includes(view);
  // toucher l'onglet déjà ouvert ramène à son début, comme dans les applications du téléphone
  const debut = () => { if (roue) { fermerFiche(); setShowKey(false); if (wheelRef.current) wheelRef.current.home(); } else allerA('cercle'); };
  const Onglets = phone && (
    <nav className="onglets" aria-label="Pages">
      {VIEWS.map(([k, t], i) => {
        const on = k === 'roue' ? dansArbre : view === k || (k === 'recits' && view === 'personnalites');
        return <button key={k} className={on && !menu ? 'on' : ''} aria-current={on ? 'page' : undefined} onClick={() => { if (k === 'roue' && dansArbre) { setMenu(false); debut(); } else if (k === 'roue') ouvrir('arbre', 'cercle'); else ouvrir(k); }}><Icone n={['arbre', 'carte', 'recits'][i]} t={23} />{t}</button>;
      })}
      <button className={menu || view === 'questions' ? 'on' : ''} aria-expanded={menu} aria-label="Plus : questions, photos, impression" onClick={() => setMenu(!menu)}><Icone n="points" t={23} />Plus</button>
    </nav>
  );
  // un proche touché dans la petite fiche : on y va, en gardant le chemin suivi
  const versProche = (id, c) => { depuisFiche.current = true; openPerson(id); if (c) setSelCle(c); };

  return (
    <div className={'app view-' + view + (fiche ? ' has-fiche' : '') + (carte ? ' has-carte' : '')} style={{ '--fiche': lF + 'px' }}>
      <header className="top">
        <div className="brand">
          <img src="/roue-120.png" alt="" width="34" height="34" />
          <h1>Carole &amp; Olivier</h1>
        </div>
        <button className="logo-tel" onClick={() => { setMenu(false); if (dansArbre) debut(); else ouvrir('arbre', 'cercle'); }} aria-label="Carole et Olivier : revenir à la roue"><img src="/roue-120.png" alt="" width="38" height="38" /></button>
        <nav className="tabs" aria-label="Vues">
          {VIEWS.map(([k, t]) => (
            <button key={k} className={view === k || (k === 'roue' && DANS_ARBRE.includes(view)) || (k === 'recits' && view === 'personnalites') ? 'on' : ''} aria-current={view === k ? 'page' : undefined} onClick={() => {
              onglet(k);
              if (k === 'roue' && selected) pendingFocus.current = selected;
              else if (phone) setSelected(null); // téléphone : la fiche ouverte cacherait la page choisie
            }}>{t}</button>
          ))}
        </nav>
        <Recherche model={model} phone={phone} ouverte={cherche} setOuverte={setCherche} champ={champ} onPersonne={choose}
          onRecit={(i) => lireRecit(i, null)}
          onFait={(id, pos) => { choose(id); setMini(false); setCible({ id, pos, t: Date.now() }); }} />
        <a className="send-photos" href="/photos">Envoyer des photos</a>
      </header>

      <main className={'stage' + (DANS_ARBRE.includes(view) ? ' a-sous' : '')} ref={stageRef}>
        {phone && dansArbre && !(view === 'roue' && (selected || (cartesBr && center))) && (
          <nav className="sous sous-tel" aria-label="Façons de regarder l'arbre" key={sous} ref={voirChoisi}>
            {SOUS.map(([k, t]) => <button key={k} className={sous === k ? 'on' : ''} aria-current={sous === k ? 'page' : undefined} onClick={() => allerA(k)}>{t}</button>)}
          </nav>
        )}
        {DANS_ARBRE.includes(view) && !phone && (
          <div className={'barre' + (barre > 60 ? ' deux' : '')}>
            <nav className="sous" aria-label="Façons de regarder l'arbre">
              {SOUS.map(([k, t]) => <button key={k} className={sous === k ? 'on' : ''} aria-current={sous === k ? 'page' : undefined} onClick={() => allerA(k)}>{t}</button>)}
            </nav>
            {view === 'roue' && <div className="barre-choix">{Cotes}{shape === 'cercle' && !couche && <>{FratriesBtn}{PhotosBtn}{ContinuBtn}</>}</div>}
          </div>
        )}
        {view === 'roue' && (
          <>
            {cartesBr && stage && cle !== undefined && (
              <Branches model={model} root={center} cle={cle} stage={stage} phone={phone} dessous={dessous} onRetour={retour} fiche={fiche && !phone ? lF : 0}
                place={{ top: phone ? 88 : couche ? barre + 6 : barre + 76, bottom: phone ? 72 : couche ? 10 : 24, left: phone ? 6 : 20, right: phone ? 6 : 20 }}
                selected={selected} onSelect={(id) => { setMini(true); setSelected(id); }} onRoot={(id, c) => allerChez(id, c)} onRecit={lireRecit} />
            )}
            {shape === 'cercle' && geo && (
              <Roue ref={wheelRef} onRecit={(id, key) => lireRecit(model.noticesBy[id][0], id, key && !key.includes('/') ? pre + key : null)} model={model} geo={geo} cle={pre} colorMode={colorMode} photos={photos} continu={continu} selected={selected ? { id: selected, key: selCle && selCle.startsWith(pre) ? selCle.slice(pre.length) : null } : null}
                onSelect={toucher} onVue={surVue} fontFamily={font} inset={inset} />
            )}
            {((shape === 'cercle' && strip) || cartesBr) && !(couche && cartesBr) && (
              selected || (cartesBr && center)
                ? <Fil model={model} id={selected || center} cle={filCle} center={cartesBr ? center : null} ligne onOpen={surFil} onHome={cartesBr ? () => allerChez(null) : () => { fermerFiche(); wheelRef.current && wheelRef.current.home(); }} />
                : phone ? (lieuDit
                  ? <p className="ou-tel"><strong>Du côté {deQui(shortName(P, lieuDit.b))}</strong><br />{lieuDit.gens > 3 ? `${lieuDit.gens} générations avant ${lieuDit.de}` : lieuDit.lien}</p>
                  : <Astuce cle={cartesBr ? 'branches' : 'roue'} haut={cartesBr} key={shape}>{cartesBr ? 'Au-dessus de chaque personne, ses parents. «\u00a0Suite\u00a0» mène à leurs ancêtres.' : <><strong>L'arbre de Carole et Olivier</strong>Ils sont au centre. Autour d'eux, leurs parents, puis leurs grands-parents, et ainsi de suite. Touchez quelqu'un pour le découvrir.</>}</Astuce>)
                : lieuDit
                  ? <p className="fil fil-ligne fil-aide"><span><strong>Du côté {deQui(shortName(P, lieuDit.b))}</strong><br />{lieuDit.gens > 3 ? `${lieuDit.gens} générations avant ${lieuDit.de}` : lieuDit.lien}{lieuDit.gens > 3 && lieuDit.an ? `, vers ${lieuDit.an}` : ''}</span></p>
                  : <p className="fil fil-ligne fil-aide"><span>{cartesBr ? <>À droite de chaque personne : son père et sa mère.<br />Au bout d'une ligne, le bouton « ancêtres » mène plus loin.</> : <>Zoomez avec deux doigts ou avec la molette,<br />touchez un <i className="info-i">i</i> pour lire une histoire.</>}</span></p>
            )}
            {shape === 'cercle' && strip && !carte && (
              <Repere ref={repereRef} model={model} geo={geo} taille={phone ? 84 : 120} cle={pre} colorMode={colorMode} className={'repere-coin' + (lieuDit ? '' : ' repos')} onAller={(u, v) => wheelRef.current && wheelRef.current.aLEndroit(u, v)} />
            )}
            {colonne && (
              <aside className="fil-panneau">
                <h2>{selected ? 'Son lien' : lieuDit ? 'Vous êtes ici' : cote ? `Les ancêtres ${deQui(P[cote].n.split(' ')[0])}` : "L'arbre de Carole et Olivier"}</h2>
                {selected
                  ? <Fil model={model} id={selected} cle={filCle} onOpen={surFil} />
                  : lieuDit
                    ? <p><strong>Du côté {deQui(shortName(P, lieuDit.b))}</strong>, {lieuDit.lien}.{lieuDit.gens > 3 ? ` ${lieuDit.gens} générations avant ${lieuDit.de}${lieuDit.an ? `, vers ${lieuDit.an}` : ''}.` : ''}</p>
                    : (
                      <p>{cote ? P[cote].n.split(' ')[0] + ' est' : 'Carole et Olivier sont'} au centre. Chaque cercle remonte d'une génération : au-dessus de chacun, son père et sa mère.</p>
                    )}
                {!selected && Couleurs}
                <p className="fil-cle"><span className="est-pere">père</span><span className="est-mere">mère</span><span className="cle-i"><i className="info-i">i</i>une anecdote à lire</span></p>
                {(selected || lieuDit) && stage && stage.h > (selected ? 520 : 760) && (
                  <div className="repere-bloc">
                    <Repere ref={repereRef} model={model} geo={geo} taille={stage.h > 760 ? 140 : 112} cle={pre} colorMode={colorMode} onAller={(u, v) => wheelRef.current && wheelRef.current.aLEndroit(u, v)} />
                  </div>
                )}
                {!selected && !lieuDit && <CeJour model={model} onOpen={(id) => openPerson(id)} court />}
              </aside>
            )}
            {phone && <div className={'choix' + (cartesBr ? ' en-haut' : '')}>{Cotes}</div>}
            {phone && !cartesBr && (tools ? (
              <Tirable className="wheel-tools" onFermer={() => setTools(false)} quoi="les réglages" tel>
                <h3>Réglages</h3>
                {FratriesBtn}{PhotosBtn}{ContinuBtn}
                <p className="reglage-dit">À l'essai : le milieu de l'écran est toujours grand, le reste rapetisse. On se déplace sans avoir à zoomer.</p>
                <button className="branch-all" onClick={() => { setShowKey(true); setTools(false); }}>Que veulent dire les couleurs ?</button>
                <button className="branch-all" onClick={() => { setTools(false); setImpression({ root: cote }); }}>Imprimer la roue</button>
              </Tirable>
            ) : (
              <div className="wheel-tools closed">
                <button className="tools-toggle" onClick={() => setTools(true)} aria-expanded={false} aria-label="Réglages"><Icone n="reglages" t={22} /></button>
              </div>
            ))}
            <div className="zoom">
              {phone && cartesBr && center && dessous && <button className="z-text z-retour" onClick={retour}><Icone n="gauche" t={14} /> {dessous.id ? prenom(P, dessous.id) : 'Carole et Olivier'}</button>}
              {shape === 'cercle' && <>
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1.7)} aria-label="Zoomer" title="Zoomer (touche +)"><Icone n="plus" /></button>
                <button onClick={() => wheelRef.current && wheelRef.current.zoom(1 / 1.7)} aria-label="Dézoomer" title="Dézoomer (touche −)"><Icone n="moins" /></button>
                {(!phone || pres) && <button className="z-text" title="Touche 0" onClick={() => wheelRef.current && wheelRef.current.home()}>{phone ? 'Tout voir' : 'Voir toute la roue'}</button>}
                {!phone && !etroit && <button className="z-text" onClick={() => setImpression({ root: cote })}>Imprimer</button>}
              </>}
            </div>
            {!cartesBr && !colonne && !carte && !etroit && (phone ? showKey : true) && (
              showKey ? (
                <Tirable className="legend" onFermer={() => setShowKey(false)} quoi="les couleurs" tel={phone}>
                  {Couleurs}
                  <p className="fil-cle"><span className="est-pere">père</span><span className="est-mere">mère</span><span className="cle-i"><i className="info-i">i</i>une anecdote à lire</span></p>
                </Tirable>
              ) : <div className="legend closed"><button className="legend-toggle" onClick={() => setShowKey(true)} aria-expanded={false}>Les couleurs</button></div>
            )}
          </>
        )}
        {view === 'carte' && (
          <MapView tel={phone} model={model} mode={mapMode} setMode={setMapMode} person={mapReq.person} voyage={mapReq.voyage} year={mapReq.year} demande={mapReq.t} onOpen={(id) => setSelected(id)} />
        )}
        {view === 'lignees' && <Lignees model={model} onOpen={(id) => setSelected(id)} onRecit={lireRecit} />}
        {view === 'portraits' && <Portraits model={model} onOpen={(id) => setSelected(id)} onRecit={lireRecit} onQuestions={versQuestions} />}
        {view === 'personnalites' && <PagePersonnalites model={model} onOpen={(id) => setSelected(id)} onRecit={(i) => lireRecit(i, null)} onAnecdotes={() => { onglet('recits'); setSelected(null); }} />}
        {view === 'questions' && <Questions model={model} onOpen={(id) => { setRaconte(null); setSelected(id); }} onRaconter={(id, q) => { setSelected(id); setRaconte({ id, q, t: Date.now() }); }} />}
        {view === 'metiers' && <Metiers model={model} onOpen={(id) => setSelected(id)} />}
        {view === 'recits' && (
          <Recits model={model} openIndex={noticeReq && noticeReq.i} demande={noticeReq && noticeReq.t} debut={listeRecits} retour={venu && { ou: venu.ou, aller: () => revenirA(venu.pas) }} onOuvert={setRecit} onOpen={(id) => setSelected(id)} onQuestions={versQuestions}
            onMap={(pid, y) => { setMapReq({ person: pid || undefined, year: y, t: Date.now() }); setMapMode('lieux'); setView('carte'); }}
            onVoyage={(v) => { setMapReq({ voyage: v, t: Date.now() }); setMapMode('migrations'); setView('carte'); }} />
        )}
        {view === 'ciel' && <Constellation model={model} selected={selected} onOpen={(id) => setSelected(id)} fontFamily={font} />}
      </main>

      {carte && (
        <PetiteFiche model={model} id={selected} cle={filCle} surRoue={surRoue} onHauteur={setHCarte} onFermer={fermerFiche} onFiche={() => setMini(false)}
          onAncetres={peutOuvrir ? () => openWheel(selected, filCle || undefined) : null} onRecit={(i, id) => lireRecit(i, id, filCle)} onPersonne={versProche} />
      )}
      {fiche && !phone && maxF > FICHE + 60 && <BordFiche largeur={lF} min={FICHE} max={maxF} onLargeur={choisirLargeur} />}
      {fiche && (
        <Fiche tel={phone} largeur={lF} onBas={() => { if (((window.history.state || {}).prof || 0) > 0) window.history.back(); else if (roue) setMini(true); else fermerFiche(); }} avecFil={!roue || strip || serre} model={model} id={selected} cible={cible && cible.id === selected ? cible : null} raconte={view === 'questions' && raconte && raconte.id === selected ? raconte : null} inWheel={inWheel(selected)}
          others={places.length}
          onOther={() => { const i = places.indexOf(filCle), k = places[(i + 1) % places.length]; setSelCle(k); pendingFocus.current = selected; }}
          onOpen={(id) => { depuisFiche.current = true; openPerson(id); }}
          onWheel={peutOuvrir || ((P[selected].par || []).some((x) => P[x.id]) && !roue && !cartesBr) ? () => openWheel(selected, filCle || undefined) : null}
          onPrint={(P[selected].par || []).some((x) => P[x.id]) ? () => setImpression({ root: selected }) : null}
          onClose={fermerFiche}
          onMap={(id) => { setMapReq({ person: id, t: Date.now() }); setMapMode('lieux'); setView('carte'); if (phone) setSelected(null); }}
          onNotice={(i) => lireRecit(i, selected, filCle)} />
      )}
      {impression && <Imprimer model={model} root={impression.root} cle={impression.root ? cleDe(P, impression.root) : ''} direct={direct} photos={photos} colorMode={colorMode} fontFamily={font} onClose={() => setImpression(null)} />}
      {Menu}
      {Onglets}
    </div>
  );
}
