// Genera la alternativa animada para navegadores sin WebGL.
import { writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const server = await createServer({
  server: { host: '127.0.0.1', port: 0, hmr: false },
  cacheDir: 'node_modules/.vite-fotogramas',
});
const executablePath =
  process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
const browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
try {
  await server.listen();
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.goto(server.resolvedUrls.local[0]);
  for (const nombre of ['capas', 'grafito']) {
    const webp = await page.evaluate(async (esCorte) => {
      const { escena } = await import('/src/animaciones/personaje/personaje.js');
      const canvas = document.createElement('canvas');
      const render = escena(
        canvas,
        canvas.getContext('webgl2', {
          alpha: true,
          antialias: true,
          preserveDrawingBuffer: true,
        }),
      );
      const atlas = document.createElement('canvas');
      // Zona de 260 × 300 dentro del encuadre de 390 × 300.
      const y = esCorte ? 0 : 156,
        h = esCorte ? 156 : 144,
        w = 260;
      atlas.width = 10 * w;
      atlas.height = 10 * h;
      const ctx = atlas.getContext('2d');
      ctx.imageSmoothingQuality = 'high';
      for (let i = 0; i < 100; i++) {
        render(i * 0.05);
        ctx.drawImage(
          canvas,
          65 * 1.6,
          y * 1.6,
          w * 1.6,
          h * 1.6,
          w * (i % 10),
          h * Math.floor(i / 10),
          w,
          h,
        );
      }
      return atlas.toDataURL('image/webp', 0.94).split(',')[1];
    }, nombre === 'capas');
    await writeFile(
      'src/animaciones/personaje/frames/' + nombre + '.webp',
      Buffer.from(webp, 'base64'),
    );
    console.log('Generados 100 fotogramas de ' + nombre);
  }
} finally {
  await browser.close();
  await server.close();
}
