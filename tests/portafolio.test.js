import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';
import { empleos, areas } from '../src/contenido/perfil.js';
import { textos } from '../src/contenido/textos.js';

let browser, vite;
const produccion = process.env.PROBAR_DIST === '1';
const errores = [];
before(async () => {
  const config = { host: '127.0.0.1', port: 0 };
  if (produccion) {
    vite = await preview({ preview: config });
  } else {
    vite = await createServer({ server: config });
    await vite.listen();
  }
  const executablePath =
    process.env.CHROMIUM_PATH || ['/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
  browser = await chromium.launch({ executablePath, args: ['--enable-unsafe-swiftshader'] });
});
after(async () => {
  await browser?.close();
  await vite?.close();
  assert.deepEqual(errores, []);
});

async function abrir(ancho, alto, ruta = '') {
  const page = await browser.newPage({
    viewport: { width: ancho, height: alto },
    reducedMotion: 'reduce',
  });
  page.on('pageerror', (e) => errores.push(e.message));
  page.setDefaultTimeout(process.env.CI ? 15000 : 6000);
  await page.goto(vite.resolvedUrls.local[0] + ruta);
  await page.waitForSelector('#waves[data-motor]', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  return page;
}

for (const [ancho, alto] of [
  [1280, 720],
  [830, 640],
  [390, 844],
  [320, 700],
]) {
  test('Recorrido, contacto y vista rápida a ' + ancho + ' px', async () => {
    const page = await abrir(ancho, alto);
    await page.waitForSelector('.retrato canvas[data-motor]');
    const nombre = await page.locator('.nombre').boundingBox();
    const apellido = await page.locator('.apellido').boundingBox();
    const figura = await page.locator('.retrato').boundingBox();
    assert(nombre.x + nombre.width <= figura.x);
    assert(apellido.x + apellido.width <= figura.x);
    assert.equal(Math.round(nombre.x), Math.round(apellido.x));
    assert(figura.y + figura.height < (await page.locator('.index').boundingBox()).y);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), ancho);
    const pause = page.locator('.motion-toggle');
    const box = await pause.boundingBox();
    assert(box.y + box.height <= alto, 'Control de animación fuera de la portada');
    assert.equal(await page.locator('.art:disabled').count(), empleos.length);
    await page.locator('#contact-button').click();
    assert(await page.locator('dialog').isVisible());
    await page.keyboard.press('Escape');
    await page.locator('.index a').nth(1).click();
    for (const area of areas) {
      await page.locator('#choose-' + area.id).click();
      const panel = page.locator('#focus-' + area.id);
      assert(await panel.isVisible());
      assert.equal(await panel.locator('li').count(), area.temas.length);
      assert.equal(await panel.locator('a').getAttribute('href'), '#' + area.experiencia);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), ancho);
    }
    await page.locator('.case a:visible').click();
    const punto = await page.evaluate(() => scrollY);
    await page.locator('#quick-button').click();
    assert.equal(await page.locator('.ampliacion:visible').count(), empleos.length);
    assert.equal(await page.locator('.fila button:visible').count(), 0);
    for (const { id, etiquetas } of empleos) {
      const panel = page.locator('#mas-' + id);
      assert.deepEqual(await panel.locator('li').allTextContents(), etiquetas);
      assert((await panel.textContent()).includes(textos.fichas[id].detalle));
      assert.equal(
        await page.locator('#' + id + ' .detalle').textContent(),
        textos.experiencia[id].detalle,
      );
      assert.notEqual(textos.fichas[id].detalle, textos.experiencia[id].detalle);
    }
    assert.equal(await page.locator('.quick-skills p').count(), areas.length);
    assert.equal(await page.locator('.quick-jobs a').count(), empleos.length);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), ancho);
    if (ancho >= 1024) assert(await page.evaluate(() => document.body.scrollHeight <= innerHeight));
    await page.locator('#tour-button').click();
    assert(Math.abs((await page.evaluate(() => scrollY)) - punto) < 2);
    await page.locator('#quick-button').click();
    await page.locator('.quick-side a').last().click();
    assert(await page.locator('.degree').isVisible());
    assert(page.url().endsWith('#formacion'));
    await page.close();
  });
}
test('Las ilustraciones se activan y respetan el movimiento reducido', async () => {
  const page = await abrir(1080, 800, '#banco');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.waitForFunction(() =>
    document
      .querySelector('#banco svg')
      .getAnimations({ subtree: true })
      .some((a) => a.currentTime > 0),
  );
  await page.locator('#banco .art').click();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('#banco .art:disabled');
  await page.close();
});
test('El personaje y la onda funcionan sin WebGL en la ruta de publicación', async () => {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (tipo, ...opciones) {
      return tipo === 'webgl2' ? null : get.call(this, tipo, ...opciones);
    };
  });
  page.on('pageerror', (e) => errores.push(e.message));
  await page.goto(vite.resolvedUrls.local[0]);
  await page.waitForSelector('#waves[data-motor="three-canvas"]');
  await page.waitForFunction(() => {
    const figura = document.querySelector('.retrato canvas');
    const ctx = figura.getContext('2d');
    return (
      figura.dataset.motor === 'fotogramas' &&
      ctx.getImageData(195, 76, 1, 1).data[3] > 0 &&
      ctx.getImageData(195, 220, 1, 1).data[3] > 0
    );
  });
  await page.close();
});

test('El personaje se mueve y responde al control de pausa', async () => {
  const page = await abrir(1280, 720);
  const figura = page.locator('.personaje');
  await page.waitForSelector('.personaje[data-motor]');
  const captura = async () => {
    await page.waitForTimeout(250);
    return figura.screenshot();
  };
  const inicial = await captura();
  assert(inicial.equals(await captura()), 'Movimiento reducido debe mantener el personaje quieto');
  await page.locator('.motion-toggle').click();
  assert(!(await captura()).equals(await captura()), 'El personaje debe animarse');
  await page.locator('.motion-toggle').click();
  assert((await captura()).equals(await captura()), 'La pausa debe detener el personaje');
  await page.close();
});
