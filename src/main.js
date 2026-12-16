import './estilos/base.css';
import './estilos/portada.css';
import './estilos/resumen.css';
import './estilos/conocimientos.css';
import './estilos/formacion.css';
import './estilos/proyectos.css';
import './estilos/idioma.css';
import { iniciarIdioma, recuperarLectura, restaurarLectura } from './idioma.js';
import { montarProyectos } from './proyectos.js';
import { textos } from './contenido/textos.js';
import { montarPerfil, mostrarTextos } from './presentacion.js';
import { montarMapa } from './conocimientos.js';
import { iniciarRecorrido } from './recorrido.js';
import { iniciarIlustraciones } from './animaciones/ilustraciones.js';

function montarPagina() {
  // Si ya se leían los bloques provisionales, conservar la sección al sustituirlos.
  const barra = document.querySelector('.topbar');
  let lectura;
  if (
    !location.hash &&
    scrollY > barra.offsetHeight &&
    document.documentElement.classList.contains('estilos-listos')
  ) {
    for (const seccion of document.querySelectorAll('#tour > section')) {
      const rect = seccion.getBoundingClientRect();
      if (rect.top <= barra.offsetHeight && rect.bottom > barra.offsetHeight) {
        lectura = { seccion, proporcion: (barra.offsetHeight - rect.top) / rect.height };
        break;
      }
    }
  }
  iniciarIdioma();
  montarPerfil();
  montarMapa();
  montarProyectos();
  mostrarTextos(textos);

  document.documentElement.classList.remove('cargando', 'estilos-listos', 'carga-lenta');
  const punto = recuperarLectura();
  iniciarRecorrido(punto?.hash);
  iniciarIlustraciones();
  if (punto) restaurarLectura(punto);
  else if (lectura) {
    const rect = lectura.seccion.getBoundingClientRect();
    window.scrollBy({
      top: rect.top - barra.offsetHeight + rect.height * lectura.proporcion,
      behavior: 'instant',
    });
  }

  // La ilustración estática ocupa el lugar del retrato hasta que llega la escena.
  const portada = new IntersectionObserver(
    ([entrada]) => {
      if (!entrada.isIntersecting) return;
      portada.disconnect();
      const figura = document.querySelector('.retrato .personaje');
      import('./animaciones/personaje/personaje.js')
        .then(({ iniciarPersonaje }) => iniciarPersonaje(figura))
        .catch(() => figura.parentElement.classList.add('sin-retrato'));
      import('./animaciones/onda.js')
        .then(({ iniciarOnda }) => iniciarOnda())
        .catch(() => {
          document.getElementById('waves').hidden = true;
        });
    },
    { rootMargin: '100px' },
  );
  portada.observe(document.getElementById('inicio'));
}

// En producción la hoja puede seguir en tránsito al ejecutarse el módulo.
const hoja = document.querySelector('link[data-estilos]');
if (hoja?.media === 'print') {
  hoja.addEventListener('load', montarPagina, { once: true });
} else if (!hoja?.dataset.error) montarPagina();
