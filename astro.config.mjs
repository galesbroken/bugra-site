// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://bugra.site',
  trailingSlash: 'never',
  build: { format: 'file', inlineStylesheets: 'always' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
