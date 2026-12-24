import { Figtree } from 'next/font/google';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';

// une seule police, pour les titres comme pour le texte : la graisse et la taille font la différence
const ui = Figtree({ subsets: ['latin', 'latin-ext'], variable: '--font-ui', display: 'swap' });

export const metadata = {
  title: 'Carole & Olivier, arbre des familles van Hille et Certain',
  description: "Arbre généalogique interactif de Carole van Hille et Olivier Certain : roue, carte des lieux, lignées et anecdotes.",
  // Site familial : partagé par lien, jamais listé par les moteurs de recherche (décision du 10 décembre 2026).
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#FFFFFF' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={ui.variable}>
      <body>{children}</body>
    </html>
  );
}
