import './estilos/base.css';
import './estilos/portada.css';
import './estilos/resumen.css';
import './estilos/conocimientos.css';
import './estilos/formacion.css';
import { borrador } from './contenido/borrador.js';
import { montarPerfil, mostrarTextos } from './presentacion.js';
import { montarMapa } from './conocimientos.js';
import { iniciarRecorrido } from './recorrido.js';
import { iniciarIlustraciones } from './animaciones/ilustraciones.js';

montarPerfil();
montarMapa();
mostrarTextos(borrador);

if (import.meta.env.DEV && new URLSearchParams(location.search).has('comparar')) {
  const { iniciarComparador } = await import('./revision/comparador.js');
  iniciarComparador();
} else {
  const figura = document.querySelector('.retrato .personaje');
  import('./revision/personaje.js')
    .then(({ crearPersonaje }) => crearPersonaje(figura)('sudadera', 'capas', 'grafito'))
    .catch(() => {
      figura.parentElement.hidden = true;
      delete document.querySelector('.headline').dataset.diseno;
    });
}

iniciarRecorrido();
iniciarIlustraciones();

// El contenido se puede leer mientras carga la escena de Three.js.
import('./animaciones/onda.js').then(({ iniciarOnda }) => iniciarOnda());
