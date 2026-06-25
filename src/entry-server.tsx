import { type RenderToPipeableStreamOptions, renderToPipeableStream } from 'react-dom/server';
import Router from './Router';
import DarkModeProvider from './Provider/DarkModeProvider';
import { TranslationProvider } from './Provider/TranslationProvider';
import Layout from './components/Layout';

export { getPageMeta, renderHeadHtml } from './meta';

export function render(url: string, _ssrManifest?: string, options?: RenderToPipeableStreamOptions) {
  const stream = renderToPipeableStream(
    <DarkModeProvider>
      <TranslationProvider>
        <Layout >
          <Router url={url} />
        </Layout>
      </TranslationProvider>
    </DarkModeProvider>,
    {
      ...options,
      onShellReady() {
        console.log('Rendu côté serveur terminé pour l\'URL : ' + url);
        options?.onShellReady?.();
      },
      onError(error) {
        console.error('Erreur pendant le rendu côté serveur : ', error);
        options?.onError?.(error, { componentStack: '' });
      }
    }
  );
  return stream;
}
