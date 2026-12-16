import { idioma, t } from './idioma.js';
import { $, $$, isPaused } from './dom.js';
import { proyectos } from './contenido/proyectos.js';
import { ilustrar } from './animaciones/proyectos.js';

const numero = (n) => String(n + 1).padStart(2, '0');
const flecha = `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>`;
const enlace = (nombre, ruta) =>
  `<a target="_blank" rel="noopener noreferrer" href="https://github.com/${ruta}">${nombre}<svg class="icon" aria-hidden="true"><use href="#ico-arrow-up-right"/></svg></a>`;
const curva = 'cubic-bezier(.2,.8,.2,1)';

function transicion(panel, origen, salida) {
  // Proyecta el rectángulo de la ilustración sobre la ficha sin cambiar el scroll.
  const a = origen.getBoundingClientRect();
  const b = panel.getBoundingClientRect();
  const x = a.left + a.width / 2 - b.left - b.width / 2;
  const y = a.top + a.height / 2 - b.top - b.height / 2;
  const escala = Math.min(a.width / b.width, a.height / b.height);
  const desde = `translate(${x}px,${y}px) scale(${escala})`;
  const frames = [
    { transform: desde, opacity: 0.12 },
    { transform: 'none', opacity: 1 },
  ];
  return panel.animate(frames, {
    duration: salida ? 320 : 570,
    direction: salida ? 'reverse' : 'normal',
    easing: curva,
    fill: 'both',
  });
}

function contenido(p) {
  const accion = p.repo
    ? enlace(t('Ver en GitHub'), p.repo)
    : `
    <span class="private-code"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>
    </svg>${t('Código privado')}</span>`;
  return `<div class="focus-title" aria-live="polite" aria-atomic="true">
      <p class="eyebrow">${t(p.tipo)}</p>
      <h2 id="focus-name">${t(p.nombre)}<em>.</em></h2>
    </div>
    <div class="focus-media" role="group" aria-label="${t('Vistas ilustradas de')} ${t(p.nombre)}">
      <div class="focus-stage">
        <div class="focus-art"></div>
        <button type="button" data-step="-1" aria-label="${t('Vista anterior')}">${flecha}</button>
        <button type="button" data-step="1" aria-label="${t('Vista siguiente')}">${flecha}</button>
      </div>
      <div class="focus-thumbs">${p.vistas
        .map((v, i) => {
          const titulo = idioma === 'en' && v.titulo === 'Recorrido' ? 'Route' : t(v.titulo);
          return `
        <button type="button" data-slide="${i}" aria-label="${t('Mostrar')} ${titulo}">
          ${ilustrar(p.id, i, 'mini')}<span>${titulo}</span>
        </button>`;
        })
        .join('')}
      </div>
      <p class="focus-caption" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="focus-info">
      <p>${t(p.resumen)}</p>
      <h3>${t(p.id === 'airport' ? 'Pruebas' : 'Mi aporte')}</h3>
      <p>${t(p.aporte)}</p>
      <ul class="tags">${p.tecnologias.map((tecnologia) => `<li>${t(tecnologia)}</li>`).join('')}</ul>
      <div class="project-actions">${accion}${p.evidencia ? enlace(t(p.evidencia[0]), p.evidencia[1]) : ''}</div>
    </div>`;
}

