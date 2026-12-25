'use client';
// Le bouton « retour » (navigateur, geste du téléphone) : il ferme d'abord ce qui est ouvert par-dessus la page (menu, recherche,
// image, formulaire), puis revient à l'écran d'avant. Il ne quitte le site qu'au tout début (24 décembre 2026).
// Chaque étape de l'historique garde la liste des couches ouvertes à ce moment-là (`couches`) et son rang (`pas`), pour revenir droit à un écran.
import { useEffect, useRef } from 'react';

const pile = []; // les couches ouvertes, de la plus ancienne à la plus récente : { n, fermer }
let numero = Date.now(); // un numéro jamais repris, même après un rechargement de la page
let ignorer = 0; // retour demandé par le site lui-même : attendu jusqu'à cette heure
let revenu = null; // appelée quand l'un d'eux est fini : l'adresse est remise à jour

const etat = () => window.history.state || {};
// cette étape montre une couche déjà fermée : on peut prendre sa place (sauf une page, dont le numéro n'est pas entier)
const perdue = (s) => (s.couches || []).some((n) => Number.isInteger(n) && !pile.some((c) => c.n === n));

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', (e) => {
    if (ignorer > Date.now()) { ignorer = 0; e.stopImmediatePropagation(); if (revenu) revenu(); return; }
    const la = (e.state && e.state.couches) || [];
    while (pile.length && !la.includes(pile[pile.length - 1].n)) pile.pop().fermer();
  });
}

// Une couche : ouverte = elle est affichée, fermer = ce que fait le bouton « retour ». page : elle remplit l'écran, comme un récit ouvert
// depuis la liste ; si l'on part ailleurs, « retour » y revient.
export function useCouche(ouverte, fermer, page = false) {
  const f = useRef(fermer);
  f.current = fermer;
  useEffect(() => {
    if (!ouverte) return undefined;
    const s = etat(), c = { n: ++numero + (page ? 0.5 : 0), fermer: () => f.current() };
    const remplace = perdue(s); // une autre couche vient de se fermer : on prend sa place
    pile.push(c);
    window.history[remplace ? 'replaceState' : 'pushState']({ ...s, couches: pile.map((x) => x.n), pas: (s.pas || 0) + (remplace ? 0 : 1) }, '');
    return () => {
      const i = pile.indexOf(c);
      if (i < 0) return; // fermée par le bouton « retour »
      pile.splice(i, 1);
      // fermée par un bouton du site : son étape est retirée, sauf si un nouvel écran l'a déjà prise
      setTimeout(() => { const l = etat().couches || []; if (l[l.length - 1] === c.n) revenir(1); }, 0);
    };
  }, [ouverte]);
}

// Écrire l'adresse et l'état de la page : une nouvelle étape, ou la même mise à jour. debut : la page vient de s'ouvrir, rien n'est
// ouvert par-dessus, même si une étape d'avant un rechargement le disait.
export function noter(s, url, nouvelle, debut = false) {
  const a = etat(), remplace = perdue(a), pas = a.pas || 0;
  if (nouvelle) window.history[remplace ? 'replaceState' : 'pushState']({ ...s, couches: pile.map((x) => x.n), pas: pas + (remplace ? 0 : 1) }, '', url);
  else window.history.replaceState({ ...s, couches: debut ? [] : a.couches || [], pas }, '', url);
}

// Le rang de l'écran affiché (sans les fenêtres ouvertes par-dessus), et le retour droit à cet écran, quel que soit le chemin fait depuis.
export const rang = () => (etat().pas || 0) - (etat().couches || []).filter(Number.isInteger).length;
export function revenirA(pas) { window.history.go(Math.min(-1, pas - (etat().pas || 0))); }

// Revenir de n étapes sans que la page change d'elle-même.
export function revenir(n) { ignorer = Date.now() + 1500; window.history.go(-n); }
export function quandRevenu(f) { revenu = f; return () => { if (revenu === f) revenu = null; }; }
