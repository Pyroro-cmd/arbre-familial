// L'aperçu d'un lien d'« Archives et faits » : la page du registre quand le site laisse la montrer, sinon un petit dessin qui dit
// ce qu'on va trouver (registre, arbre, liste, journal, livre, tableau, page). Toucher l'image l'agrandit ; toucher le texte ouvre le site.
import { useState } from 'react';
import Icone from './Icone';

const T = '#2E4552', F = 'none';
const ligne = (y, x1, x2) => <path key={y + '-' + x1} d={`M${x1} ${y}H${x2}`} />;
const feuille = (x, y, l, h, r = 2) => <rect x={x} y={y} width={l} height={h} rx={r} fill="#fff" stroke="none" />;
const DESSINS = {
  registre: ['#D5E2E7', <>
    {feuille(14, 14, 33, 46)}{feuille(49, 14, 33, 46)}
    <g stroke="#9DB0B9">{[22, 27, 32, 37, 45, 50].map((y) => ligne(y, 23, 43))}{[22, 27, 32, 40, 45, 50].map((y) => ligne(y, 58, 78))}</g>
    <g stroke="#C0512F">{ligne(22, 17, 20)}{ligne(45, 17, 20)}{ligne(22, 52, 55)}{ligne(40, 52, 55)}</g>
  </>],
  arbre: ['#D6EAE6', <>
    <path stroke="#4F9B8F" d="M48 52V42M30 34v8h36v-8M22 20v4h16v-4M58 20v4h16v-4M30 24v2M66 24v2" />
    <g fill="#fff" stroke="none"><rect x="37" y="48" width="22" height="13" rx="4" /><rect x="20" y="26" width="20" height="11" rx="4" /><rect x="56" y="26" width="20" height="11" rx="4" /></g>
    <g fill="#4F9B8F" stroke="none"><circle cx="22" cy="16" r="4.5" /><circle cx="38" cy="16" r="4.5" /><circle cx="58" cy="16" r="4.5" /><circle cx="74" cy="16" r="4.5" /></g>
  </>],
  liste: ['#F6E9C8', <>
    {feuille(20, 11, 48, 50, 4)}
    <g stroke="#C9B68A">{[20, 28, 36, 44, 52].map((y) => ligne(y, 32, 60))}</g>
    <g stroke="#8A6A1C">{[20, 28, 36, 44, 52].map((y) => ligne(y, 26, 27))}</g>
    <circle cx="66" cy="47" r="9" fill="#fff" stroke={T} strokeWidth="2.5" /><path d="M72.5 53.5l7 7" stroke={T} strokeWidth="3" />
  </>],
  journal: ['#ECE7DD', <>
    {feuille(18, 11, 60, 50)}
    <g stroke={T} strokeWidth="3.5">{ligne(19, 26, 70)}</g>
    <g stroke="#B4AC9B">{[34, 39, 44, 49, 54].map((y) => ligne(y, 51, 72))}{[27, 49, 54].map((y) => ligne(y, 24, 45))}{ligne(27, 51, 72)}</g>
    <rect x="24" y="32" width="21" height="13" fill="#D8D1C2" stroke="none" />
  </>],
  livre: ['#F6DDD4', <>
    <rect x="29" y="10" width="38" height="52" rx="3" fill="#D87659" stroke="none" /><rect x="29" y="10" width="6" height="52" rx="3" fill="#B9583C" stroke="none" />
    <rect x="42" y="19" width="19" height="12" rx="1.5" fill="#fff" stroke="none" /><g stroke="#D87659">{ligne(23, 45, 58)}{ligne(27, 47, 56)}</g>
  </>],
  tableau: ['#E4DFEA', <>
    <rect x="20" y="13" width="56" height="46" rx="2" fill="#E3C577" stroke="none" /><rect x="25" y="18" width="46" height="36" fill="#fff" stroke="none" />
    <path d="M25 54l14-17 9 10 7-7 16 14z" fill="#4F9B8F" stroke="none" /><circle cx="60" cy="27" r="4" fill="#E8A66C" stroke="none" />
  </>],
  page: ['#E3EBEE', <>
    {feuille(16, 12, 64, 48, 4)}
    <path d="M16 21V16a4 4 0 0 1 4-4h56a4 4 0 0 1 4 4v5z" fill={T} stroke="none" /><g fill="#fff" stroke="none"><circle cx="22" cy="16.5" r="1.5" /><circle cx="27" cy="16.5" r="1.5" /></g>
    <g stroke="#9DB0B9">{[29, 35, 41, 47, 53].map((y) => ligne(y, 23, y === 53 ? 40 : 50))}</g><rect x="56" y="28" width="18" height="16" rx="2" fill="#D5E2E7" stroke="none" />
  </>],
};
function Dessin({ sorte }) {
  const [fond, d] = DESSINS[sorte] || DESSINS.page;
  return <svg viewBox="0 0 96 72" preserveAspectRatio="xMidYMid slice" style={{ background: fond }} fill={F} strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">{d}</svg>;
}

const VERBE = { registre: "Voir l'original", arbre: "Voir l'arbre", liste: 'Voir la recherche', journal: 'Lire le journal', livre: 'Voir le livre', tableau: "Voir l'image", page: 'Voir la page' };

// entiere : une image de l'acte lui-même (découpée par nous) ; elle se montre en grand, au-dessus du texte.
// l : la largeur de l'image à l'écran, pour prendre la petite (480 points) ou la grande (1 400).
export default function ApercuLien({ u, lien, entiere, onGrand, legende, l = 104, children }) {
  const [casse, setCasse] = useState(false); // image refusée ou absente : le dessin la remplace
  const src = entiere || (lien && !casse && lien.petite);
  const pas = () => setCasse(true);
  // la flèche reste collée au dernier mot, même quand le texte passe à la ligne
  const mots = lien ? `${VERBE[lien.sorte] || VERBE.page} ${lien.ou}`.split(' ') : [];
  const fin = lien && (lien.acces ? `(${lien.acces})` : mots.pop()), debut = mots.join(' ');
  return (
    <div className={'lien' + (entiere && !casse ? ' lien-grand' : '') + (src && !casse ? '' : ' lien-dessin')}>
      {src && !casse && !entiere && !lien.grande ? (
        <a className="lien-vue" href={u} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true"><img src={src} alt="" loading="lazy" decoding="async" onError={pas} /></a>
      ) : src && !casse ? (
        <button className="lien-vue" onClick={onGrand} aria-label={`Agrandir : ${legende}`}>
          {entiere ? <img src={entiere} alt="" loading="lazy" decoding="async" onError={pas} />
            : <img src={lien.petite} srcSet={lien.petite === lien.grande ? undefined : `${lien.petite} 480w, ${lien.grande} 1400w`} sizes={`${l}px`} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={pas} />}
          <span className="lien-loupe"><Icone n="loupe" t={14} /></span>
        </button>
      ) : lien && <a className="lien-vue" href={u} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true"><Dessin sorte={lien.sorte} /></a>}
      <div className="lien-dit">
        {children}
        {lien && (
          <a className="lien-ouvrir" href={u} target="_blank" rel="noreferrer">
            {debut}{' '}<span className="lien-fin">{lien.acces ? <small>{fin}</small> : fin} <Icone n="dehors" t={14} /></span>
          </a>
        )}
      </div>
    </div>
  );
}
