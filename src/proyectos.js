import { t } from './idioma.js';
import { $ } from './dom.js';
import { abrirFicha } from './ficha-proyecto.js';
import './estilos/galeria.css';
import { proyectos } from './contenido/proyectos.js';
import { ilustrar } from './animaciones/proyectos.js';

const numero = (i) => String(i + 1).padStart(2, '0');
const icono = (id) => `<svg class="icon" aria-hidden="true"><use href="#ico-${id}"/></svg>`;
function galeria(actual) {
  return proyectos
    .map(
      (p, i) => `
    <article class="project-tile">
      ${ilustrar(p.id)}
      <div>
        <p class="eyebrow">${numero(i)} · ${t(p.tipo)}</p>
        <h3><button type="button" aria-haspopup="dialog" data-open="${i}" aria-label="${t('Ver ficha de')} ${t(p.nombre)}" ${i === actual ? 'aria-current="true"' : ''}>${t(p.nombre)}${icono('arrow-up-right')}</button></h3>
        <p>${t(p.resumen)}</p>
        ${i === 0 ? '<span class="explore-project">' + t('Explorar proyecto') + ' ' + icono('arrow-up-right') + '</span>' : ''}
      </div>
    </article>`,
    )
    .join('');
}

export function montarProyectos() {
  const contenido = $('#proyectos .galeria');
  const elegido = new URL(location.href).searchParams.get('proyecto');
  contenido.innerHTML = galeria(
    Math.max(
      0,
      proyectos.findIndex((p) => p.id === elegido),
    ),
  );
  contenido.addEventListener('click', (e) => {
    const boton = e.target.closest('[data-open]');
    if (!boton) return;
    abrirFicha(Number(boton.dataset.open), boton, (indice) => {
      $('[aria-current]', contenido)?.removeAttribute('aria-current');
      $('[data-open="' + indice + '"]', contenido).setAttribute('aria-current', 'true');
      const destino = new URL(location.href);
      destino.searchParams.delete('vista');
      destino.searchParams.delete('efecto');
      destino.searchParams.set('proyecto', proyectos[indice].id);
      destino.hash = 'proyectos';
      history.replaceState(null, '', destino);
    });
  });
}
