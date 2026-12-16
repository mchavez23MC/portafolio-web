import { t } from './idioma.js';
import { $, $$, isPaused } from './dom.js';
import { areas, empleos } from './contenido/perfil.js';

export function montarMapa() {
  const area = $('.skill-lab');
  // Lucide (ISC), igual que los controles del recorrido.
  const icons = {
    server:
      '<rect width="20" height="8" x="2" y="2" rx="2" ry="2" /><rect width="20" height="8" x="2" y="14" rx="2" ry="2" /><line x1="6" x2="6.01" y1="6" y2="6" /><line x1="6" x2="6.01" y1="18" y2="18" />',
    'messages-square':
      '<path d="M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" /><path d="M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" />',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9" />',
    'panels-top-left':
      '<rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" />',
    database:
      '<ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" />',
  };
  const items = areas.map(({ id: key, titulo: label, temas: terms, experiencia: job }, i) => {
    const company = empleos.find((empleo) => empleo.id === job).empresa;
    return `<div class="branch">
      <h3><button type="button" aria-pressed="${!i}" aria-controls="focus-${key}" id="choose-${key}">
        <svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>
        ${t(label)}
        <svg class="icon indicator" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16"/><path d="M3 4v7h7M3 11a9 9 0 1 1 1 5"/></svg>
      </button></h3>
      <div id="focus-${key}" role="region" aria-labelledby="choose-${key}" ${i ? 'hidden' : ''}>
        <div class="case">
          <p></p>
          <a href="#${job}">${t('Experiencia en')} ${company}<svg class="icon" aria-hidden="true"><use href="#ico-arrow-up"/></svg></a>
        </div>
        ${mapa(key, terms.map(t))}
      </div>
    </div>`;
  });

  area.innerHTML = '<div class="branches">' + items.join('') + '</div>';
  const branches = $$('.branch', area);
  const mobile = matchMedia('(max-width:760px)');
  branches.forEach((branch) => {
    const btn = $('button', branch);
    btn.addEventListener('click', () => {
      const wasOpen = btn.getAttribute('aria-pressed') === 'true';
      if (wasOpen) {
        if (!isPaused())
          $('figure', branch)
            .getAnimations({ subtree: true })
            .forEach((a) => (a.currentTime = 0));
        return;
      }

      branches.forEach((other) => {
        $('button', other).setAttribute('aria-pressed', String(other === branch));
        $('[role="region"]', other).hidden = other !== branch;
      });
      // Mantener el área seleccionada a la vista al cerrarse la anterior.
      const rect = btn.getBoundingClientRect();
      const limit = $('.topbar').offsetHeight + 10;

      if (mobile.matches || rect.top < limit) {
        window.scrollBy({ top: rect.top - limit, behavior: 'instant' });
      }
    });
  });

  const observer = new IntersectionObserver(
    ([entry]) => {
      area.classList.toggle('in-view', entry.isIntersecting);
    },
    { rootMargin: '0px 0px -10% 0px' },
  );
  observer.observe(area);

  function mapa(key, terms) {
    // Los nombres conservan su posición mientras los pulsos recorren las líneas.
    const coords =
      {
        3: [
          [50, 8],
          [75, 83],
          [25, 83],
        ],
        5: [
          [50, 10],
          [84, 26],
          [73, 83],
          [27, 83],
          [16, 26],
        ],
        6: [
          [50, 9],
          [83, 27],
          [83, 74],
          [50, 91],
          [17, 74],
          [17, 27],
        ],
      }[terms.length] ??
      terms.map((_, i) => {
        const theta = (2 * Math.PI * i) / terms.length;
        return [50 + 34 * Math.sin(theta), 50 - 40 * Math.cos(theta)];
      });
    const rays = coords
      .map(([x, y], i) => {
        const a = Math.atan2(y - 50, x - 50);
        const point = (r) => [250 + Math.cos(a) * r, 250 + Math.sin(a) * r];
        const [cx, cy] = point(145);
        const start = key === 'cloud' && y > 50 ? [x > 50 ? 306 : 194, 307] : point(20);
        const path = 'M' + start + ' L' + point(145);
        return `<g style="--i:${i}">
        <path d="${path}" opacity=".53"/>
        <path class="spark" pathLength="1" d="${path}" stroke="#ffe3b7" stroke-width="2.4" stroke-dasharray=".2 1"/>
        <circle class="beacon" cx="${cx}" cy="${cy}" r="7.5" stroke-opacity=".52" fill="#2c251f"/>
        <circle cx="${cx}" cy="${cy}" r="2.5" fill="#ffe3bb"/>
      </g>`;
      })
      .join('');
    const ticks = Array.from(
      { length: 90 },
      (_, i) =>
        `<path d="M250 121v${i % 5 ? 4 : 9}" transform="rotate(${i * 4} 250 250)" opacity="${i % 5 ? 0.28 : 0.8}"/>`,
    ).join('');
    const labels = coords
      .map(([x, y], i) => `<li style="left:${x}%;top:${y}%;--i:${i}"><span>${terms[i]}</span></li>`)
      .join('');
    return `<figure class="atlas" aria-labelledby="choose-${key}">
      <svg viewBox="0 0 500 500" aria-hidden="true">
        <defs>
          <linearGradient id="face-${key}" x2=".7" y2="1">
            <stop stop-color="#624932"/><stop offset="1" stop-color="#30251d"/>
          </linearGradient>
        </defs>
        <g class="dial">
          <circle cx="250" cy="250" r="231" stroke-opacity=".16" stroke-dasharray="2 6"/>
          <circle cx="250" cy="250" r="218" stroke-opacity=".17"/>
          <circle cx="250" cy="250" r="145" stroke-opacity=".38"/>
          <circle cx="250" cy="250" r="112" stroke-opacity=".26" stroke-dasharray="3 5"/>
          <g class="graduations">${ticks}
            <circle cx="250" cy="32" r="3" fill="currentColor"/>
            <circle cx="250" cy="468" r="3" fill="currentColor"/>
          </g>
        </g>
        ${rays}
        <g transform="translate(250 250)" stroke-width="1.55"><g class="object">${ilustracion(key)}</g></g>
      </svg>
      <ul>${labels}</ul>
    </figure>`;
  }

  function ilustracion(key) {
    const face = 'url(#face-' + key + ')';
    const leds =
      '<g fill="#ffe0aa" stroke="none" class="led"><circle cx="-57" cy="39" r="2.4"/><circle cx="-48" cy="43.5" r="2.4"/></g>';
    if (key === 'server')
      return [37, 0, -37]
        .map(
          (dy, i) => `
      <g transform="translate(0 ${dy})"><g class="drive" style="--i:${i}">
        <path d="M-76 0L0-38 76 0V24L0 62-76 24Z" fill="#211e1b"/>
        <path d="M-76 0L0 38V62L-76 24Z" fill="#392d23"/>
        <path d="M-76 0L0-38 76 0 0 38Z" fill="${face}"/>
        <path d="M-65 17l28 14M15 43l45-22" stroke-width="3"/>
        <g transform="translate(33 -2)">${leds}</g>
        ${i === 2 ? '<g transform="matrix(1 .5 -1 .5 0 0)" stroke-width="3"><path d="M-10-11L-22 0l12 11M10-11L22 0 10 11M5-16L-5 16"/></g>' : ''}
      </g></g>`,
        )
        .join('');
    if (key === 'messages-square')
      return `
      <g class="float">
        <path d="M-72-58H17Q29-58 29-46V-4Q29 8 17 8H-36L-60 29V8H-72Q-84 8-84-4V-46Q-84-58-72-58Z" fill="${face}"/>
        <path d="M-63-36h69M-63-16h29" stroke-width="3"/>
      </g>
      <path d="M-10-9H72Q84-9 84 3V42Q84 54 72 54H60V73L37 54H-10Q-22 54-22 42V3Q-22-9-10-9Z" fill="#29241f"/>
      <path class="confirm" pathLength="1" d="M11 22l13 13 26-28" stroke-width="4"/>`;
    if (key === 'cloud')
      return `
      <path d="M0 0V56M-56 56V31H56V56"/>
      ${[-56, 0, 56].map((x) => `<rect x="${x - 14}" y="47" width="28" height="21" rx="4" fill="#382d23"/><circle class="led" cx="${x}" cy="57" r="3" fill="currentColor"/>`).join('')}
      <g class="float">
        <path d="M-51 11a32 32 0 0 1-1-64 48 48 0 0 1 90 8A30 30 0 1 1 52 11Z" fill="${face}"/>
        <path d="M-22-31l22-22 22 22M0-51V-7" stroke-width="3"/>
      </g>`;
    if (key === 'panels-top-left')
      return `
      <rect x="-84" y="-61" width="168" height="113" rx="10" fill="${face}"/>
      <path d="M-84-35H84M-12 52v15M12 52v15M-38 67H38"/>
      <path d="M-70-48h1m11 0h1m11 0h1" stroke-width="4"/>
      <path d="M-35-10L-55 8l20 18m43-36L28 8 8 26M-7-15L-21 31" stroke-width="3"/>
      <g class="float"><rect x="41" y="-11" width="54" height="94" rx="9" fill="#231e1a"/>
      <path d="M60-2h15M61 74h13" stroke-width="2"/><path d="M52 15h32v24H52ZM52 50h30M52 59h21"/></g>`;
    return [41, 0, -41]
      .map(
        (dy, i) => `
      <g transform="translate(0 ${dy})"><g class="drive" style="--i:${i}">
        <path d="M-66-12v31a66 24 0 0 0 132 0v-31Z" fill="#30271f"/>
        <ellipse cy="-12" rx="66" ry="24" fill="${face}"/>
        <circle class="led" cx="43" cy="20" r="3.2" fill="#ffe4b9"/>
      </g></g>`,
      )
      .join('');
  }
}
