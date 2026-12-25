'use client';
import Icone from './Icone';
import { useEffect, useMemo, useState } from 'react';
import { years, relation, contextAt, firstYear, epoque, enClair, capital } from '@/lib/model';
import { BRANCHES } from '@/lib/colors';
import { supabase } from '@/lib/supabase';
import Fil from './Fil';
import { LigneRecit } from './InfoRecit';
import { BlocPerso } from './Personnalites';
import Volet from './Volet';
import { persoBy } from '@/lib/personnalites';
import Souvenirs from './Souvenirs';
import Modale from './Modale';
import { useGlisser } from '@/lib/glisser';
import { docUrl, cadrage, galerie, labelOf, textOf, KIND_LABEL, portraitDe } from '@/lib/photos';
import Rond from './Rond';
import Croix from './Croix';
import ApercuLien from './ApercuLien';
import { lienDe } from '@/lib/liens';
import Silhouette from './Silhouette';
import { shortName, metierEcrit } from '@/lib/names';
import { cleDe, deQui } from '@/lib/roue';
import { dequoi } from '@/lib/parente';
import { fiabilite, explique, NIVEAUX } from '@/lib/fiabilite';

// « Archives et faits » : une seule liste, du plus ancien au plus récent (demande de Nils, 23 décembre 2026). `d` est la date
// de tri (AAAA, AAAA-MM ou AAAA-MM-JJ) ; sans date, à la fin. `pos` garde la place dans la base : « Retirer » s'en sert.
const enOrdre = (arc) => (arc || []).map((a, pos) => ({ a, pos, d: a.d || '' })).sort((x, y) => (!x.d - !y.d) || (x.d < y.d ? -1 : x.d > y.d ? 1 : x.pos - y.pos));

// Des proches à toucher : leur visage quand on l'a, le nom d'usage (sans les prénoms du milieu) et les dates.
function Proches({ titre, list, P, onOpen }) {
  if (!list || !list.length) return null;
  return (
    <>
      <h4>{titre}</h4>
      <div className="chips">
        {list.map((x, i) => (
          <button key={x.id + i} className={'chip' + (P[x.id] && portraitDe(P[x.id]) ? ' chip-ph' : '')} onClick={() => onOpen(x.id)} disabled={!P[x.id]}>
            {P[x.id] && <Rond p={P[x.id]} t={96} />}
            <span>{P[x.id] ? shortName(P, x.id) : x.n}{P[x.id] && years(P[x.id]) && <small>{years(P[x.id], true)}</small>}</span>
          </button>
        ))}
      </div>
    </>
  );
}

