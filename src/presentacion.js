import { idioma, t } from './idioma.js';
import { $, $$ } from './dom.js';
import { areas, empleos, formacion, contacto } from './contenido/perfil.js';

const lista = new Intl.ListFormat(idioma);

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
    $('.dates', articulo).textContent = t(periodo);
    $('h3', articulo).textContent = empresa;
    $('h4', articulo).textContent = t(cargo);
    $('.tags', articulo).append(...etiquetas.map((texto) => elemento('li', t(texto))));
    const boton = $('.art', articulo);
    boton.dataset.art = dibujo;
    boton.setAttribute('aria-label', t('Repetir animación de') + ' ' + empresa);
    $('#experiencia .wrap').append(articulo);

    const breve = clonar('#empleo-breve');
    $('a', breve).href = '#' + id;
    $('.ampliacion', breve).id = 'mas-' + id;
    $('.tags', breve).append(...etiquetas.map((texto) => elemento('li', t(texto))));
    $('b', breve).textContent = empresa;
    $('time', breve).textContent = t(periodo);
    $('strong', breve).textContent = t(cargo);
    $('.quick-jobs').append(breve);
  }
}

function montarFormacion() {
  const { carrera, estado, universidad, sigla, insignias, idiomas, fecha } = formacion;
  $('.degree .eyebrow span').textContent = t(estado);
  $('.degree h3 span').textContent = t(carrera);
  $('.university').append(universidad + ' ', elemento('em', '·'), ' ' + sigla);
  const [cursos, lenguas] = $$('.learning ul');
  const time = $('.learning time');
  time.dateTime = fecha;
  const mes = new Date(fecha + '-01T00:00:00Z').toLocaleDateString(idioma, {
    timeZone: 'UTC',
    month: 'short',
    year: 'numeric',
  });
  time.textContent = mes[0].toUpperCase() + mes.slice(1);
  cursos.append(...insignias.map((texto) => elemento('li', t(texto))));
  for (const { nombre, nivel } of idiomas) {
    const item = elemento('li', t(nombre));
    item.append(' ', elemento('span', t(nivel)));
    lenguas.append(item);
  }
  $('.carrera').append(
    elemento('strong', t(carrera)),
    ' · ' + sigla + ', ' + t(estado).toLowerCase(),
  );
  $('.insignias').append(
    elemento('strong', t('Insignias de AWS Academy')),
    ' · ' + lista.format(insignias),
  );
  const niveles = idiomas.map(({ nombre, nivel }) => t(nombre) + ' (' + t(nivel) + ')');
  $('.idiomas').append(elemento('strong', t('Idiomas')), ' · ' + niveles.join(' · '));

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
    parrafo.append(elemento('strong', t(titulo)), lista.format(temas.map(t)));
    $('.quick-skills').append(parrafo);
  }
  for (const enlace of $$('[data-correo]')) enlace.href = 'mailto:' + contacto.correo;
  for (const texto of $$('[data-direccion]')) texto.textContent = contacto.correo;
  for (const enlace of $$('[data-linkedin]')) enlace.href = contacto.linkedin;
}

export function mostrarTextos(textos) {
  for (const { id } of empleos) {
    const { principal, detalle } = textos.experiencia[id];
    const ficha = textos.fichas[id];
    $('#mas-' + id + ' p').textContent = t(ficha.principal) + ' ' + t(ficha.detalle);
    const articulo = document.getElementById(id);
    $('.principal', articulo).textContent = t(principal);
    $('.detalle', articulo).textContent = t(detalle);
  }
  for (const { id } of areas) {
    $('#focus-' + id + ' .case p').textContent = t(textos.conocimientos[id]);
  }
}
