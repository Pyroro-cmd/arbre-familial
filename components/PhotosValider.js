'use client';
// Validation des photos et des souvenirs proposés, réservée à qui a le code de l'administrateur.
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Souvenir } from './Souvenirs';

const BASE = (process.env.NEXT_PUBLIC_SUPABASE_URL || '') + '/storage/v1/object/public/propositions/';

export default function PhotosValider() {
  const [code, setCode] = useState('');
  const [list, setList] = useState(null);
  const [souv, setSouv] = useState([]);
  const [msg, setMsg] = useState('');

  const load = async (c) => {
    if (!supabase) { setMsg("La base n'est pas configurée sur ce site."); return; }
    const { data, error } = await supabase.rpc('photos_en_attente', { code: c });
    if (error) { setList(null); setMsg(error.message.includes('Code incorrect') ? 'Code incorrect.' : 'Erreur : ' + error.message); return; }
    try { sessionStorage.setItem('code-photos', c); } catch (e) { /* rien */ }
    setMsg('');
    setCode(c); // sans les espaces : « Valider » et « Refuser » s'en servent
    setList(data);
    const s = await supabase.rpc('souvenirs_en_attente', { code: c });
    setSouv(s.data || []);
    if (s.error) setMsg('Erreur : ' + s.error.message);
  };
  useEffect(() => {
    try { const c = sessionStorage.getItem('code-photos'); if (c) { setCode(c); load(c); } } catch (e) { /* rien */ }
  }, []);

  const decide = async (x, decision) => {
    const { error } = await supabase.rpc('moderer_photo', { code, proposition: x.id, decision });
    if (error) { setMsg('Erreur : ' + error.message); return; }
    setList((cur) => cur.filter((y) => y.id !== x.id));
    setMsg(decision === 'validée' ? `Photo de ${x.person_name} validée. Elle apparaîtra sur le site d'ici 2 minutes.` : 'Photo refusée.');
  };

  const decideSouvenir = async (x, decision) => {
    const { error } = await supabase.rpc('moderer_souvenir', { code, souvenir: x.id, decision });
    if (error) { setMsg('Erreur : ' + error.message); return; }
    setSouv((cur) => cur.filter((y) => y.id !== x.id));
    setMsg(decision === 'validé' ? `Souvenir de ${x.person_name} validé. Il est visible sur sa fiche.` : 'Souvenir refusé.');
  };

  return (
    <main className="photos-page">
      <a className="back" href="/">Retour à l'arbre</a>
      <h1>Valider les photos et les souvenirs</h1>
      {!list && (
        <form className="code-form" onSubmit={(e) => { e.preventDefault(); load(code.trim()); }}>
          <label>Code de validation <input type="password" value={code} onChange={(e) => setCode(e.target.value)} autoComplete="current-password" /></label>
          <button className="primary" type="submit">Ouvrir</button>
        </form>
      )}
      {msg && <p className="lead" role="status">{msg}</p>}
      {list && <h2>Photos</h2>}
      {list && list.length === 0 && <p className="lead">Aucune photo en attente.</p>}
      {list && list.length > 0 && (
        <ul className="ph-list">
          {list.map((x) => (
            <li key={x.id}>
              <a href={BASE + x.path} target="_blank" rel="noreferrer"><img src={BASE + x.path} alt={`Photo proposée pour ${x.person_name}`} /></a>
              <div className="ph-body">
                <a href={`/#p=${x.person_id}`} target="_blank" rel="noreferrer"><strong>{x.person_name || x.person_id}</strong></a>
                {x.note && <p>{x.note}</p>}
                <p className="ph-file">Envoyée {x.author ? `par ${x.author} ` : ''}le {new Date(x.created_at).toLocaleDateString('fr-FR')}</p>
                <div className="ph-actions">
                  <button className="primary" onClick={() => decide(x, 'validée')}>Valider</button>
                  <button onClick={() => decide(x, 'refusée')}>Refuser</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      {list && <h2>Souvenirs et documents</h2>}
      {list && souv.length === 0 && <p className="lead">Aucun souvenir en attente.</p>}
      {list && souv.length > 0 && (
        <ul className="ph-list ph-souvenirs">
          {souv.map((x) => (
            <li key={x.id}>
              <div className="ph-body">
                <a href={`/#p=${x.person_id}`} target="_blank" rel="noreferrer"><strong>{x.person_name || x.person_id}</strong></a>
                <Souvenir x={x} />
                <div className="ph-actions">
                  <button className="primary" onClick={() => decideSouvenir(x, 'validé')}>Valider</button>
                  <button onClick={() => decideSouvenir(x, 'refusé')}>Refuser</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
