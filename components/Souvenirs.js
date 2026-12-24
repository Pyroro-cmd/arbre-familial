'use client';
// Souvenirs d'une personne : ce que la famille raconte (texte), la voix de ceux qui racontent, et des documents.
// Rien ne s'affiche avant d'avoir été validé (page /photos/valider).
import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { firstYear } from '@/lib/model';
import Modale from './Modale';

const FICHIERS = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') + '/storage/v1/object/public/souvenirs/';
const MAX = 25 * 1024 * 1024;
const TROP_LONG = 20 * 60; // 20 minutes d'enregistrement au plus
// Ce qui est écrit ou enregistré mais pas encore envoyé : fermer la fenêtre par erreur ne le perd pas (jusqu'à ce qu'on quitte la page).
const brouillons = {};
const commence = (id, q = '') => { const b = brouillons[id + '|' + q]; return !!b && (!!b.voix || (b.texte || '').trim().length > 2); };
// Le type du fichier d'après son nom : les téléphones ne le donnent pas toujours, ou sous un autre nom.
const TYPES = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', pdf: 'application/pdf', txt: 'text/plain',
  doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', odt: 'application/vnd.oasis.opendocument.text',
  mp3: 'audio/mpeg', m4a: 'audio/mp4', aac: 'audio/aac', ogg: 'audio/ogg', opus: 'audio/ogg', wav: 'audio/wav', webm: 'audio/webm',
};
const ext = (nom) => (nom.split('.').pop() || '').toLowerCase();
const ACCEPT = { document: '.jpg,.jpeg,.png,.webp,.heic,.pdf,.txt,.doc,.docx,.odt', voix: '.mp3,.m4a,.aac,.ogg,.opus,.wav,.webm,audio/*' };
const minutes = (s) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`;
const estImage = (m) => /^image\/(jpeg|png|webp)$/.test(m || '');

// Un souvenir affiché : aussi sur la page de validation.
export function Souvenir({ x, children }) {
  const url = x.path ? FICHIERS + x.path : null;
  return (
    <div className={'souvenir souvenir-' + x.kind}>
      {x.titre && <strong>{x.titre}</strong>}
      {x.kind === 'voix' && <audio controls preload="none" src={url} aria-label={x.titre || 'Enregistrement'} />}
      {x.texte && x.texte.split(/\n+/).map((t, i) => <p key={i}>{t}</p>)}
      {x.kind === 'document' && (estImage(x.mime)
        ? <a href={url} target="_blank" rel="noreferrer"><img src={url} alt={x.titre || 'Document'} loading="lazy" /></a>
        : <a className="souvenir-doc" href={url} target="_blank" rel="noreferrer">Ouvrir le document{x.fichier ? ` (${x.fichier})` : ''}</a>)}
      <small>{x.author ? `Envoyé par ${x.author}, le ` : 'Le '}{new Date(x.created_at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}{x.duree ? ` (${minutes(x.duree)})` : ''}</small>
      {children}
    </div>
  );
}

function Retirer({ id, onDone }) {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState('');
  const [state, setState] = useState('');
  if (!open) return <button className="linkbtn retirer" onClick={() => setOpen(true)}>Retirer ce souvenir</button>;
  return (
    <form className="retirer-form" onSubmit={async (e) => {
      e.preventDefault();
      if (!supabase) return;
      const { error } = await supabase.rpc('moderer_souvenir', { code: code.trim(), souvenir: id, decision: 'refusé' });
      if (error) setState(error.message.includes('Code') ? 'Code incorrect.' : 'Échec : ' + error.message);
      else onDone();
    }}>
      <input type="password" placeholder="Code de l'administrateur" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" />
      <button type="submit">Retirer</button>
      <button type="button" className="linkbtn" onClick={() => setOpen(false)}>Annuler</button>
      {state && <small>{state}</small>}
    </form>
  );
}

export default function Souvenirs({ id, p, demande = null }) { // demande : une question à laquelle répondre, { q, t }
  const [liste, setListe] = useState([]);
  const [form, setForm] = useState(false); // true, ou la question à laquelle on répond
  const [envoye, setEnvoye] = useState(false);
  const [, revoir] = useState(0); // la voix en cours d'enregistrement est gardée un instant après la fermeture
  useEffect(() => {
    let vivant = true;
    setListe([]); setForm(false); setEnvoye(false);
    fetch('/api/souvenirs?p=' + encodeURIComponent(id)).then((r) => (r.ok ? r.json() : { souvenirs: [] }))
      .then((j) => vivant && setListe(j.souvenirs || [])).catch(() => {});
    return () => { vivant = false; };
  }, [id]);
  useEffect(() => { if (demande) { setForm(demande.q); setEnvoye(false); } }, [demande]);
  const e = p.sx === 'F' ? 'e' : '';
  // quelqu'un que des vivants ont pu connaître, ou non
  const connu = (firstYear(p.d) || (firstYear(p.b) || 0) + 90) >= 1940;
  return (
    <section className="souvenirs">
      <h3>Souvenirs de famille</h3>
      {liste.map((x) => <Souvenir key={x.id} x={x}><Retirer id={x.id} onDone={() => setListe((l) => l.filter((y) => y.id !== x.id))} /></Souvenir>)}
      {envoye && <p className="sent">Merci. Votre souvenir s'affichera ici dès que Roman l'aura validé.</p>}
      {!liste.length && !envoye && <p className="arc-aide">{connu ? `Vous l'avez connu${e}, ou on vous en a parlé ? Racontez, même en deux phrases.` : 'Vous avez une lettre, un papier ou une histoire transmise ? Ajoutez-les.'}</p>}
      <button className="souvenir-plus" onClick={() => { setForm(true); setEnvoye(false); }}>{commence(id) ? 'Reprendre mon souvenir, pas encore envoyé' : 'Ajouter un souvenir ou un document'}</button>
      {form && <Formulaire id={id} p={p} question={form === true ? '' : form} onDone={(ok) => { setForm(false); if (ok) setEnvoye(true); setTimeout(() => revoir((x) => x + 1), 600); }} />}
    </section>
  );
}

