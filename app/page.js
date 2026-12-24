import { preload } from 'react-dom';
import App from '@/components/App';
export default function Page() {
  // le téléphone commence à charger les données tout de suite, sans attendre le code du site
  preload('/api/arbre', { as: 'fetch', crossOrigin: 'anonymous' });
  return <App />;
}
