import { defineConfig } from 'vite';

const pagesPath = process.env.PORTAFOLIO_BASE?.replace(/\/+$/, '') ?? '';

export default defineConfig({
  base: pagesPath + '/',
});
