import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer, preview } from 'vite';
import { empleos, areas } from '../src/contenido/perfil.js';
import { textos } from '../src/contenido/textos.js';
import { proyectos } from '../src/contenido/proyectos.js';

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
  await page.waitForSelector('html:not(.cargando) .project-tile', { state: 'attached' });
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

for (const [ancho, alto] of [
  [1366, 800],
  [390, 844],
  [320, 700],
]) {
  test('Galería, fichas y enlaces a ' + ancho + ' px', async () => {
    const page = await abrir(ancho, alto, '?proyecto=mattheme#proyectos');
    const sinDesborde = async () =>
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), ancho);
    assert.equal(await page.locator('.project-tile').count(), proyectos.length);
    assert.equal(await page.locator('[data-open][aria-current]').getAttribute('data-open'), '1');
    await sinDesborde();
    const primera = page.locator('[data-open="0"]');
    await primera.click();
    const dialogo = page.locator('.focus-dialog');
    assert.equal(await dialogo.locator('h2').innerText(), 'Codix by Mat.');
    assert.equal(await dialogo.locator('[data-slide]').count(), 3);
    assert.equal(await dialogo.locator('a').count(), 0);
    assert.equal(await dialogo.evaluate((d) => d.getAnimations({ subtree: true }).length), 0);
    await page.keyboard.press('ArrowLeft');
    assert.match(await dialogo.locator('.focus-art').textContent(), /Terminal/);
    await dialogo.locator('[data-step="1"]').click();
    assert.match(await dialogo.locator('.focus-art').textContent(), /Qué cambió/);
    await dialogo.locator('[data-slide="1"]').click();
    assert.match(await dialogo.locator('.focus-art').textContent(), /Sesiones recientes/);
    await page.keyboard.press('Escape');
    assert(await primera.evaluate((b) => b === document.activeElement));
    await primera.click();
    await dialogo.locator('[data-jump="-1"]').click();
    assert.equal(await dialogo.locator('h2').innerText(), proyectos.at(-1).nombre + '.');
    for (const p of proyectos) {
      await dialogo.locator('[data-jump="1"]').click();
      assert.equal(await dialogo.locator('h2').innerText(), p.nombre + '.');
      assert.equal(new URL(page.url()).searchParams.get('proyecto'), p.id);
      assert(
        await dialogo.locator('.focus-panel').evaluate((p) => p.scrollWidth === p.clientWidth),
      );
      if (p.repo)
        assert.equal(
          await dialogo.locator('.project-actions a').first().getAttribute('href'),
          'https://github.com/' + p.repo,
        );
      await sinDesborde();
    }
    await page.keyboard.press('Escape');
    await page.locator('#quick-button').click();
    await page.locator('#quick a[href="#proyectos"]').click();
    assert.equal(
      await page.locator('[data-open][aria-current]').innerText(),
      proyectos.at(-1).nombre,
    );
    assert(
      Math.abs(
        (await page.locator('#proyectos').boundingBox()).y -
          (await page.locator('.topbar').boundingBox()).height,
      ) < 2,
    );
    await page.close();
  });
}

test('La galería abre los siete proyectos con tres láminas distintas y recupera la posición', async () => {
  const page = await abrir(390, 844, '#proyectos');
  const tarjeta = page.locator('[data-open="0"]');
  assert(await tarjeta.isVisible());
  await tarjeta.click();
  const scroll = await page.evaluate(() => scrollY);
  const dialogo = page.locator('.focus-dialog');
  for (const proyecto of proyectos) {
    assert.equal(await dialogo.locator('h2').innerText(), proyecto.nombre + '.');
    assert(await dialogo.locator('.focus-panel').evaluate((p) => p.scrollWidth === p.clientWidth));
    const dibujos = new Set();
    for (const v of proyecto.vistas) {
      dibujos.add(await dialogo.locator('.focus-art .project-drawing').innerHTML());
      assert.equal(await dialogo.locator('.focus-caption span').innerText(), v.detalle);
      await page.keyboard.press('ArrowRight');
    }
    assert.equal(dibujos.size, 3);
    await dialogo.locator('[data-jump="1"]').click();
  }
  await dialogo.locator('.focus-close').click();
  assert.equal(await dialogo.count(), 0);
  assert.equal(await page.evaluate(() => scrollY), scroll);
  assert(await tarjeta.evaluate((b) => b === document.activeElement));
  await page.close();
});

