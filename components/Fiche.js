'use client';
import { useEffect, useMemo, useState } from 'react';
import { years, relation, contextAt, firstYear } from '@/lib/model';
import { BRANCHES, FAMILLES } from '@/lib/colors';
import { supabase } from '@/lib/supabase';

function Chips({ list, P, onOpen }) {
  if (!list || !list.length) return null;
  return (
    <div className="chips">
      {list.map((x, i) => (
        <button key={x.id + i} className="chip" onClick={() => onOpen(x.id)} disabled={!P[x.id]}>
          <span>{x.n}</span>
          {P[x.id] && years(P[x.id]) && <small>{years(P[x.id])}</small>}
        </button>
      ))}
    </div>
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

export default function Fiche({ model, id, onOpen, onClose, onMap, onNotice, inWheel }) {
  const P = model.P;
  const p = P[id];
  const rel = useMemo(() => (p ? relation(model, id) : null), [model, id, p]);
  const [form, setForm] = useState(false);
  const [corr, setCorr] = useState([]);
  useEffect(() => {
    setForm(false);
    setCorr([]);
    if (!supabase || !id) return;
    supabase.from('corrections').select('id,kind,message,author,created_at,status').eq('person_id', id).order('created_at', { ascending: false })
      .then(({ data }) => setCorr(data || []));
  }, [id]);
  if (!p) return null;
  const br = BRANCHES[model.branchOf[id]];
  const fam = FAMILLES[p.line];
  const by = firstYear(p.b);
  const ctx = contextAt(model.raw.frise, by);
  const notices = (model.noticesBy[id] || []).map((i) => [i, model.raw.notices[i]]);
  const hasPlaces = model.raw.geo.ev.some((e) => e.ids.includes(id));
  const initials = p.n.split(' ').filter((w) => /^[A-ZÉÈÀ]/.test(w)).slice(0, 2).map((w) => w[0]).join('');

  return (
    <aside className="fiche" aria-label={`Fiche de ${p.n}`}>
      <button className="close" onClick={onClose} aria-label="Fermer la fiche">×</button>
      <div className="fiche-head">
        <div className="portrait" style={{ '--b': br ? br.c : '#8D99AB' }}>
          {p.photo ? <img src={p.photo} alt={`Portrait de ${p.n}`} /> : <span>{initials}</span>}
        </div>
        <div>
          <h2>{p.n}</h2>
          {years(p) && <p className="dates">{years(p)}</p>}
          {rel && rel.text && <p className="rel">{rel.text}</p>}
        </div>
      </div>
      <div className="tags">
        {br && <span className="tag" style={{ '--b': br.c }}>Branche {br.nom}</span>}
        {fam && <span className="tag" style={{ '--b': fam.c }}>Famille {fam.nom}</span>}
        {!inWheel && <span className="tag mute">Hors de la roue</span>}
      </div>

      {p.an && (
        <div className="asavoir">
          <strong>À savoir</strong>
          <p>{p.an}</p>
        </div>
      )}

      <dl className="facts">
        <Row label="Naissance">{p.b}</Row>
        <Row label="Décès">{p.d}</Row>
        <Row label="Métier">{p.job}</Row>
        <Row label="Mariage">{p.sp}</Row>
        {ctx && (ctx.head || ctx.flandre) && (
          <Row label={`En ${by}`}>
            {[ctx.head && `France : ${ctx.head}`, ctx.flandre && `Flandre : ${ctx.flandre}`].filter(Boolean).join(', ')}
          </Row>
        )}
      </dl>

      {p.note && <p className="note">{p.note}</p>}
      {p.unc && <p className="unc"><strong>Incertain : </strong>{p.unc}</p>}

      <div className="actions">
        {hasPlaces && <button onClick={() => onMap(id)}>Voir ses lieux sur la carte</button>}
        <button onClick={() => setForm(true)}>Signaler une erreur ou compléter</button>
      </div>

      {p.spl.length > 0 && (<section><h3>{p.spl.length > 1 ? 'Conjoints' : p.sx === 'F' ? 'Époux' : 'Épouse'}</h3><Chips list={p.spl} P={P} onOpen={onOpen} /></section>)}
      {p.par.length > 0 && (<section><h3>Parents</h3><Chips list={p.par} P={P} onOpen={onOpen} /></section>)}
      {p.ch.length > 0 && (<section><h3>Enfants</h3><Chips list={p.ch} P={P} onOpen={onOpen} /></section>)}
      {p.sib.length > 0 && (<section><h3>Frères et sœurs</h3><Chips list={p.sib} P={P} onOpen={onOpen} /></section>)}

      {notices.length > 0 && (
        <section>
          <h3>Récits</h3>
          <ul className="links">
            {notices.map(([i, n]) => (
              <li key={i}><button className="linkbtn" onClick={() => onNotice(i)}>{n.t}</button></li>
            ))}
          </ul>
        </section>
      )}
      {p.dec && p.dec.length > 0 && (
        <section>
          <h3>Distinctions</h3>
          <ul className="links">{p.dec.map(([t, u], i) => <li key={i}>{u ? <a href={u} target="_blank" rel="noreferrer">{t}</a> : t}</li>)}</ul>
        </section>
      )}
      {p.src && p.src.length > 0 && (
        <section>
          <h3>Sources</h3>
          <ul className="links">{p.src.map(([t, u], i) => <li key={i}>{u ? <a href={u} target="_blank" rel="noreferrer">{t}</a> : t}</li>)}</ul>
        </section>
      )}
      {corr.length > 0 && (
        <section>
          <h3>Signalements</h3>
          <ul className="corr">
            {corr.map((c) => (
              <li key={c.id}><p>{c.message}</p><small>{c.author || 'Anonyme'}, {new Date(c.created_at).toLocaleDateString('fr-FR')}</small></li>
            ))}
          </ul>
        </section>
      )}
      {form && <CorrectionForm id={id} name={p.n} onDone={(row) => { setForm(false); if (row) setCorr([row, ...corr]); }} />}
    </aside>
  );
}

function CorrectionForm({ id, name, onDone }) {
  const [kind, setKind] = useState('erreur');
  const [message, setMessage] = useState('');
  const [source, setSource] = useState('');
  const [author, setAuthor] = useState('');
  const [state, setState] = useState('');
  const send = async (e) => {
    e.preventDefault();
    if (!supabase) { setState("L'envoi n'est pas configuré sur ce site."); return; }
    if (message.trim().length < 3) { setState('Décrivez la correction en quelques mots.'); return; }
    setState('Envoi…');
    const row = { person_id: id, kind, message: message.trim(), source: source.trim() || null, author: author.trim() || null };
    const { error } = await supabase.from('corrections').insert(row);
    if (error) { setState("Échec de l'envoi : " + error.message); return; }
    onDone({ ...row, id: Math.random().toString(36), created_at: new Date().toISOString() });
  };
  return (
    <div className="modal" role="dialog" aria-label="Signaler une erreur">
      <form onSubmit={send} className="modal-card">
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
          <button type="button" onClick={() => onDone(null)}>Annuler</button>
          <button type="submit" className="primary">Envoyer</button>
        </div>
      </form>
    </div>
  );
}
