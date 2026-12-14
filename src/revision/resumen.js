import { $, quick } from '../dom.js';
import { empleos } from '../contenido/perfil.js';
import './resumen.css';

// Se conservan los enlaces y los datos de la Vista rápida original.
export function prepararResumen() {
  const filas = empleos.map(({ empresa, id }) => {
    const panel = $('#mas-' + id);
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.setAttribute('aria-controls', 'mas-' + id);
    panel.before(boton);
    function abrir(abierto) {
      boton.setAttribute('aria-expanded', String(abierto));
      boton.setAttribute(
        'aria-label',
        (abierto ? 'Ocultar detalles de ' : 'Mostrar detalles de ') + empresa,
      );
      panel.hidden = !abierto;
    }
    boton.onclick = () => abrir(panel.hidden);
    abrir(quick.dataset.formato === 'tabla');
    return { boton, abrir };
  });
  return (formato) => {
    const cambio = quick.dataset.formato !== formato;
    quick.dataset.formato = formato;
    for (const { boton, abrir } of filas) {
      boton.hidden = formato !== 'ampliable';
      if (cambio) abrir(formato === 'tabla');
    }
  };
}
