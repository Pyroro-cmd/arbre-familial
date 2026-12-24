'use client';
// Envoi groupé de photos : chaque fichier est rapproché d'une fiche d'après son nom,
// la personne peut être corrigée, puis tout part en proposition (validation ensuite).
import Icone from './Icone';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { buildIndex, findPeople, fileQuery } from '@/lib/peopleIndex';

const MAX = 8 * 1024 * 1024;
const OK = ['image/jpeg', 'image/png', 'image/webp'];

function PersonPicker({ index, value, onChange }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const res = useMemo(() => (q.length > 1 ? findPeople(index, q) : []), [index, q]);
  return (
    <div className="pick">
      {value && !open ? (
        <button type="button" className="pick-cur" onClick={() => { setOpen(true); setQ(''); }}>
          <strong>{value.n}</strong> {value.y && <span>{value.y}</span>} <em>Changer</em>
        </button>
      ) : (
        <>
          <input autoFocus={open} placeholder="Nom de la personne" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Chercher la personne sur la photo" />
          {res.length > 0 && (
            <ul>
              {res.map((s) => (
                <li key={s.id}><button type="button" onClick={() => { onChange(s); setOpen(false); }}>{s.n} {s.y && <span>{s.y}</span>}</button></li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

export default function PhotosEnvoi() {
  const [P, setP] = useState(null);
  const [panne, setPanne] = useState(false);
  const [items, setItems] = useState([]);
  const [author, setAuthor] = useState('');
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const index = useMemo(() => (P ? buildIndex(P) : []), [P]);

  useEffect(() => {
    fetch('/data/people.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(setP).catch(() => setPanne(true));
    try { setAuthor(localStorage.getItem('photo-auteur') || ''); } catch (e) { /* stockage indisponible */ }
  }, []);

  // personne demandée dans l'adresse (?p=id)
  const preset = useMemo(() => {
    if (!P || typeof window === 'undefined') return null;
    const id = new URLSearchParams(window.location.search).get('p');
    return id && P[id] ? index.find((s) => s.id === id) : null;
  }, [P, index]);

  const add = (files) => {
    const next = [...files].map((f) => {
      const err = !OK.includes(f.type) ? 'Format non accepté : choisissez un JPG, un PNG ou un WEBP.' : f.size > MAX ? "L'image dépasse 8 Mo." : '';
      const guess = preset || findPeople(index, fileQuery(f.name), 1)[0] || null;
      return { key: f.name + f.size + Math.random(), file: f, url: URL.createObjectURL(f), who: guess, note: '', err, state: '' };
    });
    setItems((cur) => cur.concat(next));
  };
  const [link, setLink] = useState('');
  const addUrl = (u) => {
    const url = String(u || '').trim();
    if (!/^https?:\/\//i.test(url)) return;
    let fname = url.split(/[?#]/)[0].split('/').pop() || 'image';
    try { fname = decodeURIComponent(fname); } catch (e) { /* adresse mal écrite : on garde le nom tel quel */ }
    const guess = preset || findPeople(index, fileQuery(fname), 1)[0] || null;
    setItems((cur) => cur.concat({ key: url + Math.random(), remote: url, file: { name: fname }, url, who: guess, note: '', err: '', state: '' }));
    setLink('');
  };
  const upd = (key, patch) => setItems((cur) => cur.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  // une photo dont l'envoi a échoué (réseau) peut repartir ; un mauvais format, non
  const ready = items.filter((x) => (!x.err || x.state === 'erreur') && x.who && x.state !== 'envoyée');

  const send = async () => {
    if (!supabase) return;
    setBusy(true);
    try { localStorage.setItem('photo-auteur', author); } catch (e) { /* rien */ }
    for (const x of ready) {
      upd(x.key, { state: 'envoi', err: '' });
      if (x.remote) {
        const r = await fetch('/api/photo-url', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ url: x.remote, person_id: x.who.id, author: author.trim(), note: x.note.trim() }),
        }).then((res) => res.json()).catch(() => ({ error: "Échec de l'envoi." }));
        upd(x.key, r.ok ? { state: 'envoyée' } : { state: 'erreur', err: r.error || "Échec de l'envoi." });
        continue;
      }
      const ext = (x.file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const path = `${x.who.id}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const up = await supabase.storage.from('propositions').upload(path, x.file, { contentType: x.file.type, upsert: false });
      if (up.error) { upd(x.key, { state: 'erreur', err: "Échec de l'envoi : " + up.error.message }); continue; }
      const { error } = await supabase.from('photo_proposals').insert({ person_id: x.who.id, path, author: author.trim() || null, note: x.note.trim() || null });
      upd(x.key, error ? { state: 'erreur', err: "Échec de l'envoi : " + error.message } : { state: 'envoyée' });
    }
    setBusy(false);
  };
  const sent = items.filter((x) => x.state === 'envoyée').length;

  return (
    <main className="photos-page">
      <a className="back" href="/">Retour à l'arbre</a>
      <h1>Envoyer des photos de famille</h1>
      <p className="lead">
        Photos, portraits peints, dessins : tout ce qui montre un visage est utile. Choisissez une ou plusieurs images, puis dites qui
        est dessus. Si le fichier porte le nom de la personne (par exemple « Emile Rabourdin.jpg »), le site la reconnaît tout seul.
        Roman regarde chaque image avant qu'elle apparaisse sur la fiche.
      </p>
      {!P && <p className="lead">{panne ? 'Les fiches ne se chargent pas. Rechargez la page.' : 'Chargement des fiches…'}</p>}
      {P && (
        <>
          <label
            className={'drop' + (drag ? ' on' : '')}
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDrag(false);
              if (e.dataTransfer.files.length) add(e.dataTransfer.files);
              else addUrl(e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain'));
            }}
          >
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            <strong>Choisir des photos</strong>
            <span>ou les glisser ici, depuis votre ordinateur ou depuis une autre page web. JPG, PNG ou WEBP, 8 Mo au plus.</span>
          </label>
          <form className="ph-link" onSubmit={(e) => { e.preventDefault(); addUrl(link); }}>
            <label>Ou coller l'adresse d'une image trouvée en ligne
              <input type="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…/portrait.jpg" />
            </label>
            <button type="submit" disabled={!/^https?:\/\//i.test(link)}>Ajouter</button>
          </form>

          {items.length > 0 && (
            <ul className="ph-list">
              {items.map((x) => (
                <li key={x.key} className={x.state}>
                  <img src={x.url} alt="" />
                  <div className="ph-body">
                    <span className="ph-file">{x.file.name}</span>
                    {x.state === 'envoyée' ? (
                      <p className="ph-ok">Envoyée pour {x.who.n}. Elle sera visible après validation.</p>
                    ) : (
                      <>
                        <PersonPicker index={index} value={x.who} onChange={(who) => upd(x.key, { who })} />
                        <input placeholder="Ce qu'on y voit : date, lieu, occasion (facultatif)" value={x.note} onChange={(e) => upd(x.key, { note: e.target.value })} />
                        {!x.who && !x.err && <p className="ph-err">Choisissez la personne sur la photo.</p>}
                        {x.err && <p className="ph-err">{x.err}</p>}
                      </>
                    )}
                  </div>
                  {x.state !== 'envoyée' && x.state !== 'envoi' && (
                    <button className="ph-x" onClick={() => setItems((cur) => cur.filter((y) => y.key !== x.key))} aria-label={`Retirer ${x.file.name}`}><Icone n="fermer" /></button>
                  )}
                </li>
              ))}
            </ul>
          )}

          {items.length > 0 && (
            <div className="ph-send">
              <label>Votre nom <input value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Pour savoir qui a envoyé la photo" /></label>
              <button className="primary" disabled={busy || !ready.length} onClick={send}>
                {busy ? 'Envoi en cours…' : ready.length > 1 ? `Envoyer les ${ready.length} photos` : 'Envoyer la photo'}
              </button>
              {sent > 0 && !busy && <p className="ph-ok">{sent > 1 ? `${sent} photos envoyées.` : '1 photo envoyée.'} Merci !</p>}
            </div>
          )}
        </>
      )}
    </main>
  );
}
