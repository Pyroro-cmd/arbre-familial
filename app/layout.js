import { Young_Serif, Hanken_Grotesk, IM_Fell_English } from 'next/font/google';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';

const display = Young_Serif({ subsets: ['latin'], weight: '400', variable: '--font-display', display: 'swap' });
const old = IM_Fell_English({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-old', display: 'swap' });
const ui = Hanken_Grotesk({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-ui', display: 'swap' });

export const metadata = {
  title: 'Carole & Olivier, arbre des familles van Hille et Certain',
  description: "Arbre généalogique interactif de Carole van Hille et Olivier Certain : roue, carte des lieux, lignées et récits.",
  // Site familial : partagé par lien, jamais listé par les moteurs de recherche (décision du 10 décembre 2026).
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#E6EBF1' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${display.variable} ${ui.variable} ${old.variable}`}>
      <body>{children}</body>
    </html>
  );
}
