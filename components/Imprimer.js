'use client';
// Imprimer la roue d'une personne (ou celle de Carole et Olivier) : une page A4 ou A3 en largeur, avec un titre,
// à imprimer, à enregistrer en PDF ou en image. La roue est dessinée par Roue.js, à la finesse de l'impression,
// dans un cadre hors de l'écran, puis posée sur la page.
import Icone from './Icone';
import Modale from './Modale';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Roue, { PERE, MERE } from './Roue';
import { deQui } from '@/lib/roue';
import { auDessus, relation, years, capital } from '@/lib/model';
import { shortName } from '@/lib/names';
import { portraitDe } from '@/lib/photos';
import { jourEcrit } from '@/lib/cejour';

// rayon de la roue en pixels (le texte fait toujours 13 pixels : plus le rayon est grand, plus on lit de générations) ;
// finesse : points par pixel, environ 300 points par pouce sans dépasser ce qu'un téléphone sait dessiner
const FORMATS = { A4: { R: 470, finesse: 2.4 }, A3: { R: 715, finesse: 2 } };

function lignes(ctx, texte, large) {
  const out = [''];
  for (const m of texte.split(' ')) {
    const t = out[out.length - 1] ? out[out.length - 1] + ' ' + m : m;
    if (ctx.measureText(t).width <= large || !out[out.length - 1]) out[out.length - 1] = t;
    else out.push(m);
  }
  return out;
}