function Formulaire({ id, p, question = '', onDone }) {
  const cle = id + '|' + question, b0 = brouillons[cle] || {};
  const garder = (x) => { brouillons[cle] = { ...brouillons[cle], ...x }; };
  const [genre, setGenre] = useState(b0.voix ? 'voix' : 'texte');
  const [titre, setTitre] = useState(b0.titre || question);
  const [texte, setTexte] = useState(b0.texte || '');
  const [auteur, setAuteur] = useState('');
  const [fichiers, setFichiers] = useState([]);
  const [voix, setVoixVue] = useState(b0.voix || null); // { blob, url, duree }
  const setVoix = (v) => { garder({ voix: v }); setVoixVue(v); }; // gardé même si la fenêtre s'est fermée pendant l'enregistrement
  useEffect(() => { garder({ texte, titre }); }, [texte, titre]); // eslint-disable-line
  const [etat, setEtat] = useState('');
  const [occupe, setOccupe] = useState(false);
  useEffect(() => { try { setAuteur(localStorage.getItem('photo-auteur') || ''); } catch (e) { /* stockage refusé */ } }, []);
  const changer = (g) => { setGenre(g); setFichiers([]); setEtat(''); };

  const poster = (corps) => fetch('/api/souvenirs', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corps) })
    .then(async (r) => { const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "L'envoi a échoué."); return j; });
  const deposer = async (blob, nom, duree) => {
    const mime = TYPES[ext(nom)];
    if (!supabase) throw new Error("L'envoi n'est pas configuré sur ce site.");
    const r = await poster({ personne: id, genre, titre, texte: genre === 'voix' ? texte : null, auteur, fichier: nom, mime, duree });
    const { error } = await supabase.storage.from('souvenirs').upload(r.chemin, new Blob([blob], { type: mime }), { contentType: mime, upsert: false });
    if (error) throw new Error("L'envoi du fichier a échoué : " + error.message);
    await poster({ action: 'confirmer', id: r.id });
  };
  const envoyer = async (e) => {
    e.preventDefault();
    if (genre === 'texte' && texte.trim().length < 3) { setEtat('Écrivez au moins une phrase.'); return; }
    if (genre === 'voix' && !voix && !fichiers.length) { setEtat("Enregistrez d'abord votre voix, ou choisissez un enregistrement."); return; }
    if (genre === 'document' && !fichiers.length) { setEtat('Choisissez au moins un fichier.'); return; }
    const mauvais = fichiers.find((f) => !TYPES[ext(f.name)]) || null, gros = fichiers.find((f) => f.size > MAX);
    if (mauvais) { setEtat(`« ${mauvais.name} » : ce type de fichier n'est pas accepté.`); return; }
    if (gros) { setEtat(`« ${gros.name} » est trop lourd : 25 Mo au plus.`); return; }
    setOccupe(true);
    try {
      try { localStorage.setItem('photo-auteur', auteur); } catch (x) { /* stockage refusé */ }
      if (genre === 'texte') { setEtat('Envoi…'); await poster({ personne: id, genre, titre, texte, auteur }); }
      if (genre === 'voix' && voix) { setEtat('Envoi…'); await deposer(voix.blob, 'voix.' + voix.ext, voix.duree); }
      if (genre !== 'texte') {
        for (let i = 0; i < fichiers.length; i++) {
          setEtat(fichiers.length > 1 ? `Envoi du fichier ${i + 1} sur ${fichiers.length}…` : 'Envoi…');
          await deposer(fichiers[i], fichiers[i].name);
          setFichiers(fichiers.slice(i + 1)); // si la suite échoue, « Envoyer » ne renvoie pas ceux qui sont arrivés
        }
      }
      delete brouillons[cle];
      onDone(true);
    } catch (x) {
      setOccupe(false);
      setEtat(x.message === 'Accès refusé' ? 'Votre accès a expiré : rechargez la page et entrez de nouveau le code.' : x.message);
    }
  };
  return (
    <Modale titre="Ajouter un souvenir" onClose={() => { if (!occupe) onDone(false); }}>
      <form className="modal-card souvenir-form" onSubmit={envoyer}>
        <h3>Un souvenir de {p.n}</h3>
        {question && <p className="souvenir-question">{question}</p>}
        <div className="seg">
          {[['texte', 'Écrire'], ['voix', 'Parler'], ['document', 'Document']].map(([k, t]) => <button type="button" key={k} className={genre === k ? 'on' : ''} disabled={occupe} onClick={() => changer(k)}>{t}</button>)}
        </div>
        {genre === 'texte' && (
          <label>Votre souvenir
            <textarea rows={7} value={texte} onChange={(e) => setTexte(e.target.value)} placeholder="Une habitude, une phrase qu'on répétait, une maison, un repas, un jour dont vous vous souvenez…" />
          </label>
        )}
        {genre === 'voix' && <Micro voix={voix} setVoix={setVoix} setEtat={setEtat} />}
        {genre === 'voix' && !voix && (
          <label>Ou un enregistrement déjà fait
            <input type="file" accept={ACCEPT.voix} onChange={(e) => setFichiers([...e.target.files])} />
          </label>
        )}
        {genre === 'document' && (
          <>
            <label>Vos fichiers (photo d'un papier, PDF, Word ou texte ; 25 Mo au plus)
              <input type="file" multiple accept={ACCEPT.document} onChange={(e) => setFichiers([...e.target.files])} />
            </label>
            <p className="state">Pour un portrait de la personne, utilisez plutôt <a href={`/photos?p=${id}`}>Envoyer des photos</a>.</p>
          </>
        )}
        <label>{genre === 'document' ? "De quoi s'agit-il ?" : 'Titre (facultatif)'}
          <input value={titre} maxLength={200} onChange={(e) => setTitre(e.target.value)} placeholder={genre === 'document' ? 'Lettre de 1916, livret de famille, discours…' : genre === 'voix' ? 'Les vacances à Capinghem' : ''} />
        </label>
        <label>Votre nom
          <input value={auteur} maxLength={120} onChange={(e) => setAuteur(e.target.value)} />
        </label>
        <p className="state">{etat || 'Visible par la famille seulement, une fois validé par Roman.'}</p>
        <div className="modal-actions">
          <button type="button" disabled={occupe} onClick={() => onDone(false)}>Annuler</button>
          <button type="submit" className="primary" disabled={occupe}>{occupe ? 'Envoi…' : 'Envoyer'}</button>
        </div>
      </form>
    </Modale>
  );
}