// Synthèse d'une vie à partir de ses archives (Nils, 24 décembre 2026) : textes écrits d'avance, lus une seule fois, à la première fiche ouverte.
let lesSyntheses = null;
function useSynthese(id) {
  const [tout, setTout] = useState(undefined); // undefined : pas encore lu ; null : introuvable
  useEffect(() => {
    let vivant = true;
    if (!lesSyntheses) lesSyntheses = fetch('/data/syntheses.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    lesSyntheses.then((d) => { if (vivant) setTout(d); }).catch(() => { lesSyntheses = null; if (vivant) setTout(null); }); // sans réseau : la fiche montre la note
    return () => { vivant = false; };
  }, [id]);
  return tout === undefined ? undefined : (tout && tout[id]) || null;
}

// Aperçu des actes (Nils, 24 décembre 2026 ; sur toutes les fiches depuis le 25) : petite copie de l'acte dans public/images/actes (`f`), ou image du site des archives (`b`, `z`). docs/TECHNIQUE.md, « Aperçu des archives ».
let lesApercus = null;
function useApercus(id) {
  const [tout, setTout] = useState(null);
  useEffect(() => {
    let vivant = true;
    if (!lesApercus) lesApercus = fetch('/data/apercus.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });
    lesApercus.then((d) => { if (vivant) setTout(d); }).catch(() => { lesApercus = null; });
    return () => { vivant = false; };
  }, [id]);
  return (a) => {
    const x = tout && a.u && tout.images[a.u + '#' + a.d];
    if (!x) return null;
    const adresse = x.f ? () => x.f : (l) => `${x.b}/${x.z || 'full'}/${l},/0/default.jpg`; // l = largeur demandée, en points
    adresse.page = !x.f && !x.z; // la page entière du registre, pas l'acte seul
    adresse.licence = x.l || 'licence ouverte Etalab 2.0';
    return adresse;
  };
}

// Un élément d'« Archives et faits » : l'histoire d'abord, puis sa preuve : l'aperçu du lien, à toucher (Roman, 25 décembre 2026).
// Un texte long est coupé à quatre lignes. L'image vient, dans l'ordre, de l'acte découpé par nous, de la galerie, ou de la page du registre.
const LONG = 260, DEBUT = 8;
function Fait({ a, pos, an, montre, apercu, image, lien, l, onApercu, children }) {
  const long = a.t.length > LONG, img = docUrl(a.img), sur = a.k === 'verifier' ? 0 : a.conf;
  const [tout, setTout] = useState(!!montre);
  useEffect(() => { if (montre) setTout(true); }, [montre]);
  const acte = apercu && !apercu.page; // l'acte seul se montre en grand ; une page entière, en petit, comme les autres liens
  const entiere = img || (acte ? apercu(640) : image ? image.src : null);
  const vue = lien && !lien.grande && apercu && apercu.page ? { ...lien, petite: apercu(480), grande: apercu(1400) } : lien; // page montrée depuis le site des archives (Nils)
  const voir = () => onApercu(img || !image || acte
    ? { key: 'ap' + pos, k: 'document', src: img || (acte ? apercu(1600) : vue.grande), t: a.t, s: a.s, u: a.u, l: img ? '' : (apercu && apercu.licence) || lien.licence || '', acte: true, page: !img && !acte, conf: sur }
    : image);
  return (
    <li data-pos={pos} className={a.k === 'verifier' ? 'arc-verifier' : undefined}>
      <time dateTime={a.d || undefined}>{an}</time>
      <div className="arc-fait">
        <div className="arc-texte">
          <p className={long && !tout ? 'arc-court' : undefined}>{a.t}</p>
          {long && <button className="linkbtn arc-suite" aria-expanded={tout} onClick={() => setTout(!tout)}>{tout ? 'Réduire' : 'Lire la suite'}</button>}
          {children}
        </div>
        {(a.s || a.u || sur != null || entiere) && (
          <ApercuLien u={a.u} lien={vue} entiere={entiere} l={l} legende={a.t} onGrand={voir}>
            <p className={'arc-source' + (tout ? '' : ' arc-ligne')}>{sur != null && <Confiance conf={sur} />}{a.s}</p>
          </ApercuLien>
        )}
      </div>
    </li>
  );
}

// Grande image avec sa légende, sa source, sa licence et son badge. Se ferme avec ×, un clic à côté ou la touche Échap.
function Visionneuse({ im, id, onClose, onRemoved }) {
  return (
    <Modale titre="Image" className={'visionneuse' + (im.k === 'document' ? ' grande' : '')} dehors onClose={onClose}>
      <figure className="modal-card">
        <Croix onClick={onClose} quoi="l'image" />
        {/* un acte reste lisible sur téléphone : plus large que l'écran, on le fait glisser */}
        <div className={im.acte ? 'acte-grand' + (im.page ? ' acte-page' : '') : undefined}>
          <a href={im.src} target="_blank" rel="noreferrer"><img src={im.src} alt={im.t || KIND_LABEL[im.k]} /></a>
        </div>
        {im.acte && <p className="acte-aide">Faites glisser l'image pour lire la suite ; touchez-la pour l'ouvrir en grand.</p>}
        <figcaption>
          <div>{im.k === 'document' ? textOf(im) : <><strong>{labelOf(im)}</strong>{textOf(im) ? ` : ${textOf(im)}` : ''}</>}{im.k !== 'photo' && <Confiance conf={im.conf} />}</div>
          {(im.s || im.l) && (
            <small className="credit">
              {im.k !== 'document' && "D'où vient l'image : "}
              {im.u ? <a href={im.u} target="_blank" rel="noreferrer">{im.s || 'Source'}</a> : im.s}
              {im.l ? ` (${im.l})` : ''}
            </small>
          )}
          {im.id != null && <RetirerImage imageId={im.id} onDone={onRemoved} />}
          {im.pos != null && <Retirer id={id} pos={im.pos} texte={im.arcText} onDone={onRemoved} />}
        </figcaption>
      </figure>
    </Modale>
  );
}

function RetirerImage({ imageId, onDone }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [state, setState] = useState('');
  if (!open) return <button className="linkbtn retirer" onClick={() => setOpen(true)}>Ce n'est pas la bonne personne ?</button>;
  const go = async (ev) => {
    ev.preventDefault();
    if (!supabase) return;
    setState('…');
    const { error } = await supabase.rpc('retirer_image', { code: code.trim(), image_id: imageId });
    if (error) setState(error.message.includes('Code') ? 'Code incorrect.' : 'Échec : ' + error.message);
    else onDone();
  };
  return (
    <form className="retirer-form" onSubmit={go}>
      <input type="password" placeholder="Code de l'administrateur" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" />
      <button type="submit">Retirer</button>
      <button type="button" className="linkbtn" onClick={() => setOpen(false)}>Annuler</button>
      {state && <small>{state}</small>}
    </form>
  );
}

// Indice de confiance d'un élément ajouté automatiquement (0 à 100).
function Confiance({ conf }) {
  const [cls, label] = conf >= 80 ? ['sur', 'sûr'] : conf >= 50 ? ['probable', 'probable'] : ['averifier', 'à vérifier'];
  return <span className={'conf conf-' + cls} title={conf ? `Indice de confiance : ${conf} sur 100` : 'Information à vérifier'}>{label}</span>;
}

// Indice de fiabilité de toute la fiche (Roman, 25 décembre 2026) : quatre traits et un mot ; au toucher, d'où vient chaque information.
function Fiabilite({ p, P, onDoute }) {
  const f = useMemo(() => fiabilite(p, P), [p, P]);
  const n = NIVEAUX[f.niveau] || { mot: 'connue de la famille', cls: 'confirmer' };
  return (
    <details className="fiab">
      <summary>
        <span className="fiab-nom">Fiabilité</span>
        <span className={'conf fiab-note conf-' + n.cls}>
          {f.niveau > 0 && <span className="jauge" aria-hidden="true">{[1, 2, 3, 4].map((i) => <i key={i} className={i <= f.niveau ? 'on' : undefined} />)}</span>}
          {n.mot}
        </span>
        <Icone n="droite" t={18} />
      </summary>
      <div className="fiab-detail">
        <p>{explique(f)}{f.doute && <> <button className="linkbtn" onClick={onDoute}>Voir le doute</button></>}</p>
        {f.faits.length > 0 && <ul>{f.faits.map(([nom, v, mots]) => <li key={nom}><span>{nom}</span><span className={'fiab-' + v}>{mots}</span></li>)}</ul>}
        {f.niveau > 0 && <p className="arc-aide">Indice calculé d'après les sources de cette fiche. Il monte quand un acte est ajouté.</p>}
      </div>
    </details>
  );
}

// « Ce n'est pas la bonne personne » : retire l'élément (code de l'administrateur).
function Retirer({ id, pos, texte, onDone }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [state, setState] = useState('');
  if (!open) return <button className="linkbtn retirer" onClick={() => setOpen(true)}>Retirer cet élément</button>;
  const go = async (ev) => {
    ev.preventDefault();
    if (!supabase) return;
    setState('…');
    const { error } = await supabase.rpc('retirer_archive', { code: code.trim(), personne: id, rang: pos, texte });
    if (error) setState(error.message.includes('Code') ? 'Code incorrect.' : 'Échec : ' + error.message);
    else onDone();
  };
  return (
    <form className="retirer-form" onSubmit={go}>
      <input type="password" placeholder="Code de l'administrateur" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" />
      <button type="submit">Retirer</button>
      <button type="button" className="linkbtn" onClick={() => setOpen(false)}>Annuler</button>
      {state && <small>{state}</small>}
    </form>
  );
}

function Row({ label, children }) {
  if (!children) return null;
  return (
    <div className="row">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Fiche({ model, id, onOpen, onClose, onMap, onNotice, inWheel, others = 0, onOther, onWheel, onPrint, avecFil = true, cible = null, raconte = null, tel = false, largeur = 410, onBas }) {
  const P = model.P;
  const p = P[id];
  const rel = useMemo(() => (p ? relation(model, id) : null), [model, id, p]);
  const [form, setForm] = useState(false);
  const [photoForm, setPhotoForm] = useState(false);
  const [photoSent, setPhotoSent] = useState(false);
  const [corr, setCorr] = useState([]);
  // éléments retirés et images introuvables, par personne : la fiche reste ouverte quand on passe à quelqu'un d'autre
  const [retires, setRetires] = useState({});
  const [sansImg, setSansImg] = useState({});
  const gone = retires[id] || [], goneImg = sansImg[id] || [];
  const setGone = (f) => setRetires((o) => ({ ...o, [id]: f(o[id] || []) }));
  const setGoneImg = (f) => setSansImg((o) => ({ ...o, [id]: f(o[id] || []) }));
  const rang = (pos) => pos - gone.filter((x) => x < pos).length; // place actuelle dans la base, après les éléments déjà retirés
  const [deplie, setDeplie] = useState(null); // la personne dont toutes les archives sont montrées
  const [admin, setAdmin] = useState(false); // liens « Retirer » sous chaque élément
  const [vue, setVue] = useState(null);
  const [ouverts, setOuverts] = useState({}); // toutes les parties sont repliées à l'ouverture de chaque fiche (Nils, puis Roman, 25 décembre 2026)
  const [vieOuverte, setVieOuverte] = useState(false);
  const synthese = useSynthese(id);
  const apercuDe = useApercus(id);
  const images = useMemo(() => new Set(model.raw.apercus || []), [model]); // les liens dont la page est rangée chez nous
  const lVue = tel || largeur < 620 ? 104 : largeur < 780 ? 220 : Math.round((largeur - 100) * 0.46); // largeur d'un aperçu à l'écran (globals.css, « lien »)
  useEffect(() => {
    setOuverts({});
    setVieOuverte(false);
    setForm(false);
    setPhotoForm(false);
    setPhotoSent(false);
    setCorr([]);
    setAdmin(false);
    setVue(null);
    if (!supabase || !id) return undefined;
    let vivant = true; // une réponse tardive ne doit pas s'afficher sur la fiche suivante
    supabase.from('corrections').select('id,kind,message,author,created_at,status').eq('person_id', id).order('created_at', { ascending: false })
      .then(({ data }) => { if (vivant) setCorr(data || []); });
    return () => { vivant = false; };
  }, [id]);
  // ouverte depuis la recherche : on va droit au passage trouvé, montré en jaune un instant
  const boite = useGlisser({ versBas: onBas, actif: tel }); // téléphone : tirer le haut de la fiche vers le bas la referme
  useEffect(() => {
    if (!cible || cible.pos == null) return undefined;
    if (['savoir', 'note'].includes(cible.pos)) setVieOuverte(true); else setOuverts({ [cible.pos === 'distinctions' ? 'f-distinctions' : 'f-archives']: true });
    let el = null;
    const t = setTimeout(() => {
      el = boite.current && (boite.current.querySelector(`[data-pos="${cible.pos}"]`) || (['savoir', 'note'].includes(cible.pos) && boite.current.querySelector('#f-vie')));
      if (!el) return;
      el.scrollIntoView({ block: 'center' });
      el.classList.add('trouve');
    }, 90);
    const f = setTimeout(() => el && el.classList.remove('trouve'), 4000);
    return () => { clearTimeout(t); clearTimeout(f); if (el) el.classList.remove('trouve'); };
  }, [cible]);
  if (!p) return null;
  const br = BRANCHES[model.branchOf[id]];
  const by = firstYear(p.b);
  const ctx = contextAt(model.raw.frise, by);
  const notices = (model.noticesBy[id] || []).map((i) => [i, model.raw.notices[i]]);
  const hasPlaces = model.raw.geo.ev.some((e) => e.ids.includes(id));
  const gal = galerie(p).filter((im) => !goneImg.includes(im.key) && !(im.pos != null && gone.includes(im.pos)));
  // photo de profil : seulement la personne (jamais un lieu, un métier, un document ni une œuvre) ;
  // sans photo de la personne, une case pour l'ajouter
  const profil = gal.find((im) => im.k === 'photo' || im.k === 'portrait');
  // la rangée de « Sa vie » ne montre que les villes et villages (demande de Nils, 24 décembre 2026)
  const villes = gal.filter((im) => im.k === 'lieu');
  const portraits = gal.filter((im) => im !== profil && (im.k === 'photo' || im.k === 'portrait')); // celui du haut n'est pas répété
  const archives = enOrdre(p.arc).filter((x) => !gone.includes(x.pos));
  // les documents vont dans « Archives et faits » : sous l'élément qui a la même source, sinon en bas de la liste
  const imageDe = {}, documents = [];
  for (const im of gal.filter((x) => x.id && !villes.includes(x) && x !== profil && !portraits.includes(x))) {
    const x = im.u && archives.find(({ a, pos }) => a.u === im.u && !a.img && !imageDe[pos]);
    if (x) imageDe[x.pos] = im; else documents.push(im);
  }
  const rangee = (liste, nom, texte) => liste.length > 0 && (
    <div className="galerie" role="group" aria-label={nom}>
      {liste.map((im) => (
        <button key={im.key} className="vignette" onClick={() => setVue(im)} title={im.t || nom}>
          <img src={im.src} alt={im.t || nom} loading="lazy" onError={() => setGoneImg((g) => [...g, im.key])} />
          {texte(im) && <span>{texte(im)}</span>}
          {im.s && <small>{im.s}</small>}
        </button>
      ))}
    </div>
  );
  // une très longue liste s'arrête après huit éléments ; un bouton montre la suite (tout de suite si la recherche y mène)
  const plie = archives.length > DEBUT + 3 && deplie !== id && !(cible && archives.findIndex((x) => x.pos === cible.pos) >= DEBUT);
  // du côté de quel grand-parent : utile seulement pour les ancêtres plus lointains
  const cle = cleDe(P, id), cote = br && br !== BRANCHES.c && br !== BRANCHES.o && !(cle && cle.length <= 3) ? br.qui.replace(/,.*/, '') : '';
  const petite = id === 'gerard' || id === 'bernadette';
  const court = shortName(P, id);
  // l'histoire : la synthèse, sinon « À savoir » puis la note. Un paragraphe au départ, le reste au toucher.
  const histoire = synthese || (synthese === null ? [p.an, !petite && p.note].filter(Boolean) : []);
  const suite = histoire.length > 1 || (histoire.length === 1 && (histoire[0].length > 330 || !!p.unc || !!synthese));
  // ouvrir une partie et y aller
  const aller = (k) => {
    setOuverts((o) => ({ ...o, [k]: true }));
    setTimeout(() => { const e = document.getElementById(k); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 0);
  };
  // l'explication d'un doute est à la fin de l'histoire : on la déplie et on y va
  const voirDoute = () => {
    setVieOuverte(true);
    setTimeout(() => { const e = boite.current && boite.current.querySelector('.unc'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
  };
  const volet = (k) => ({ id: k, ouvert: ouverts[k], onBascule: (v) => setOuverts((o) => (!!o[k] === v ? o : { ...o, [k]: v })) });
  const combien = (n, un, des) => (n ? `${n} ${n > 1 ? des : un}` : '');
  const annees = archives.map((x) => +x.d.slice(0, 4)).filter(Boolean);
  const actesVus = archives.filter(({ a, pos }) => a.img || imageDe[pos] || (apercuDe(a) && !apercuDe(a).page) || (a.u && (lienDe(a.u, images) || {}).petite)).length; // annoncé même quand la partie est repliée
  const resumeArchives = combien(archives.length + documents.length, 'élément', 'éléments') + (actesVus ? ` dont ${actesVus} en image` : '') + (annees.length > 1 && annees[0] !== annees[annees.length - 1] ? `, de ${annees[0]} à ${annees[annees.length - 1]}` : annees.length ? `, ${annees[0]}` : '');
  const resumeFamille = [combien(p.par.length, 'parent', 'parents'), combien(p.ch.length, 'enfant', 'enfants'), combien(p.sib.length, 'frère ou sœur', 'frères et sœurs')].filter(Boolean).join(', ') || (p.spl.length ? shortName(P, p.spl[0].id) : 'Aucun proche connu');

  return (
    <aside className="fiche" ref={boite} aria-label={`Fiche de ${p.n}`}>
      {tel && <button className="poignee" onClick={onBas} aria-label="Réduire la fiche"><i /></button>}
      <Croix onClick={onClose} quoi="la fiche" />
      <div className="fiche-head" style={br ? { '--b': br.c } : undefined}>
        {profil ? (
          <button className="portrait portrait-img" style={{ '--b': br ? br.c : '#8A979D' }} onClick={() => setVue(profil)}
            title={profil.k === 'photo' ? `Photo de ${p.n}` : profil.t}>
            <img src={profil.src} onError={() => setGoneImg((g) => [...g, profil.key])} style={profil.v ? cadrage(profil.v) : undefined} alt={`Portrait de ${p.n}`} />
          </button>
        ) : (
          <button className="portrait portrait-add" style={{ '--b': br ? br.c : '#8A979D' }} onClick={() => setPhotoForm(true)} title="Ajouter une photo">
            <Silhouette p={p} className="sil" />Ajouter sa photo
          </button>
        )}
        <div>
          <h2>{court}</h2>
          {rel && rel.text && <p className="rel">{rel.text}</p>}
          {(years(p) || p.job) && <p className="dates">{[years(p, true), metierEcrit(p.job)].filter(Boolean).join(', ')}</p>}
        </div>
      </div>
      {/* Peu de choses à la fois (Roman, 25 décembre 2026) : quatre repères, une histoire courte, une anecdote ; tout le reste est là, dans des
          parties repliées qui disent ce qu'elles contiennent. Règle : DESIGN.md, « Fiche ». */}
      <dl className="facts">
        <Row label="Naissance">{capital(enClair(p.b))}</Row>
        <Row label="Décès">{capital(enClair(p.d))}</Row>
        <Row label="Mariage">{p.sp || (p.spl.length > 0 && p.spl.map((x, i) => <span key={x.id}>{i > 0 && ', '}{P[x.id] ? <button className="linkbtn" onClick={() => onOpen(x.id)}>{shortName(P, x.id)}</button> : x.n}</span>))}</Row>
        <Row label="Enfants">{p.ch.length > 0 && <button className="linkbtn" onClick={() => aller('f-famille')}>{p.ch.length > 1 ? `${p.ch.length} connus` : p.ch[0].n && P[p.ch[0].id] ? shortName(P, p.ch[0].id) : 'un connu'}</button>}</Row>
      </dl>
      <Fiabilite key={'fiab-' + id} p={p} P={P} onDoute={voirDoute} />

      <section id="f-vie" className="sa-vie">
        {/* Une seule histoire (Nils, 24 décembre 2026) : la synthèse quand il y en a une, sinon « À savoir » et la note. Les deux restent dans la base. */}
        {histoire.length > 0 && <h3>{synthese ? 'Sa vie' : 'À savoir'}</h3>}
        {(vieOuverte ? histoire : histoire.slice(0, 1)).map((t, i) => <p key={i} data-pos={synthese ? undefined : t === p.an ? 'savoir' : 'note'} className={!vieOuverte && t.length > 330 ? 'vie-courte' : undefined}>{t}</p>)}
        {vieOuverte && p.unc && <p className="unc"><strong>Incertain : </strong>{p.unc}</p>}
        {vieOuverte && synthese && <p className="arc-aide">Texte écrit par Claude en décembre 2026, d'après les documents ci-dessous. Les grands événements cités donnent le contexte : ils ne prouvent rien sur cette personne.</p>}
        {suite && <button className="linkbtn vie-suite" aria-expanded={vieOuverte} onClick={() => setVieOuverte(!vieOuverte)}>{vieOuverte ? 'Réduire' : 'Lire la suite'}</button>}
        {/* Gérard et Bernadette : une seule petite phrase, en petit (demande de Roman), même avec une synthèse */}
        {petite && p.note && <p data-pos="note" className="note petite">{p.note}</p>}
        {histoire.length === 0 && p.unc && <p className="unc"><strong>Incertain : </strong>{p.unc}</p>}
      </section>
      <LigneRecit model={model} id={id} onRecit={onNotice} />
      {(onWheel || hasPlaces) && (
        <div className="fiche-voir">
          {onWheel && <button onClick={onWheel}><Icone n="arbre" t={20} /> Ses ancêtres</button>}
          {hasPlaces && <button onClick={() => onMap(id)}><Icone n="carte" t={20} /> Ses lieux</button>}
        </div>
      )}

      <div className="volets">
        {/* « Archives et faits » avant la parenté (demande de Nils, 23 décembre 2026) */}
        {(archives.length > 0 || documents.length > 0) && (
          <Volet {...volet('f-archives')} icone="archives" titre="Archives et faits" resume={resumeArchives}>
            <ol className="fil-temps">
              {(plie ? archives.slice(0, DEBUT) : archives).map(({ a, pos, d }, i, l) => {
                const an = d.slice(0, 4), avant = i ? l[i - 1].d.slice(0, 4) : null;
                return (
                  <Fait key={id + pos} a={a} pos={pos} an={an === avant ? '' : an ? +an : 'Sans date'} montre={cible && cible.pos === pos ? cible.t : 0} apercu={apercuDe(a)} image={imageDe[pos]} lien={a.u ? lienDe(a.u, images) : null} l={lVue} onApercu={setVue}>
                    {admin && (a.img || a.conf != null) && <Retirer id={id} pos={rang(pos)} texte={a.t} onDone={() => setGone((g) => [...g, pos])} />}
                  </Fait>
                );
              })}
            </ol>
            {rangee(documents, 'Images de ses archives', (im) => im.t)}
            {plie && <button className="perso-toutes" onClick={() => setDeplie(id)}>Voir les {archives.length - DEBUT} éléments suivants</button>}
            {p.arc.some((a) => a.conf != null) && (
              <p className="arc-aide">L'étiquette dit si le document parle bien de cette personne : <Confiance conf={90} /> <Confiance conf={60} /> ou <Confiance conf={20} />.</p>
            )}
            {!admin ? <button className="linkbtn retirer" onClick={() => setAdmin(true)}>Un élément ne concerne pas cette personne ?</button> : (
              <p className="arc-aide">
                <button className="linkbtn" onClick={() => setForm(true)}>Signalez-le ici</button>, nous le corrigerons. Avec le code de l'administrateur, un lien
                permet aussi de retirer chaque élément.
              </p>
            )}
          </Volet>
        )}
        <Volet {...volet('f-famille')} icone="famille" titre="Sa famille" resume={resumeFamille}>
          {avecFil && rel && rel.text && id !== 'carole' && id !== 'olivier' && (
            <>
              <h4>Son lien avec {(rel.root || '') === 'olivier' ? 'Olivier' : 'Carole'}</h4>
              <Fil model={model} id={id} onOpen={onOpen} />
            </>
          )}
          <Proches titre={p.spl.length > 1 ? 'Conjoints' : p.sx === 'F' ? 'Son mari' : 'Sa femme'} list={p.spl} P={P} onOpen={onOpen} />
          <Proches titre="Ses parents" list={p.par} P={P} onOpen={onOpen} />
          <Proches titre="Ses enfants" list={p.ch} P={P} onOpen={onOpen} />
          <Proches titre="Ses frères et sœurs" list={p.sib} P={P} onOpen={onOpen} />
          {others > 1 && onOther && (
            <p className="arc-aide">Plusieurs branches descendent {p.sx === 'F' ? "d'elle" : 'de lui'} : {p.sx === 'F' ? 'elle' : 'il'} est à {others} endroits de la roue. <button className="linkbtn" onClick={onOther}>{others === 2 ? "Voir l'autre" : 'Voir le suivant'}</button></p>
          )}
          {!inWheel && <p className="arc-aide">{p.sx === 'F' ? 'Elle' : 'Il'} n'est pas sur la roue, qui montre seulement les ancêtres et leurs frères et sœurs.</p>}
        </Volet>
        {notices.length > 1 && (
          <Volet {...volet('ses-recits')} icone="recits" titre="Autres anecdotes" resume={notices.length > 2 ? `${notices.length - 1} sur ${p.sx === 'F' ? 'elle' : 'lui'} ou sa famille` : notices[1][1].t}>
            <ul className="links">
              {notices.slice(1).map(([i, n]) => <li key={i}><button className="linkbtn" onClick={() => onNotice(i)}>{n.t}</button><small>{capital(dequoi(P, id, n))}</small></li>)}
            </ul>
          </Volet>
        )}
        {persoBy[id] && (
          <Volet {...volet('f-perso')} icone="etoile" titre={persoBy[id].length > 1 ? 'Personnalités liées' : 'Personnalité liée'} resume={persoBy[id][0].p.nom + (persoBy[id].length > 1 ? ` et ${persoBy[id].length - 1} autre${persoBy[id].length > 2 ? 's' : ''}` : '')}>
            <BlocPerso model={model} id={id} onOpen={onOpen} onRecit={onNotice} />
          </Volet>
        )}
        {(villes.length > 0 || portraits.length > 0 || profil) && (
          <Volet {...volet('f-images')} icone="photo" titre="Images" resume={[portraits.length + (profil ? 1 : 0) > 0 && (portraits.length + (profil ? 1 : 0) > 1 ? `${portraits.length + (profil ? 1 : 0)} portraits` : 'son portrait'), ...villes.map(labelOf)].filter(Boolean).slice(0, 4).join(', ')}>
            {profil && (
              <p className="origine">Photo du haut : {profil.u ? <a href={profil.u} target="_blank" rel="noreferrer">{profil.s || 'voir la source'}</a> : profil.s || 'album de la famille'}{profil.l ? ` (${profil.l})` : ''}</p>
            )}
            {portraits.length > 0 && <><h4>{portraits.length > 1 ? 'Ses autres portraits' : 'Un autre portrait'}</h4>{rangee(portraits, `Portrait de ${p.n}`, () => null)}</>}
            {villes.length > 0 && <><h4>Ses villes et villages</h4>{rangee(villes, 'Ses villes et villages', labelOf)}</>}
          </Volet>
        )}
        {p.dec && p.dec.length > 0 && (
          <Volet {...volet('f-distinctions')} data-pos="distinctions" icone="etoile" titre="Distinctions" resume={p.dec.length > 1 ? `${p.dec.length} distinctions` : p.dec[0][0]}>
            <ul className="links">{p.dec.map(([t, u], i) => <li key={i}>{u ? <a href={u} target="_blank" rel="noreferrer">{t}</a> : t}</li>)}</ul>
          </Volet>
        )}
        <Volet {...volet('f-plus')} icone="loupe" titre="En savoir plus" resume="Nom complet, époque, sources, signalements">
          <dl className="details">
            <Row label="Nom complet">{p.n}</Row>
            <Row label="À sa naissance">{p.b && ctx && (ctx.head || ctx.flandre) && capital(epoque(ctx, !br || br.cote === 'c'))}</Row>
            <Row label="Branche">{cote && `Du côté ${deQui(cote)}`}</Row>
          </dl>
          {p.src && p.src.length > 0 && (
            <>
              <h4>D'où viennent ces informations</h4>
              <ul className="links">{p.src.map(([t, u], i) => <li key={i}>{u ? <a href={u} target="_blank" rel="noreferrer">{t}</a> : t}</li>)}</ul>
            </>
          )}
          <h4>Pour chercher plus loin</h4>
          <ul className="links">
            {archiveLinks(p).map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noreferrer">{t}</a></li>)}
          </ul>
          {corr.length > 0 && (
            <>
              <h4>Signalements</h4>
              <ul className="corr">
                {corr.map((c) => (
                  <li key={c.id}><p>{c.message}</p><small>{c.author || 'Anonyme'}, {new Date(c.created_at).toLocaleDateString('fr-FR')}</small></li>
                ))}
              </ul>
            </>
          )}
        </Volet>
      </div>

      <div id="f-participer" className="participer">
        <Souvenirs id={id} p={p} demande={raconte} />
        <div className="actions">
          {!p.photo && !photoSent ? <button onClick={() => setPhotoForm(true)}>Envoyer une photo</button>
            : <a className="btn-link" href={`/photos?p=${id}`}>Envoyer d'autres photos</a>}
          <button onClick={() => setForm(true)}>Signaler une erreur</button>
          {onPrint && <button onClick={onPrint}>Imprimer sa roue</button>}
        </div>
        {photoSent && <p className="sent">Merci. La photo s'affichera dès qu'elle aura été validée.</p>}
      </div>
      {vue && (
        <Visionneuse im={vue.pos != null ? { ...vue, pos: rang(vue.pos) } : vue} id={id} onClose={() => setVue(null)}
          onRemoved={() => { if (vue.pos != null) setGone((g) => [...g, vue.pos]); setGoneImg((g) => [...g, vue.key]); setVue(null); }} />
      )}
      {photoForm && <PhotoForm id={id} name={p.n} onDone={(ok) => { setPhotoForm(false); if (ok) setPhotoSent(true); }} />}
      {form && <CorrectionForm id={id} name={p.n} onDone={(row) => { setForm(false); if (row) setCorr([row, ...corr]); }} />}
    </aside>
  );
}

// le nom donné la dernière fois, pour ne pas le retaper
const monNom = () => { try { return localStorage.getItem('photo-auteur') || ''; } catch (e) { return ''; } };
const garderNom = (n) => { try { if (n.trim()) localStorage.setItem('photo-auteur', n.trim()); } catch (e) { /* stockage refusé */ } };

function CorrectionForm({ id, name, onDone }) {
  const [kind, setKind] = useState('erreur');
  const [message, setMessage] = useState('');
  const [source, setSource] = useState('');
  const [author, setAuthor] = useState(monNom);
  const [state, setState] = useState('');
  const send = async (e) => {
    e.preventDefault();
    if (!supabase) { setState("L'envoi n'est pas configuré sur ce site."); return; }
    if (message.trim().length < 3) { setState('Décrivez la correction en quelques mots.'); return; }
    if (state === 'Envoi…') return; // déjà parti
    setState('Envoi…');
    garderNom(author);
    const row = { person_id: id, kind, message: message.trim(), source: source.trim() || null, author: author.trim() || null };
    const { error } = await supabase.from('corrections').insert(row);
    if (error) { setState("Échec de l'envoi : " + error.message); return; }
    onDone({ ...row, id: Math.random().toString(36), created_at: new Date().toISOString() });
  };
  return (
    <Modale titre="Signaler une erreur" onClose={() => onDone(null)}>
      <form onSubmit={send} className="modal-card">
        <Croix onClick={() => onDone(null)} />
        <h3>Corriger la fiche de {name}</h3>
        <label>Type
          <select value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="erreur">Erreur à corriger</option>
            <option value="complement">Information à ajouter</option>
            <option value="photo">Photo ou document disponible</option>
            <option value="source">Source à citer</option>
          </select>
        </label>
        <label>Ce qu'il faut changer
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={4} required />
        </label>
        <label>Source (acte, lien, souvenir familial)
          <input value={source} onChange={(e) => setSource(e.target.value)} />
        </label>
        <label>Votre nom
          <input value={author} onChange={(e) => setAuthor(e.target.value)} />
        </label>
        {state && <p className="state">{state}</p>}
        <div className="modal-actions">
          <button type="submit" className="primary">Envoyer</button>
        </div>
      </form>
    </Modale>
  );
}

// Liens de recherche dans les bases généalogiques et archives publiques
function archiveLinks(p) {
  const parts = p.n.replace(/«[^»]*»/g, ' ').replace(/\(.*?\)/g, ' ').trim().split(/\s+/);
  const particle = /^(van|de|du|des|der|le|la|d')$/i;
  let i = parts.length - 1;
  while (i > 0 && particle.test(parts[i - 1])) i--;
  const nom = parts.slice(i).join(' ');
  const prenom = parts.slice(0, i)[0] || '';
  const e = encodeURIComponent;
  const out = [
    ['Geneanet : arbres et relevés', `https://www.geneanet.org/fonds/individus/?nom=${e(nom)}&prenom=${e(prenom)}`],
    ['FamilySearch : actes numérisés', `https://www.familysearch.org/search/record/results?q.givenName=${e(prenom)}&q.surname=${e(nom)}`],
  ];
  const d = firstYear(p.d), b = firstYear(p.b);
  if (d && d >= 1914 && d <= 1921) out.push(['Mémoire des hommes : morts pour la France', 'https://www.memoiredeshommes.defense.gouv.fr/conflits-et-operations-2/premiere-guerre-mondiale/morts-pour-la-france-de-la-premiere-guerre-mondiale/faire-une-recherche']);
  if (/Belgique|Dixmude|Diksmuide|Poperinge|Ypres|Ieper|Furnes|Bruges|Courtrai|Gand|Beerst|Ichtegem|Aartrijke|Zedelgem/i.test((p.b || '') + (p.d || ''))) out.push(['Archives de l\'État en Belgique', 'https://search.arch.be/']);
  if (b && b >= 1800) out.push(['Base Léonore : Légion d\'honneur', 'https://www.leonore.archives-nationales.culture.gouv.fr/']);
  // recherche d'images, seulement pour les personnes décédées
  if (d || (b && b < 1920)) {
    const q = e(`"${prenom} ${nom}"${b ? ' ' + b : ''}`);
    out.push(['Chercher une photo : Wikimedia Commons', `https://commons.wikimedia.org/w/index.php?search=${e(prenom + ' ' + nom)}&title=Special:MediaSearch&type=image`]);
    out.push(['Chercher une photo : Google Images', `https://www.google.com/search?tbm=isch&q=${q}`]);
  }
  return out;
}

function PhotoForm({ id, name, onDone }) {
  const [file, setFile] = useState(null);
  const [author, setAuthor] = useState(monNom);
  const [note, setNote] = useState('');
  const [state, setState] = useState('');
  const send = async (ev) => {
    ev.preventDefault();
    if (!supabase) { setState("L'envoi n'est pas configuré sur ce site."); return; }
    if (!file) { setState('Choisissez une image.'); return; }
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { setState('Format non accepté : choisissez un JPG, un PNG ou un WEBP.'); return; }
    if (file.size > 8 * 1024 * 1024) { setState("L'image dépasse 8 Mo. Choisissez une version plus légère."); return; }
    if (state === 'Envoi…') return; // déjà parti
    setState('Envoi…');
    garderNom(author);
    const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
    const path = `${id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const up = await supabase.storage.from('propositions').upload(path, file, { contentType: file.type, upsert: false });
    if (up.error) { setState("Échec de l'envoi : " + up.error.message); return; }
    const { error } = await supabase.from('photo_proposals').insert({ person_id: id, path, author: author.trim() || null, note: note.trim() || null });
    if (error) { setState("Échec de l'envoi : " + error.message); return; }
    onDone(true);
  };
  return (
    <Modale titre="Envoyer une photo" onClose={() => onDone(false)}>
      <form onSubmit={send} className="modal-card">
        <Croix onClick={() => onDone(false)} />
        <h3>Une photo de {name}</h3>
        <p className="state">Une photo, un portrait peint ou un dessin. Il s'affichera sur la fiche une fois validé par Roman. Plusieurs images ? <a href={`/photos?p=${id}`}>Envoyez-les ensemble</a>.</p>
        <label>Image (JPG, PNG, WEBP, 8 Mo au plus)
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
        {file && <img className="preview" src={URL.createObjectURL(file)} alt="Aperçu de la photo choisie" />}
        <label>Ce qu'on y voit (date, lieu, occasion)
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <label>Votre nom
          <input value={author} onChange={(e) => setAuthor(e.target.value)} />
        </label>
        {state && <p className="state">{state}</p>}
        <div className="modal-actions">
          <button type="submit" className="primary">Envoyer la photo</button>
        </div>
      </form>
    </Modale>
  );
}
