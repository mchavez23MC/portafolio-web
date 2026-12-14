import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';
import { empleos, areas } from '../src/contenido/perfil.js';
import { borrador } from '../src/contenido/borrador.js';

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
    process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find(existsSync);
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
  page.setDefaultTimeout(5000);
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
    assert.equal(await page.locator('.intro').textContent(), borrador.portada);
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
    assert.equal(await page.locator('#quick').getAttribute('data-formato'), 'tabla');
    assert.equal(await page.locator('.ampliacion:visible').count(), empleos.length);
    assert.equal(await page.locator('.fila button:visible').count(), 0);
    for (const { id, etiquetas } of empleos) {
      const panel = page.locator('#mas-' + id);
      assert.deepEqual(await panel.locator('li').allTextContents(), etiquetas);
      assert((await panel.textContent()).includes(borrador.fichas[id].detalle));
      assert.equal(
        await page.locator('#' + id + ' .detalle').textContent(),
        borrador.experiencia[id].detalle,
      );
      assert.notEqual(borrador.fichas[id].detalle, borrador.experiencia[id].detalle);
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
test('La portada limpia oculta la frase y el comparador solo se incluye en desarrollo', async () => {
  const page = await abrir(830, 640, '?comparar&portada=personaje');
  assert(await page.locator('.intro').isHidden());
  if (produccion) {
    assert.equal(await page.locator('.tonos, .personaje').count(), 0);
  } else {
    await page.waitForSelector('.personaje[width]');
    for (const modo of ['breve', 'especialidades', 'limpia']) {
      await page.selectOption('[name=portada]', modo);
      assert.equal(await page.locator('.intro').isVisible(), modo !== 'limpia');
      assert(await page.locator('.personaje').isHidden());
    }
    await page.selectOption('[name=tono]', 'proceso');
    assert.match(await page.locator('#banco .principal').textContent(), /Cada propuesta/);
    await page.selectOption('[name=tono]', 'equipo');
    assert.match(await page.locator('#banco .principal').textContent(), /evaluamos/);
  }
  await page.close();
});
if (!produccion) {
  test('El visor cambia de vestuario y devuelve el mismo personaje a la portada', async () => {
    const page = await abrir(390, 844, '?comparar&portada=personaje');
    await page.waitForSelector('.abrir-retrato .personaje[data-estilo="personaje"]');
    await page.getByRole('button', { name: 'Ampliar personaje 3D' }).click();
    const visor = page.locator('.visor');
    assert(await visor.isVisible());
    await visor.getByRole('button', { name: 'Sudadera arena' }).click();
    await page.waitForSelector('.visor .personaje[data-estilo="sudadera"]');
    assert.equal(await page.locator('[name=portada]').inputValue(), 'sudadera');
    assert.equal(new URL(page.url()).searchParams.get('portada'), 'sudadera');
    assert.equal(await page.locator('.personaje').count(), 1);
    await page.keyboard.press('Escape');
    await page.waitForSelector('.abrir-retrato .personaje[data-estilo="sudadera"]');
    await page.selectOption('[name=portada]', 'personaje');
    await page.waitForSelector('.abrir-retrato .personaje[data-estilo="personaje"]');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390);
    await page.close();
  });
  test('Funciones ampliadas añade contexto solo en el recorrido', async () => {
    const page = await abrir(1280, 800, '?comparar&tono=ampliadas#banco');
    const leer = () => page.locator('.story p').allTextContents();
    const largas = await leer();
    await page.locator('#quick-button').click();
    assert.equal(await page.locator('.ampliacion:visible').count(), empleos.length);
    const fichas = await page.locator('.ampliacion p').allTextContents();
    await page.selectOption('[name=tono]', 'funciones');
    assert.deepEqual(await page.locator('.ampliacion p').allTextContents(), fichas);
    await page.locator('#tour-button').click();
    const cortas = await leer();
    for (let i = 0; i < empleos.length; i++) {
      const palabras = (parrafos) =>
        parrafos
          .slice(i * 2, i * 2 + 2)
          .join(' ')
          .split(' ').length;
      assert(palabras(largas) > palabras(cortas));
      assert(palabras(largas) <= 55);
    }
    await page.close();
  });
  for (const ancho of [320, 680, 1280]) {
    test('Resumen ampliable y por puesto a ' + ancho + ' px', async () => {
      const page = await abrir(ancho, 800, '?comparar&vista=ampliable#resumen');
      const botones = page.locator('.fila button');
      assert.equal(await botones.count(), empleos.length);
      await botones.first().click();
      assert(await page.locator('#mas-banco').isVisible());
      await page.selectOption('[name=tono]', 'proceso');
      assert.match(await page.locator('#mas-banco p').textContent(), /Cada propuesta/);
      await botones.first().click();
      assert(await page.locator('#mas-banco').isHidden());
      for (const modo of ['tabla', 'esencial', 'ampliable']) {
        await page.selectOption('[name=vista]', modo);
        assert.equal(
          await page.locator('.ampliacion:visible').count(),
          modo === 'tabla' ? empleos.length : 0,
        );
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), ancho);
      }
      await page.locator('.quick-jobs a').first().click();
      assert(page.url().endsWith('#banco'));
      await page.selectOption('[name=portada]', 'breve');
      assert(page.url().endsWith('#inicio'));
      await page.close();
    });
  }
}