test('La galería está quieta y la ficha se amplía desde la tarjeta', async () => {
  const page = await abrir(1280, 800, '#proyectos');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  assert.equal(
    await page.locator('.galeria').evaluate((g) => g.getAnimations({ subtree: true }).length),
    0,
  );
  await page.locator('[data-open="0"]').click();
  const panel = page.locator('.focus-panel');
  assert(
    await panel.evaluate((p) =>
      p.getAnimations().some((a) => a.effect.getKeyframes()[0].transform.includes('scale')),
    ),
  );
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'detached' });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('[data-open="0"]').click();
  assert.equal(await panel.evaluate((p) => p.getAnimations().length), 0);
  await page.mouse.click(8, 8);
  assert.equal(await page.locator('.focus-dialog').count(), 0);
  await page.close();
});

test('El recorrido conserva la posición que deja la rueda en ambas direcciones', async () => {
  const page = await abrir(1366, 800);
  for (const delta of [240, -120]) {
    const destino = (await page.evaluate(() => scrollY)) + delta;
    await page.mouse.wheel(0, delta);
    await page.waitForFunction((y) => scrollY === y, destino);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => scrollY), destino);
  }
  await page.close();
});

test('Las secciones largas, Vista rápida y los diálogos permiten leer sin saltos', async () => {
  const page = await abrir(390, 844, '#experiencia');
  async function desplazarLibre() {
    const inicio = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 120);
    await page.waitForFunction((y) => scrollY > y, inicio);
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => scrollY), inicio + 120);
  }
  await desplazarLibre();
  await page.locator('#quick-button').click();
  await desplazarLibre();
  await page.locator('#quick a[href="#proyectos"]').click();
  await page.locator('[data-open="0"]').click();
  const antes = await page.evaluate(() => scrollY);
  await page.mouse.move(160, 400);
  await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => document.querySelector('.focus-panel').scrollTop > 0);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => scrollY), antes);
  await page.close();
});

test('La ficha se cierra al primer toque tras deslizar una vista', async () => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  try {
    await page.goto(vite.resolvedUrls.local[0] + '#proyectos');
    await page.locator('[data-open="0"]').tap();
    const art = await page.locator('.focus-art').boundingBox();
    const sesion = await page.context().newCDPSession(page);
    const tocar = (type, posicion) =>
      sesion.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [{ x: art.x + posicion * art.width, y: art.y + art.height / 2 }],
      });
    await tocar('touchStart', 0.75);
    for (let i = 7; i > 1; i--) await tocar('touchMove', i / 10);
    await tocar('touchEnd');
    assert.equal(await page.locator('[data-slide="1"]').getAttribute('aria-pressed'), 'true');
    await page.locator('.focus-close').tap();
    await page.locator('.focus-dialog').waitFor({ state: 'detached', timeout: 3000 });
  } finally {
    await page.close();
  }
});

