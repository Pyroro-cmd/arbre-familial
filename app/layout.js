import { Besley, Libre_Franklin } from 'next/font/google';
import 'maplibre-gl/dist/maplibre-gl.css';
import './globals.css';

const display = Besley({ subsets: ['latin'], variable: '--font-display', display: 'swap' });
const ui = Libre_Franklin({ subsets: ['latin'], weight: ['400', '500', '600', '700'], variable: '--font-ui', display: 'swap' });

export const metadata = {
  title: 'Carole & Olivier, arbre des familles van Hille et Certain',
  description: "Arbre généalogique interactif de Carole van Hille et Olivier Certain : roue, carte des lieux, lignées et récits.",
  // Site familial : partagé par lien, jamais listé par les moteurs de recherche (décision du 10 décembre 2026).
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false, noimageindex: true } },
};
export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#1E4636' };

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${display.variable} ${ui.variable}`}>
      <body>{children}</body>
    </html>
  );
}
