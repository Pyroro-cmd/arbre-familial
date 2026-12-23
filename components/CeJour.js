'use client';
// « Ce jour-là » : qui est né ou mort à la date du jour. court : une seule ligne, à côté de la roue.
import { useMemo } from 'react';
import { ceJour, jourEcrit, phrase } from '@/lib/cejour';
import { relation } from '@/lib/model';
import { shortName } from '@/lib/names';
import Rond from './Rond';

export default function CeJour({ model, onOpen, court = false }) {
  const jour = useMemo(() => ceJour(model), [model]);
  if (!jour) return null;
  const P = model.P;
  const { date, jourMeme, faits } = jour;
  if (court) {
    const x = faits[0];
    return (
      <button className="cejour-court" onClick={() => onOpen(x.id)}>
        <small>{jourMeme ? `Ce jour-là, un ${jourEcrit(date)}` : `Bientôt, le ${jourEcrit(date)}`}</small>
        <span>{shortName(P, x.id)} {phrase(P, x, date).split(',')[0]}{faits.length > 1 ? ` (et ${faits.length - 1} autre${faits.length > 2 ? 's' : ''})` : ''}</span>
      </button>
    );
  }
  return (
    <section className="cejour">
      <h3>{jourMeme ? `Ce jour-là, un ${jourEcrit(date)}` : `Prochaine date : le ${jourEcrit(date)}`}</h3>
      <ul>
        {faits.map((x) => {
          const lien = relation(model, x.id).text;
          return (
            <li key={x.id + x.quoi}>
              <button onClick={() => onOpen(x.id)}>
                <Rond p={P[x.id]} />
                <span><strong>{P[x.id].n}</strong> {phrase(P, x, date)}.{lien && <small>{lien}</small>}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
