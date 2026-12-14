import './comparador.css';
import { crearVisor } from './visor.js';
import { $, tour, quick } from '../dom.js';
import { mostrarTextos } from '../presentacion.js';
import { alternativas, portadas } from './alternativas.js';
import { prepararResumen } from './resumen.js';

const opciones = {
  tono: [
    'Redacción',
    {
      ampliadas: 'Funciones ampliadas',
      funciones: 'Funciones breves',
      proceso: 'Proceso',
      equipo: 'En equipo',
    },
  ],
  portada: [
    'Portada',
    {
      sudadera: 'Círculo',
      lateral: 'Lateral',
      arco: 'Arco',
      anterior: 'Anterior',
      personaje: 'Saco grafito',
      limpia: 'Sin frase',
      especialidades: 'Áreas',
      breve: 'Frase breve',
    },
  ],
  vista: ['Vista rápida', { tabla: 'Por puesto', ampliable: 'Ampliable', esencial: 'Original' }],
};

export function iniciarComparador() {
  const parametros = new URLSearchParams(location.search);
  const barra = document.createElement('div');
  barra.className = 'tonos';
  barra.setAttribute('aria-label', 'Propuestas del portafolio');
  barra.setAttribute('role', 'group');
  const resumen = prepararResumen();
  const estado = {};
  let personaje;

  function actualizar() {
    const { tono, portada, vista } = estado;
    const textos = alternativas[tono];
    mostrarTextos({ ...textos, portada: portadas[portada] });
    resumen(vista);
    const composiciones = {
      sudadera: 'circulo',
      personaje: 'circulo',
      lateral: 'lateral',
      arco: 'arco',
      anterior: 'anterior',
    };
    const diseno = composiciones[portada];
    const cabecera = $('.headline');
    if (diseno) cabecera.dataset.diseno = diseno;
    else delete cabecera.dataset.diseno;
    $('.retrato').hidden = !diseno;
    if (diseno && !personaje) {
      personaje = crearVisor((valor) => {
        const select = $('[name=portada]', barra);
        select.value = valor;
        elegir('portada', valor);
      });
    }
    personaje?.(diseno ? (portada === 'personaje' ? 'personaje' : 'sudadera') : null);
    window.dispatchEvent(new Event('resize'));
  }

  function elegir(clave, valor) {
    const seccion = document
      .elementFromPoint(innerWidth / 2, innerHeight / 2)
      ?.closest('.scene,.chapter');
    const antes = seccion?.getBoundingClientRect().top;
    estado[clave] = valor;
    actualizar();
    const url = new URL(location.href);
    url.searchParams.set(clave, valor);
    const destino =
      clave === 'portada'
        ? 'inicio'
        : clave === 'vista'
          ? 'resumen'
          : tour.hidden
            ? 'resumen'
            : seccion && seccion.id !== 'formacion'
              ? null
              : 'banco';
    if (destino) url.hash = destino;
    history.replaceState(null, '', url);
    if (destino && !$('.visor[open]')) window.dispatchEvent(new Event('hashchange'));
    else if (!destino && seccion)
      window.scrollBy({ top: seccion.getBoundingClientRect().top - antes, behavior: 'instant' });
    if (clave === 'vista') quick.scrollIntoView({ block: 'start', behavior: 'instant' });
  }

  for (const [clave, [titulo, valores]] of Object.entries(opciones)) {
    const label = document.createElement('label');
    const select = document.createElement('select');
    label.textContent = titulo;
    select.name = clave;
    for (const [valor, nombre] of Object.entries(valores)) {
      const etiqueta =
        innerWidth < 510
          ? nombre
              .replace('Funciones ampliadas', 'Ampliadas')
              .replace('Funciones breves', 'Breves')
              .replace('Saco grafito', 'Saco')
          : nombre;
      select.add(new Option(etiqueta, valor));
    }
    const inicial = parametros.get(clave);
    if (Object.hasOwn(valores, inicial)) select.value = inicial;
    estado[clave] = select.value;
    select.onchange = () => elegir(clave, select.value);
    label.append(select);
    barra.append(label);
  }
  $('.topbar').prepend(barra);
  document.documentElement.classList.add('comparando');
  actualizar();
}
