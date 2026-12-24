'use client';
// Branches : les ancêtres d'une personne en cartes, toujours lisibles. La personne de départ à gauche (en bas sur
// téléphone), puis ses parents, ses grands-parents… Au bout de chaque ligne, un bouton dit combien d'ancêtres on
// connaît encore et mène plus loin. Le point de départ est le même que celui de la roue.
import Icone from './Icone';
import { BRANCHES } from '@/lib/colors';
import { useMemo } from 'react';
import { years, auDessus } from '@/lib/model';
import { shortName, prenom } from '@/lib/names';
import { parentsDe, deQui } from '@/lib/roue';
import Rond from './Rond';
import InfoRecit from './InfoRecit';
import { EtoilePerso } from './Personnalites';
import { portraitDe } from '@/lib/photos';

// Combien de lignes prend un texte, avec n caractères par ligne (coupé entre les mots et après un trait d'union).
function lignesDe(texte, n) {
  let l = 1, x = 0;
  for (const m of texte.split(/(?<=[ -])/)) { const k = m.trimEnd().length; if (x && x + k > n) { l++; x = 0; } x += m.length; }
  return l;
}

export default function Branches({ model, root, cle, stage, phone, place, dessous, selected, fiche = 0, onSelect, onRoot, onRecit, onRetour }) {
  const P = model.P;
  const base = root ? [{ id: root, key: '' }] : [{ id: 'carole', key: 'c' }, { id: 'olivier', key: 'o' }];
  const W = stage.w - place.left - place.right, Ht = stage.h - place.top - place.bottom, SUITE = phone ? 0 : 128; // place du bouton « ses ancêtres », au bout des lignes
  // autant de générations que l'écran en montre avec des cartes lisibles
  const gens = useMemo(() => {
    let n = 1;
    if (phone) while (n < 3 && base.length * 2 ** (n + 1) * 86 <= W && (n + 2) * 148 <= Ht) n++;
    else while (n < 4 && base.length * 2 ** (n + 1) * 58 <= Ht && (n + 2) * 188 + SUITE <= W) n++;
    return n;
  }, [W, Ht, phone, base.length]);

  const { cartes, liens } = useMemo(() => {
    const out = [], traits = [];
    let row = base.map((b, i) => ({ ...b, g: 0, i, n: base.length }));
    for (let g = 0; g <= gens; g++) {
      out.push(...row);
      if (g === gens) break;
      row = row.flatMap((c) => {
        const ps = c.id ? parentsDe(P, c.id) : [];
        if (!ps.some(Boolean)) return [];
        return ps.map((id, k) => ({ id, key: c.key + 'pm'[k], g: g + 1, i: c.i * 2 + k, n: c.n * 2, role: k ? 'mere' : 'pere', enfant: c.id }));
      });
      row.forEach((c) => traits.push(c));
    }
    return { cartes: out, liens: traits };
  }, [P, root, gens]); // eslint-disable-line

  // place de chaque carte, en pixels
  const cols = gens + 1;
  const haut = Math.min(230, (Ht - 72) / gens); // téléphone : hauteur d'une génération
  const pas = phone ? 0 : (W - SUITE) / cols;
  const box = (c) => {
    if (phone) {
      const w = W / c.n, bas = 72, h = c.g ? Math.min(haut - 52, 160) : bas; // la personne de départ : une carte basse
      const j = w < 90 ? 2 : 3; // écart entre deux cartes
      return { left: place.left + c.i * w + j, width: w - 2 * j, top: c.g ? place.top + Ht - bas - c.g * haut + (haut - h) / 2 : place.top + Ht - bas, height: h };
    }
    const h = Ht / c.n, ch = Math.min(h - 8, pas < 220 ? 112 : 92);
    return { left: place.left + c.g * pas, width: pas - 40, top: place.top + c.i * h + (h - ch) / 2, height: ch };
  };
  const trait = (c) => {
    // de l'enfant vers son parent, en équerre
    const a = box(c), e = box({ ...c, g: c.g - 1, i: Math.floor(c.i / 2), n: c.n / 2 });
    if (phone) {
      const x0 = e.left + e.width / 2, y0 = e.top, x1 = a.left + a.width / 2, y1 = a.top + a.height, m = (y0 + y1) / 2;
      return `M${x0} ${y0}V${m}H${x1}V${y1}`;
    }
    const x0 = e.left + e.width, y0 = e.top + e.height / 2, x1 = a.left, y1 = a.top + a.height / 2, m = x0 + (x1 - x0) * 0.5;
    return `M${x0} ${y0}H${m}V${y1}H${x1}`;
  };
  // la fiche ouverte à droite ne doit pas cacher la carte choisie : on décale un peu
  const sel = cartes.find((c) => c.id && c.id === selected), bs = sel && box(sel);
  const decale = fiche && bs ? Math.max(0, bs.left + bs.width + 24 - (stage.w - fiche)) : 0;
  const aller = (c) => onRoot(c.id, cle == null ? null : cle + c.key);

  return (
    <div className={'branches' + (phone ? ' br-tel' : '')} style={decale ? { transform: `translateX(${-decale}px)` } : undefined}>
      {!phone && root && dessous && <button className="fil-retour br-retour" style={{ left: box(cartes[0]).left, top: Math.max(place.top - 6, box(cartes[0]).top - 54) }} onClick={onRetour}><Icone n="gauche" t={14} /> Revenir {dessous.id ? 'chez ' + prenom(P, dessous.id) : 'à Carole et Olivier'}</button>}
      <svg width={stage.w} height={stage.h} aria-hidden="true">
        {liens.map((c) => <path key={c.key} d={trait(c)} className={c.id ? 'tr-' + c.role : 'tr-vide'} />)}
      </svg>
      {cartes.map((c) => {
        const b = box(c), bout = c.g === gens;
        if (!c.id) return <div key={c.key} className="br-carte br-vide" style={b}>{c.role === 'pere' ? 'Père inconnu' : 'Mère inconnue'}</div>;
        const p = P[c.id], sait = parentsDe(P, c.id).some(Boolean);
        const n = bout && sait ? auDessus(model, c.id).n : 0;
        // ce qui tient dans la carte : le nom toujours en entier, puis les dates et « père de… » s'il reste de la place
        const nom = shortName(P, c.id), serre = !phone && b.width < 180, place_ = b.width - (phone ? 10 : serre ? 20 : 32) - (portraitDe(p) && !phone ? (serre ? 44 : 56) : 0);
        const nl = lignesDe(nom, place_ / (phone ? 7.9 : 8.4)), libre = b.height - 10 - (phone && portraitDe(p) ? 40 : 0) - nl * 19;
        const role = c.role && (c.role === 'pere' ? 'père' : 'mère'), long = role && `${role} ${deQui(prenom(P, c.enfant))}`;
        const rl = role ? lignesDe(long, place_ / 6.6) : 0, dates = (phone ? c.g > 0 : true) && years(p) && libre >= (rl > 1 && libre < 36 + 17 ? 17 : rl * 17) + 17 && years(p);
        const mot = role && (libre - (dates ? 17 : 0) >= rl * 17 - 1 ? long : libre - (dates ? 17 : 0) >= 16 ? role : null);
        return (
          <div key={c.key} className={'br-carte' + (bout ? ' br-bout' : '') + (serre ? ' br-serre' : '') + (c.role ? ' est-' + c.role : ' br-base') + (selected === c.id ? ' on' : '')} style={b}>
            <button className="br-nom" style={c.g ? { '--b': (BRANCHES[model.branchOf[c.id]] || {}).c } : undefined} onClick={() => onSelect(c.id)} title={`Ouvrir la fiche ${deQui(p.n)}`}>
              <Rond p={p} />
              <span>
                {mot && <small>{mot}</small>}
                <strong>{nom}</strong>
                {dates && <em>{dates}</em>}
              </span>
            </button>
            {bout && (sait
              ? <button className="br-suite" onClick={() => aller(c)} aria-label={`Voir les ancêtres ${deQui(p.n)}`}>{phone ? <><Icone n="haut" t={16} /> suite</> : <>{n.toLocaleString('fr-FR')} ancêtre{n > 1 ? 's' : ''} <Icone n="droite" t={14} /></>}</button>
              : !phone && <span className="br-fin">fin de la branche</span>)}
            <InfoRecit model={model} id={c.id} onRecit={onRecit} />
            <EtoilePerso model={model} id={c.id} onOpen={onSelect} onRecit={onRecit} />
            {!bout && !sait && !phone && <span className="br-fin">parents inconnus</span>}
          </div>
        );
      })}
    </div>
  );
}
