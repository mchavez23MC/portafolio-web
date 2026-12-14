import { $, $$ } from './dom.js';
import { areas, empleos, formacion, contacto } from './contenido/perfil.js';

const lista = new Intl.ListFormat('es');

function elemento(tipo, texto) {
  const nodo = document.createElement(tipo);
  nodo.textContent = texto;
  return nodo;
}

function clonar(selector) {
  return $(selector).content.firstElementChild.cloneNode(true);
}

function montarEmpleos() {
  for (const [i, empleo] of empleos.entries()) {
    const { id, empresa, cargo, periodo, dibujo, etiquetas } = empleo;
    const articulo = clonar('#empleo');
    articulo.id = id;
    articulo.classList.toggle('flip', i % 2 === 1);
    $('.dates', articulo).textContent = periodo;
    $('h3', articulo).textContent = empresa;
    $('h4', articulo).textContent = cargo;
    $('.tags', articulo).append(...etiquetas.map((texto) => elemento('li', texto)));
    const boton = $('.art', articulo);
    boton.dataset.art = dibujo;
    boton.setAttribute('aria-label', 'Repetir animación de ' + empresa);
    $('#experiencia .wrap').append(articulo);

    const breve = clonar('#empleo-breve');
    $('a', breve).href = '#' + id;
    $('.ampliacion', breve).id = 'mas-' + id;
    $('.tags', breve).append(...etiquetas.map((texto) => elemento('li', texto)));
    $('b', breve).textContent = empresa;
    $('time', breve).textContent = periodo;
    $('strong', breve).textContent = cargo;
    $('.quick-jobs').append(breve);
  }
}

function montarFormacion() {
  const { carrera, estado, universidad, sigla, insignias, idiomas, fecha } = formacion;
  $('.degree .eyebrow span').textContent = estado;
  $('.degree h3 span').textContent = carrera;
  $('.university').append(universidad + ' ', elemento('em', '·'), ' ' + sigla);
  const [cursos, lenguas] = $$('.learning ul');
  const time = $('.learning time');
  time.dateTime = fecha;
  const mes = new Date(fecha + '-01T00:00:00').toLocaleDateString('es', {
    month: 'short',
    year: 'numeric',
  });
  time.textContent = mes[0].toUpperCase() + mes.slice(1);
  cursos.append(...insignias.map((texto) => elemento('li', texto)));
  for (const { nombre, nivel } of idiomas) {
    const item = elemento('li', nombre);
    item.append(' ', elemento('span', nivel));
    lenguas.append(item);
  }
  $('.carrera').append(elemento('strong', carrera), ' · ' + sigla + ', ' + estado.toLowerCase());
  $('.insignias').append(
    elemento('strong', 'Insignias de AWS Academy'),
    ' · ' + lista.format(insignias),
  );
  const niveles = idiomas.map(({ nombre, nivel }) => nombre + ' (' + nivel + ')');
  $('.idiomas').append(elemento('strong', 'Idiomas'), ' · ' + niveles.join(' · '));

  // La onda de la portada se repite como un grabado estático.
  $('.grabado').innerHTML = Array.from({ length: 22 }, (_, i) => {
    const t = i / 21;
    return `<path d="M0 ${196 - 100 * t} C185 ${155 + 180 * t},270 ${8 + 210 * t},435 ${96 + 87 * t} S655 ${295 - 265 * t},820 ${85 - 80 * t}"/>`;
  }).join('');
}

export function montarPerfil() {
  montarEmpleos();
  montarFormacion();
  for (const { titulo, temas } of areas) {
    const parrafo = document.createElement('p');
    parrafo.append(elemento('strong', titulo), lista.format(temas));
    $('.quick-skills').append(parrafo);
  }
  for (const enlace of $$('[data-correo]')) enlace.href = 'mailto:' + contacto.correo;
  for (const texto of $$('[data-direccion]')) texto.textContent = contacto.correo;
  for (const enlace of $$('[data-linkedin]')) enlace.href = contacto.linkedin;
}

export function mostrarTextos(textos) {
  $('.intro').textContent = textos.portada;
  $('.intro').hidden = !textos.portada;
  for (const { id } of empleos) {
    const { principal, detalle, resumen } = textos.experiencia[id];
    const ficha = textos.fichas?.[id] ?? textos.experiencia[id];
    $('#mas-' + id + ' p').textContent = ficha.principal + ' ' + ficha.detalle;
    const articulo = document.getElementById(id);
    $('.principal', articulo).textContent = principal;
    $('.detalle', articulo).textContent = detalle;
    $('.quick-jobs a[href="#' + id + '"] p').textContent = resumen;
  }
  for (const { id } of areas) {
    $('#focus-' + id + ' .case p').textContent = textos.conocimientos[id];
  }
}
