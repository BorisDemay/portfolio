import { type RenderToPipeableStreamOptions, renderToPipeableStream } from 'react-dom/server';
import Router from './Router';
import DarkModeProvider, { readThemeCookie } from './Provider/DarkModeProvider';
import { TranslationProvider } from './Provider/TranslationProvider';
import Layout from './components/Layout';

export { getPageMeta, renderHeadHtml } from './meta';
export { isKnownRoute } from './routes';
export { readThemeCookie };

export function render(url: string, _ssrManifest?: string, options?: RenderToPipeableStreamOptions, cookieHeader?: string) {
  const path = url.startsWith('/') ? url : `/${url}`;
  const stream = renderToPipeableStream(
    <DarkModeProvider initialDarkMode={readThemeCookie(cookieHeader)}>
      <TranslationProvider initialPath={path.split(/[?#]/)[0]}>
        <Layout >
          <Router url={path} />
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