test(
  'La carga muestra la portada, permite recorrer los bloques provisionales y libera el contenido antes del 3D',
  { skip: !produccion },
  async () => {
    const page = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const retener = () => Promise.withResolvers();
    const css = retener(),
      codigo = retener(),
      escena = retener();
    try {
      await page.route('**/*.css', async (ruta) => {
        await css.promise;
        await ruta.continue();
      });
      await page.route('**/index-*.js', async (ruta) => {
        await codigo.promise;
        await ruta.continue();
      });
      await page.route('**/three.module-*.js', async (ruta) => {
        await escena.promise;
        await ruta.continue();
      });
      await page.goto(vite.resolvedUrls.local[0], { waitUntil: 'commit' });
      await page.locator('#arranque').waitFor();
      assert.equal(await page.locator('main').isVisible(), false);
      for (const enlace of await page.locator('.topbar .logo, .hero a').all()) {
        assert.equal(
          await enlace.evaluate((el) => getComputedStyle(el).color),
          'rgb(251, 246, 239)',
        );
      }
      css.resolve();
      await page.waitForSelector('html.estilos-listos');
      await page.mouse.wheel(0, 220);
      await page.waitForFunction(() => scrollY >= 200);
      codigo.resolve();
      await page.locator('[data-open="0"]').waitFor({ state: 'attached' });
      assert.equal(await page.locator('#arranque').isVisible(), false);
      await page.locator('[data-open="0"]').click();
      assert.equal(await page.locator('.focus-dialog h2').innerText(), 'Codix by Mat.');
    } finally {
      css.resolve();
      codigo.resolve();
      escena.resolve();
      await page.close();
    }
  },
);

test('El selector conserva la sección y traduce el contenido y las fichas en inglés', async () => {
  const page = await abrir(320, 700, '#proyectos');
  try {
    const base = vite.resolvedUrls.local[0];
    await page.getByRole('link', { name: 'English' }).click();
    await page.waitForSelector('html[lang="en"] .language-switch:not([hidden])');
    assert.equal(new URL(page.url()).searchParams.get('lang'), 'en');
    assert.equal(new URL(page.url()).hash, '#proyectos');
    assert.equal(await page.title(), 'Mateo Chávez · Software Developer');
    assert.equal(await page.locator('#projects-title').innerText(), 'Projects');
    assert.equal(await page.locator('#banco h4').innerText(), 'Products and Innovation Intern');
    assert.match(
      await page.locator('#focus-server .case p').textContent(),
      /Design REST operations/,
    );
    assert.match(await page.locator('.degree h3').textContent(), /Computer Engineering/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320);
    await page.getByRole('button', { name: 'View details for Codix by Mat' }).click();
    const ficha = page.getByRole('dialog', { name: 'Codix by Mat.' });
    assert.match(await ficha.locator('.focus-art').textContent(), /What changed on the site/);
    await ficha.getByRole('button', { name: 'Show Sessions' }).click();
    assert.match(await ficha.locator('.focus-art').textContent(), /Recent sessions/);
    await ficha.getByRole('button', { name: 'Close project details' }).click();
    await page.goto(base + '#resumen');
    await page.getByRole('button', { name: 'Overview' }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'en');
    assert.match(await page.locator('.quick-jobs h2').textContent(), /Experience/);
    await page.getByRole('link', { name: 'Español' }).click();
    await page.getByRole('button', { name: 'Vista rápida' }).waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'), 'es');
    assert.equal(new URL(page.url()).hash, '#resumen');
  } finally {
    await page.close();
  }
});

test('El cambio de idioma conserva la lectura tras salir manualmente de Proyectos', async () => {
  const page = await abrir(390, 844, '#proyectos');
  try {
    const antes = await page.locator('#mdc').evaluate((el) => {
      window.scrollBy(0, el.getBoundingClientRect().top + 120);
      return el.getBoundingClientRect().top;
    });
    await page.getByRole('link', { name: 'English' }).click();
    await page.getByRole('link', { name: 'Español' }).waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert(Math.abs((await page.locator('#mdc').boundingBox()).y - antes) < 3);
    await page.evaluate(() => scrollTo(0, 0));
    await page.getByRole('link', { name: 'Español' }).click();
    await page.getByRole('link', { name: 'English' }).waitFor();
    assert.equal(await page.evaluate(() => scrollY), 0);
  } finally {
    await page.close();
  }
});