export function abrirFicha(indice, boton, seleccionar) {
  const origen = $('.project-art', boton.closest('.project-tile'));
  const dialogo = document.createElement('dialog');
  dialogo.className = 'focus-dialog';
  dialogo.setAttribute('aria-labelledby', 'focus-name');
  dialogo.innerHTML = `
    <div class="focus-panel">
      <div class="focus-top">
        <span>${t('Vistas ilustradas')}</span>
        <button type="button" class="focus-close" aria-label="${t('Cerrar ficha')}" autofocus>
          <svg class="icon" aria-hidden="true"><use href="#ico-x"/></svg>
        </button>
      </div>
      <div class="focus-body"></div>
      <div class="focus-nav">
        <button type="button" data-jump="-1" aria-label="${t('Proyecto anterior')}">${flecha}<span></span></button>
        <span class="focus-count"></span>
        <button type="button" data-jump="1" aria-label="${t('Proyecto siguiente')}"><span></span>${flecha}</button>
      </div>
    </div>`;
  const panel = $('.focus-panel', dialogo);
  const cuerpo = $('.focus-body', dialogo);
  let vista = 0;
  let cerrando = false;
  let apertura;
  let gesto;
  const vecino = (delta) => (indice + delta + proyectos.length) % proyectos.length;

  function mostrarVista(n, direccion = 0) {
    const p = proyectos[indice];
    const total = p.vistas.length;
    vista = (n + total) % total;
    const imagen = $('.focus-art', cuerpo);
    imagen.innerHTML = ilustrar(p.id, vista, 'ampliada');
    const actual = p.vistas[vista];
    $('.focus-caption', cuerpo).innerHTML =
      `<b>${numero(vista)} / ${numero(total - 1)}</b><span>${t(actual.detalle)}</span>`;
    for (const mini of $$('[data-slide]', cuerpo)) {
      mini.setAttribute('aria-pressed', Number(mini.dataset.slide) === vista);
    }
    if (direccion && !isPaused()) {
      $('.project-art', imagen).animate(
        [
          { transform: `translateX(${direccion * 8}%)`, opacity: 0.15 },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 390, easing: curva },
      );
    }
  }

  function mostrarProyecto(delta = 0) {
    indice = vecino(delta);
    cuerpo.innerHTML = contenido(proyectos[indice]);
    mostrarVista(0);
    for (const control of $$('[data-jump]', dialogo)) {
      const p = proyectos[vecino(Number(control.dataset.jump))];
      $('span', control).textContent = t(p.corto || p.nombre);
    }
    $('.focus-count', dialogo).textContent = numero(indice) + ' / ' + numero(proyectos.length - 1);
    panel.scrollTop = 0;
    seleccionar(indice);
    if (delta && !isPaused()) {
      cuerpo.animate(
        [
          { opacity: 0.15, transform: `translateX(${delta * 32}px)` },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 380, easing: curva },
      );
    }
  }

  function cerrar() {
    if (cerrando) return;
    cerrando = true;
    const terminar = () => {
      dialogo.close();
      dialogo.remove();
      boton.focus({ preventScroll: true });
    };
    if (isPaused()) return terminar();
    dialogo.classList.add('leaving');
    if (apertura?.playState === 'running') {
      apertura.reverse();
      apertura.onfinish = terminar;
    } else {
      apertura?.cancel();
      transicion(panel, origen, true).onfinish = terminar;
    }
  }

  dialogo.addEventListener('cancel', (e) => {
    e.preventDefault();
    cerrar();
  });
  dialogo.addEventListener('click', (e) => {
    if (cerrando) return;
    if (e.target === dialogo || e.target.closest('.focus-close')) return cerrar();
    const control = e.target.closest('button');
    if (!control) return;
    const { step, slide, jump } = control.dataset;
    if (step) mostrarVista(vista + Number(step), Number(step));
    if (slide !== undefined && Number(slide) !== vista)
      mostrarVista(Number(slide), Math.sign(Number(slide) - vista));
    if (jump) mostrarProyecto(Number(jump));
  });
  dialogo.addEventListener('keydown', (e) => {
    if (cerrando || e.altKey || e.metaKey || e.ctrlKey) return;
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const delta = e.key === 'ArrowLeft' ? -1 : 1;
    mostrarVista(vista + delta, delta);
    if (e.target.matches('[data-slide]'))
      $('[aria-pressed="true"]', cuerpo).focus({ preventScroll: true });
  });
  cuerpo.addEventListener('pointerdown', (e) => {
    if (e.target.closest('.focus-art') && e.isPrimary) {
      gesto = e;
      cuerpo.setPointerCapture(e.pointerId);
    }
  });
  cuerpo.addEventListener('lostpointercapture', () => {
    gesto = null;
  });
  // Evita que la inercia horizontal consuma el siguiente toque en Chromium.
  cuerpo.addEventListener(
    'touchmove',
    (e) => {
      if (!gesto || !e.cancelable || e.touches.length !== 1) return;
      const { clientX, clientY } = e.touches[0];
      if (Math.abs(clientX - gesto.clientX) > Math.abs(clientY - gesto.clientY) * 1.5)
        e.preventDefault();
    },
    { passive: false },
  );
  cuerpo.addEventListener('pointerup', (e) => {
    if (!gesto || e.pointerId !== gesto.pointerId) return;
    const dx = gesto.clientX - e.clientX;
    const dy = gesto.clientY - e.clientY;
    gesto = null;
    if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5))
      mostrarVista(vista + Math.sign(dx), Math.sign(dx));
  });
  mostrarProyecto();
  document.body.append(dialogo);
  dialogo.showModal();
  if (!isPaused()) {
    apertura = transicion(panel, origen, false);
    for (const elemento of $$(
      '.focus-title,.focus-info,.focus-thumbs,.focus-caption,.focus-nav',
      panel,
    )) {
      elemento.animate(
        [
          { opacity: 0, transform: 'translateY(18px)' },
          { opacity: 1, transform: 'none' },
        ],
        {
          duration: 340,
          delay: 165,
          fill: 'backwards',
          easing: curva,
        },
      );
    }
  }
}
