import { $, $$, tour, isPaused } from './dom.js';

// Los tramos más altos que la ventana tienen un intervalo de lectura libre.
function paradas() {
  const barra = $('.topbar').offsetHeight;
  const alto = innerHeight - barra;
  const limite = document.documentElement.scrollHeight - innerHeight;
  const inicios = new Set([0]);
  const bloques = $$('.chapter, .scene + .scene, .project-tile + .project-tile', tour);
  for (const bloque of bloques) {
    const margen = bloque.matches('.project-tile') ? 22 : 0;
    const y = Math.round(scrollY + bloque.getBoundingClientRect().top - barra - margen);
    if (y < limite - 4) inicios.add(y);
  }
  const puntos = [...inicios, limite];
  return puntos.map((inicio, i) => {
    const sobrante = (puntos[i + 1] ?? limite) - inicio - alto;
    return { inicio, fin: sobrante > 48 ? inicio + sobrante : inicio };
  });
}

export function iniciarDesplazamiento() {
  let posicion = scrollY;
  let origen;
  let tocando = false;
  let espera;

  function cancelar() {
    clearTimeout(espera);
    origen = undefined;
    tocando = false;
  }
  function habilitado() {
    return !tour.hidden && !$('dialog[open]') && (window.visualViewport?.scale ?? 1) === 1;
  }
  function ajustar() {
    const desde = origen;
    cancelar();
    const y = scrollY;
    if (!habilitado() || Math.abs(y - desde) < 2) return;
    const puntos = paradas();
    const i = puntos.findIndex((p) => p.inicio > y);
    if (i <= 0) return;
    const anterior = puntos[i - 1].fin;
    const siguiente = puntos[i].inicio;
    if (y <= anterior) return;
    // Al cruzar una parada con inercia, elegir la más cercana evita un salto doble.
    const umbral = Math.min(92, innerHeight * 0.11, (siguiente - anterior) / 3);
    let destino;
    if (desde < puntos[i - 1].inicio - 2 || desde > puntos[i].fin + 2) {
      destino = y - anterior < siguiente - y ? anterior : siguiente;
    } else if (y > desde) {
      if (y - anterior < umbral) return;
      destino = siguiente;
    } else {
      if (siguiente - y < umbral) return;
      destino = anterior;
    }
    window.scrollTo({ top: destino, behavior: isPaused() ? 'instant' : 'smooth' });
  }
  function programar() {
    if (origen === undefined || tocando) return;
    clearTimeout(espera);
    espera = setTimeout(ajustar, 130);
  }

  // El navegador conserva el gesto nativo, incluida la inercia del panel táctil.
  const pasivo = { passive: true };
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX) || !habilitado())
        return;
      // Una rueda pasiva puede llegar con el desplazamiento ya aplicado.
      origen ??= posicion;
      programar();
    },
    pasivo,
  );
  window.addEventListener(
    'touchstart',
    (e) => {
      cancelar();
      if (e.touches.length !== 1 || !habilitado()) return;
      tocando = true;
      origen = scrollY;
    },
    pasivo,
  );
  window.addEventListener(
    'touchend',
    () => {
      tocando = false;
      programar();
    },
    pasivo,
  );
  window.addEventListener(
    'scroll',
    () => {
      posicion = scrollY;
      programar();
    },
    pasivo,
  );
  for (const tipo of ['touchcancel', 'pointerdown', 'keydown', 'resize', 'hashchange', 'click'])
    window.addEventListener(tipo, cancelar, pasivo);
}