export default function Imprimer({ model, root, cle, direct, colorMode, photos, fontFamily, onClose }) {
  const P = model.P;
  const [format, setFormat] = useState('A4');
  const [bord, setBord] = useState(true); // avec les générations lointaines, en bordure
  const [fratries, setFratries] = useState(!direct);
  const [titre, setTitre] = useState(root ? `Les ancêtres ${deQui(shortName(P, root))}` : "L'arbre de Carole et Olivier");
  const [image, setImage] = useState(null); // adresse de la page dessinée
  const [etat, setEtat] = useState('Dessin de la page…');
  const wheel = useRef(null);
  const { R, finesse } = FORMATS[format];
  const geo = useMemo(() => model.roueDe({ bord, fratries, avail: R, rond: photos ? 30 : 0, root, lireMax: 6 }), [model, bord, fratries, R, root, photos]);
  const D = 2 * (Math.max(R, geo.R) + 6);

  useEffect(() => {
    let vivant = true, url = null;
    setEtat('Dessin de la page…');
    const t = setTimeout(async () => {
      try {
        await document.fonts.ready;
        const roue = await wheel.current.dessin();
        if (!vivant) return;
        // page : la roue à droite sur toute la hauteur, le titre et l'explication à gauche
        const marge = D * 0.03, H = D + 2 * marge, W = (H * 297) / 210, col = W - D - 3 * marge;
        const c = document.createElement('canvas');
        c.width = Math.round(W * finesse);
        c.height = Math.round(H * finesse);
        const ctx = c.getContext('2d');
        ctx.scale(finesse, finesse);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, W, H);
        ctx.drawImage(roue, W - D - marge, marge, D, D);
        const titrage = getComputedStyle(document.querySelector('.brand h1') || document.body).fontFamily;
        const u = H / 1000; // les textes de la page suivent sa taille
        let y = marge * 1.6;
        const ecrire = (texte, taille, { police = fontFamily, gras = 400, couleur = '#1B2A32', inter = 1.3, apres = 0 } = {}) => {
          ctx.font = `${gras} ${taille * u}px ${police}`;
          ctx.fillStyle = couleur;
          ctx.textBaseline = 'top';
          for (const l of lignes(ctx, texte, col)) { ctx.fillText(l, marge * 1.4, y); y += taille * inter * u; }
          y += apres * u;
        };
        const ph = root && portraitDe(P[root]);
        if (ph) {
          const im = await new Promise((r) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => r(i); i.onerror = () => r(null); i.src = ph.src + (ph.src.includes('?') ? '&' : '?') + 'impression'; });
          if (im && vivant) {
            const r = 74 * u, x0 = marge * 1.4 + r, y0 = y + r, v = ph.v;
            const k = v ? r / (v.r * im.naturalWidth) : Math.max((2 * r) / im.naturalWidth, (2 * r) / im.naturalHeight);
            const w = im.naturalWidth * k, h = im.naturalHeight * k;
            ctx.save();
            ctx.beginPath(); ctx.arc(x0, y0, r, 0, Math.PI * 2); ctx.clip();
            ctx.drawImage(im, v ? x0 - v.x * w : x0 - w / 2, v ? y0 - v.y * h : y0 - r - (h - 2 * r) * 0.2, w, h);
            ctx.restore();
            y += 2 * r + 24 * u;
          }
        }
        if (titre.trim()) ecrire(titre.trim(), 40, { police: titrage, gras: 700, inter: 1.12, apres: 12 });
        if (root) {
          if (years(P[root])) ecrire(capital(years(P[root], true)), 19, { gras: 600, apres: 2 });
          const lien = relation(model, root).text;
          if (lien) ecrire(lien, 17, { couleur: '#5A6B74', apres: 14 });
          const { n, gens: g } = auDessus(model, root);
          if (n) ecrire(`${n} ancêtre${n > 1 ? 's' : ''} connu${n > 1 ? 's' : ''}, sur ${g} génération${g > 1 ? 's' : ''}.`, 17, { apres: 14 });
        } else ecrire(`${Object.keys(P).length.toLocaleString('fr-FR')} personnes connues dans la famille.`, 17, { apres: 14 });
        ecrire("Au-dessus de chaque personne : ses deux parents. Chaque cercle remonte d'une génération.", 16, { couleur: '#5A6B74', apres: 16 });
        for (const [mot, couleur] of [['trait bleu nuit : un père', PERE], ['trait terre cuite : une mère', MERE]]) {
          ctx.fillStyle = couleur;
          ctx.fillRect(marge * 1.4, y + 8 * u, 26 * u, 5 * u);
          ctx.fillStyle = '#1B2A32';
          ctx.font = `400 ${16 * u}px ${fontFamily}`;
          ctx.fillText(mot, marge * 1.4 + 36 * u, y);
          y += 24 * u;
        }
        const d = new Date();
        y = H - marge * 1.6 - 18 * u;
        ecrire(`Arbre de Carole et Olivier, ${jourEcrit(d)} ${d.getFullYear()}`, 13, { couleur: '#5A6B74' });
        const blob = await new Promise((r) => c.toBlob(r, 'image/png'));
        if (!vivant || !blob) { if (vivant) setEtat('Cet appareil ne peut pas dessiner une page aussi grande. Essayez en A4.'); return; }
        url = URL.createObjectURL(blob);
        setImage(url);
        setEtat('');
      } catch (e) { if (vivant) setEtat("La page n'a pas pu être dessinée. Fermez, puis réessayez."); }
    }, 350); // laisse le temps de taper le titre
    return () => { vivant = false; clearTimeout(t); if (url) setTimeout(() => URL.revokeObjectURL(url), 2000); };
  }, [geo, titre, format, colorMode]); // eslint-disable-line

  const nom = (titre.trim() || 'Roue').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '');
  return (
    <Modale titre="Imprimer la roue" className="impression" onClose={onClose}>
      <div className="modal-card">
        <button className="close" onClick={onClose} aria-label="Fermer"><Icone n="fermer" /></button>
        <h3>Imprimer {root ? 'cette roue' : "l'arbre"}</h3>
        <div className="impression-vue" aria-busy={!!etat}>
          {image && <img src={image} alt={`Aperçu de la page : ${titre}`} />}
          {etat && <p>{etat}</p>}
        </div>
        <label>Titre <input value={titre} maxLength={80} onChange={(e) => setTitre(e.target.value)} /></label>
        <div className="impression-choix">
          <div className="tool"><span>Papier</span>
            <div className="seg">{['A4', 'A3'].map((k) => <button key={k} className={format === k ? 'on' : ''} onClick={() => setFormat(k)}>{k}</button>)}</div>
          </div>
          <div className="tool"><span>Générations</span>
            <div className="seg">{[[true, 'Toutes'], [false, 'Les noms lisibles']].map(([k, t]) => <button key={t} className={bord === k ? 'on' : ''} onClick={() => setBord(k)}>{t}</button>)}</div>
          </div>
          <label className="check"><input type="checkbox" checked={fratries} onChange={(e) => setFratries(e.target.checked)} />Frères et sœurs</label>
        </div>
        <p className="state">{format === 'A3' ? "A3 : plus de noms, à faire imprimer dans une boutique ou à coller en deux feuilles A4." : 'A4 : le papier de toutes les imprimantes, à mettre en largeur (paysage).'}</p>
        <div className="modal-actions">
          <a className={'bouton' + (image && !etat ? '' : ' off')} href={image || undefined} download={`${nom}-${format}.png`}>Enregistrer l'image</a>
          <button className="primary" disabled={!image || !!etat} onClick={() => window.print()}>Imprimer ou enregistrer en PDF</button>
        </div>
      </div>
      <div className="impression-atelier" style={{ width: D, height: D }} aria-hidden="true">
        <Roue ref={wheel} model={model} geo={geo} cle={cle} colorMode={colorMode} photos={photos} selected={null} onSelect={() => {}} fontFamily={fontFamily} finesse={finesse} />
      </div>
      {image && createPortal(<><style>{`@page { size: ${format} landscape; margin: 0; }`}</style><img className="impression-page" src={image} alt="" /></>, document.body)}
    </Modale>
  );
}
