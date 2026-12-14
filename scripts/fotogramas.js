// Genera la alternativa sin WebGL desde la animación de Three.js.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({ server: { host: '127.0.0.1', port: 0, hmr: false } });
const executablePath =
  process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
try {
  await server.listen();
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto(server.resolvedUrls.local[0]);
  for (const estilo of ['personaje', 'sudadera']) {
    const webp = await page.evaluate(async (estilo) => {
      const { escena } = await import('/src/revision/personaje.js');
      const canvas = document.createElement('canvas');
      const render = escena(
        canvas,
        canvas.getContext('webgl2', { alpha: true, antialias: true, preserveDrawingBuffer: true }),
      );
      const atlas = document.createElement('canvas');
      atlas.width = 3900;
      atlas.height = 3000;
      const ctx = atlas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      for (let i = 0; i < 100; i++) {
        render(i * 0.05, estilo);
        ctx.drawImage(canvas, 390 * (i % 10), 300 * Math.floor(i / 10), 390, 300);
      }
      return atlas.toDataURL('image/webp', 0.9).split(',')[1];
    }, estilo);
    const archivo = estilo === 'personaje' ? 'figura' : 'sudadera';
    await writeFile('src/revision/' + archivo + '.webp', Buffer.from(webp, 'base64'));
    console.log('Generados 100 fotogramas de ' + estilo);
  }
} finally {
  await browser.close();
  await server.close();
}
