import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { recipeRedirects } from './src/lib/redirects.ts';

export default defineConfig({
  site: 'https://jfuerlinger.github.io',
  redirects: recipeRedirects(),
  i18n: {
    locales: ['de', 'en'],
    defaultLocale: 'de',
    routing: { prefixDefaultLocale: false },
  },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'de', locales: { de: 'de', en: 'en' } },
    }),
  ],
});
