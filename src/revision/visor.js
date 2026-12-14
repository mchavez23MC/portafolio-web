import { $, $$ } from '../dom.js';

export function crearVisor(cambiar) {
  const abrir = document.createElement('button');
  abrir.className = 'abrir-retrato';
  abrir.type = 'button';
  abrir.title = 'Ampliar personaje 3D';
  abrir.setAttribute('aria-label', abrir.title);
  abrir.setAttribute('aria-haspopup', 'dialog');
  const canvas = document.createElement('canvas');
  canvas.className = 'personaje';
  canvas.setAttribute('aria-hidden', 'true');
  abrir.append(canvas);
  $('.headline').append(abrir);

  const visor = document.createElement('dialog');
  visor.setAttribute('aria-label', 'Personaje 3D de Mateo Chávez');
  visor.className = 'visor';
  visor.innerHTML = `
    <button class="close" type="button" aria-label="Cerrar vista ampliada" autofocus>
      <svg aria-hidden="true" class="icon"><use href="#ico-x"/></svg>
    </button>
    <p class="eyebrow">Mateo Chávez</p>
    <div class="detalle-3d"></div>
    <div class="atuendos" role="group" aria-label="Vestuario">
      <button type="button" data-ropa="personaje">Saco grafito</button>
      <button type="button" data-ropa="sudadera">Sudadera arena</button>
    </div>`;
  document.body.append(visor);
  const opciones = $$('[data-ropa]', visor);
  for (const opcion of opciones) opcion.onclick = () => cambiar(opcion.dataset.ropa);
  abrir.onclick = () => {
    $('.detalle-3d', visor).append(canvas);
    visor.showModal();
  };
  $('.close', visor).onclick = () => visor.close();
  visor.onclick = (e) => {
    if (e.target === visor) visor.close();
  };
  visor.onclose = () => abrir.append(canvas);

  const cargar = import('./personaje.js').then(({ crearPersonaje }) => crearPersonaje(canvas));
  return (estilo) => {
    abrir.hidden = !estilo;
    if (!estilo) return;
    for (const opcion of opciones)
      opcion.setAttribute('aria-pressed', String(opcion.dataset.ropa === estilo));
    cargar.then((vestir) => vestir(estilo));
  };
}
