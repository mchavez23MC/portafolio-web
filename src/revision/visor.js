import { $, $$ } from '../dom.js';
import { colores, predeterminado } from './paleta.js';

export function crearVisor(cambiar) {
  const abrir = document.createElement('button');
  abrir.className = 'retrato abrir-retrato';
  abrir.type = 'button';
  abrir.title = 'Ampliar personaje 3D';
  abrir.setAttribute('aria-label', abrir.title);
  abrir.setAttribute('aria-haspopup', 'dialog');
  const canvas = $('.retrato canvas');
  canvas.className = 'personaje';
  canvas.setAttribute('aria-hidden', 'true');
  abrir.append(canvas);
  $('.retrato').replaceWith(abrir);

  const visor = document.createElement('dialog');
  visor.setAttribute('aria-label', 'Personaje 3D de Mateo Chávez');
  visor.className = 'visor';
  visor.innerHTML = `
    <button class="close" type="button" aria-label="Cerrar vista ampliada" autofocus>
      <svg aria-hidden="true" class="icon"><use href="#ico-x"/></svg>
    </button>
    <p class="eyebrow">Mateo Chávez</p>
    <div class="detalle-3d"></div>
    <div class="ajustes-retrato">
      <div class="atuendos" role="group" aria-label="Peinado">
        <button type="button" data-corte="anterior">Anterior</button>
        <button type="button" data-corte="capas">Clásico en capas</button>
      </div>
      <div class="prendas" role="group" aria-label="Vestuario">
        <button type="button" data-ropa="sudadera">Sudadera</button>
        <button type="button" data-ropa="personaje">Saco grafito</button>
      </div>
      <div class="muestras" role="group" aria-label="Color de la sudadera"></div>
      <output aria-live="polite"></output>
    </div>`;
  document.body.append(visor);
  const opciones = $$('[data-ropa]', visor);
  for (const opcion of opciones) opcion.onclick = () => cambiar(opcion.dataset.ropa);
  const muestras = $('.muestras', visor);
  const params = new URLSearchParams(location.search);
  let corte = params.get('corte') === 'anterior' ? 'anterior' : 'capas';
  let color = Object.hasOwn(colores, params.get('color')) ? params.get('color') : predeterminado;
  let prenda;
  const variantes = import.meta.glob('./frames/*.webp', {
    eager: true,
    query: '?url',
    import: 'default',
  });
  const cargar = import('./personaje.js').then(({ crearPersonaje }) =>
    crearPersonaje(canvas, variantes),
  );

  function actualizar() {
    for (const boton of opciones)
      boton.setAttribute('aria-pressed', String(boton.dataset.ropa === prenda));
    for (const boton of $$('[data-corte]', visor))
      boton.setAttribute('aria-pressed', String(boton.dataset.corte === corte));
    for (const boton of $$('[data-color]', visor))
      boton.setAttribute('aria-pressed', String(boton.dataset.color === color));
    muestras.hidden = prenda !== 'sudadera';
    const etiqueta = $('output', visor);
    etiqueta.hidden = muestras.hidden;
    etiqueta.textContent = colores[color].nombre;
    cargar.then((vestir) => vestir(prenda, corte, color));
  }
  function guardar() {
    const url = new URL(location.href);
    url.searchParams.set('corte', corte);
    url.searchParams.set('color', color);
    history.replaceState(null, '', url);
    actualizar();
  }
  for (const boton of $$('[data-corte]', visor))
    boton.onclick = () => {
      corte = boton.dataset.corte;
      guardar();
    };
  for (const [clave, { nombre, tela }] of Object.entries(colores)) {
    const muestra = document.createElement('button');
    muestra.type = 'button';
    muestra.dataset.color = clave;
    muestra.style.setProperty('--tela', tela);
    muestra.title = nombre;
    muestra.setAttribute('aria-label', nombre);
    muestra.onclick = () => {
      color = clave;
      guardar();
    };
    muestras.append(muestra);
  }
  abrir.onclick = () => {
    $('.detalle-3d', visor).append(canvas);
    visor.showModal();
    canvas.dispatchEvent(new Event('ampliar'));
  };
  $('.close', visor).onclick = () => visor.close();
  visor.onclick = (e) => {
    if (e.target === visor) visor.close();
  };
  visor.onclose = () => {
    abrir.append(canvas);
    canvas.dispatchEvent(new Event('ampliar'));
  };

  return (estilo) => {
    abrir.hidden = !estilo;
    if (!estilo) return;
    prenda = estilo;
    actualizar();
  };
}
