import { defineConfig } from 'vite';

const pagesPath = process.env.PORTAFOLIO_BASE?.replace(/\/+$/, '') ?? '';

export default defineConfig({
  base: pagesPath + '/',
  plugins: [
    {
      name: 'estilos-de-arranque',
      apply: 'build',
      transformIndexHtml: {
        order: 'post',
        handler(html) {
          return html.replace(
            /<link rel="stylesheet"[^>]*>/g,
            (link) =>
              link.replace(
                'rel="stylesheet"',
                `rel="stylesheet" data-estilos media="print" fetchpriority="high" onload="this.media='all';document.documentElement.classList.add('estilos-listos')" onerror="this.dataset.error='true';document.documentElement.classList.add('carga-lenta')"`,
              ) +
              '<noscript>' +
              link +
              '</noscript>',
          );
        },
      },
    },
  ],
});
