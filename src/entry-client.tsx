import './index.css';
import ReactDOM from 'react-dom/client';
import Router from './Router';
import DarkModeProvider from './Provider/DarkModeProvider.tsx';
import { TranslationProvider } from './Provider/TranslationProvider';
import Layout from './components/Layout';

console.log('Hydratation côté client en cours...');

ReactDOM.hydrateRoot(
  document.getElementById('root') as HTMLElement,
  <DarkModeProvider>
    <TranslationProvider>
      <Layout >
        <Router />
      </Layout>
    </TranslationProvider>
  </DarkModeProvider >
);

console.log('Hydratation côté client terminée !');
