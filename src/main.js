import './estilos/base.css';
import './estilos/portada.css';
import './estilos/resumen.css';
import './estilos/conocimientos.css';
import './estilos/formacion.css';
import './estilos/proyectos.css';
import { montarProyectos } from './proyectos.js';
import { textos } from './contenido/textos.js';
import { montarPerfil, mostrarTextos } from './presentacion.js';
import { montarMapa } from './conocimientos.js';
import { iniciarRecorrido } from './recorrido.js';
import { iniciarIlustraciones } from './animaciones/ilustraciones.js';

montarPerfil();
montarMapa();
montarProyectos();
mostrarTextos(textos);

const figura = document.querySelector('.retrato .personaje');
import('./animaciones/personaje/personaje.js')
  .then(({ iniciarPersonaje }) => iniciarPersonaje(figura))
  .catch(() => {
    figura.parentElement.hidden = true;
  });

iniciarRecorrido();
iniciarIlustraciones();

// El contenido se puede leer mientras carga la escena de Three.js.
import('./animaciones/onda.js').then(({ iniciarOnda }) => iniciarOnda());
