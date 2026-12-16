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
    return pagina.href;
  }
  enlace.href = destino();
  enlace.lang = alternativo;
  enlace.setAttribute('hreflang', alternativo);
  enlace.setAttribute('aria-label', alternativo === 'en' ? 'English' : 'Español');
  enlace.textContent = alternativo.toUpperCase();
  enlace.hidden = false;
  // Enlaces con modificadores y menús contextuales siguen funcionando como enlaces nativos.
  for (const evento of ['focus', 'pointerenter', 'click']) {
    enlace.addEventListener(evento, () => (enlace.href = destino()));
  }
  if (idiomaValido(url.searchParams.get(parametro))) guardarIdioma(idioma);
}
