import { defineConfig } from 'astro/config';
import dados from './src/site.json' with { type: 'json' };

export default defineConfig({
  site: dados.url,
  trailingSlash: 'always',
  i18n: { locales: ['pt', 'en'], defaultLocale: 'pt' },
  build: { inlineStylesheets: 'always' }, // o CSS vai dentro da página: a primeira pintura não espera um segundo pedido
  compressHTML: true, // o padrão do Astro 7 ("jsx") apaga o espaço entre palavras em negrito, links e trechos vizinhos
  devToolbar: { enabled: false },
});
