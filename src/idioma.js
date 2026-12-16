import { ingles, textoIlustradoEn } from './contenido/ingles.js';

const parametro = 'lang';
const preferencia = 'portafolio.lang';
const idiomaValido = (valor) => valor === 'en' || valor === 'es';
const url = new URL(location.href);

function guardarIdioma(valor) {
  try {
    localStorage.setItem(preferencia, valor);
  } catch {
    // La URL también funciona al abrir el archivo local o con el almacenamiento deshabilitado.
  }
}

function idiomaInicial() {
  const explicito = url.searchParams.get(parametro);
  if (idiomaValido(explicito)) return explicito;
  try {
    const guardado = localStorage.getItem(preferencia);
    if (idiomaValido(guardado)) return guardado;
  } catch {
    // El español es la edición por defecto.
  }
  return 'es';
}

export const idioma = idiomaInicial();
export const t = (texto) =>
  idioma === 'en' && Object.hasOwn(ingles, texto) ? ingles[texto] : texto;
export const traducirIlustracion = (texto) =>
  idioma === 'en' && Object.hasOwn(textoIlustradoEn, texto) ? textoIlustradoEn[texto] : texto;

const claveLectura = 'portafolio.lecturaIdioma';
const bloques = '#tour > section, #tour .scene, #tour .project-tile';

// También funciona entre filas de la galería, donde varias tarjetas comparten altura.
function puntoActual() {
  const barra = document.querySelector('.topbar').offsetHeight;
  const rapido = document.body.classList.contains('compact');
  const elementos = [...document.querySelectorAll(rapido ? '#quick' : bloques)];
  const indice = elementos.findLastIndex((el) => el.getBoundingClientRect().top <= barra + 1);
  const bloque = elementos[Math.max(0, indice)];
  return {
    hash: rapido ? 'resumen' : bloque.id || bloque.closest('section').id,
    indice: Math.max(0, indice),
    distancia: bloque.getBoundingClientRect().top - barra,
    area: document.querySelector('.branch button[aria-pressed="true"]')?.id,
  };
}

export function recuperarLectura() {
  try {
    const punto = JSON.parse(sessionStorage.getItem(claveLectura));
    sessionStorage.removeItem(claveLectura);
    if (punto?.url === location.href) return punto;
  } catch {}
}

export function restaurarLectura(punto) {
  const elementos = document.querySelectorAll(punto.hash === 'resumen' ? '#quick' : bloques);
  const bloque = elementos[punto.indice];
  if (!bloque) return;
  const area = document.getElementById(punto.area);
  if (area?.getAttribute('aria-pressed') === 'false') area.click();
  const ajustar = () =>
    window.scrollBy({
      top:
        bloque.getBoundingClientRect().top -
        document.querySelector('.topbar').offsetHeight -
        punto.distancia,
      behavior: 'instant',
    });
  const actualizarAncla = () => {
    if (location.hash === '#lectura') history.replaceState(history.state, '', '#' + punto.hash);
  };
  if (document.readyState === 'complete') actualizarAncla();
  else window.addEventListener('load', actualizarAncla, { once: true });
  ajustar();
  const y = scrollY;
  document.fonts.ready.then(() => {
    if (Math.abs(scrollY - y) < 2) ajustar();
  });
}

export function iniciarIdioma() {
  document.documentElement.lang = idioma;
  document.title = t(document.title);
  const descripcion = document.querySelector('meta[name="description"]');
  descripcion.content = t(descripcion.content);
  for (const elemento of document.querySelectorAll('[data-tr]')) {
    for (const nodo of elemento.childNodes) {
      if (nodo.nodeType !== Node.TEXT_NODE) continue;
      const texto = nodo.data.trim();
      if (texto) nodo.data = nodo.data.replace(texto, t(texto));
    }
  }
  for (const elemento of document.querySelectorAll('[data-tr-aria]')) {
    elemento.setAttribute('aria-label', t(elemento.getAttribute('aria-label')));
  }

  const enlace = document.querySelector('.language-switch');
  const alternativo = idioma === 'es' ? 'en' : 'es';
  function destino() {
    const pagina = new URL(location.href);
    pagina.searchParams.set(parametro, alternativo);
    pagina.hash = puntoActual().hash;
    return pagina.href;
  }
  const inicial = new URL(location.href);
  inicial.searchParams.set(parametro, alternativo);
  enlace.href = inicial.href;
  enlace.lang = alternativo;
  enlace.setAttribute('hreflang', alternativo);
  enlace.setAttribute('aria-label', alternativo === 'en' ? 'English' : 'Español');
  enlace.textContent = alternativo.toUpperCase();
  enlace.hidden = false;
  // Enlaces con modificadores y menús contextuales siguen funcionando como enlaces nativos.
  for (const evento of ['focus', 'pointerenter', 'click']) {
    enlace.addEventListener(evento, () => (enlace.href = destino()));
  }
  enlace.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    try {
      const destino = new URL(enlace.href);
      // Un fragmento con destino desplazaría la página al terminar de cargar.
      destino.hash = 'lectura';
      sessionStorage.setItem(claveLectura, JSON.stringify({ ...puntoActual(), url: destino.href }));
      enlace.href = destino.href;
    } catch {}
  });
  if (idiomaValido(url.searchParams.get(parametro))) guardarIdioma(idioma);
}