// Enregistreur de voix : un bouton pour commencer, un pour arrêter, puis on se réécoute.
function Micro({ voix, setVoix, setEtat }) {
  const rec = useRef(null);
  const [depuis, setDepuis] = useState(null);
  const [t, setT] = useState(0);
  const couper = () => { const r = rec.current; rec.current = null; if (r) { clearInterval(r.tic); if (r.m.state !== 'inactive') r.m.stop(); r.flux.getTracks().forEach((x) => x.stop()); } };
  useEffect(() => couper, []);
  const commencer = async () => {
    setEtat('');
    if (typeof MediaRecorder === 'undefined' || !navigator.mediaDevices) { setEtat("Ce navigateur ne sait pas enregistrer. Utilisez l'enregistreur de votre téléphone, puis choisissez le fichier ci-dessous."); return; }
    let flux;
    try { flux = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch (e) { setEtat("Le micro n'est pas autorisé. Autorisez-le pour ce site, puis recommencez."); return; }
    const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'].find((x) => MediaRecorder.isTypeSupported(x));
    const m = new MediaRecorder(flux, { ...(type ? { mimeType: type } : {}), audioBitsPerSecond: 48000 });
    const bouts = [], t0 = Date.now();
    m.ondataavailable = (e) => { if (e.data.size) bouts.push(e.data); };
    m.onstop = () => {
      const mime = (m.mimeType || type || 'audio/webm').split(';')[0];
      const blob = new Blob(bouts, { type: mime });
      setDepuis(null);
      if (blob.size) setVoix({ blob, url: URL.createObjectURL(blob), duree: Math.max(1, Math.round((Date.now() - t0) / 1000)), ext: mime.includes('mp4') ? 'm4a' : mime.includes('ogg') ? 'ogg' : 'webm' });
    };
    m.start(1000);
    setT(0); setDepuis(t0);
    rec.current = { m, flux, tic: setInterval(() => { const s = (Date.now() - t0) / 1000; setT(s); if (s > TROP_LONG) couper(); }, 500) };
  };
  if (voix) {
    return (
      <div className="micro">
        <audio controls src={voix.url} />
        <button type="button" onClick={() => { URL.revokeObjectURL(voix.url); setVoix(null); }}>Recommencer</button>
      </div>
    );
  }
  return (
    <div className="micro">
      {depuis
        ? <button type="button" className="micro-stop" onClick={couper}><i />Arrêter ({minutes(t)})</button>
        : <button type="button" className="micro-go" onClick={commencer}><i />Enregistrer ma voix</button>}
      <p>{depuis ? 'Parlez normalement, le téléphone posé près de vous.' : 'Racontez comme à table. 20 minutes au plus.'}</p>
    </div>
  );
}
