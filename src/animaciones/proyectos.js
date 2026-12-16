import { traducirIlustracion } from '../idioma.js';

// Ilustraciones del portafolio. Las conversaciones son ejemplos locales.
const repetir = (n, dibujar) => Array.from({ length: n }, (_, i) => dibujar(i)).join('');
const texto = (x, y, valor, tam = 18, color = '#fbf6ef', peso = 600) =>
  `<text x="${x}" y="${y}" font-size="${tam}" fill="${color}" font-weight="${peso}">${traducirIlustracion(valor)}</text>`;
const caja = (x, y, w, h, r, fill, stroke = 'none') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const arena = '#eac194';
const tenue = '#c8bfb6';

function codix(sesiones) {
  const panel = sesiones
    ? `${texto(195, 162, 'Sesiones recientes', 23)}
      ${['Portafolio · Proyectos', 'MatTheme · Paleta', 'Luca · Memoria']
        .map(
          (t, i) => `
        ${caja(192, 183 + i * 44, 303, 37, 8, i === 0 ? '#48392d' : '#ffffff08')}
        ${texto(206, 207 + i * 44, t, 16)}
        ${texto(470, 207 + i * 44, '↗', 16, arena)}`,
        )
        .join('')}`
    : `${caja(233, 145, 265, 44, 16, '#4d3e32')}
      ${texto(251, 173, '¿Qué cambió en la web?', 19)}
      <path d="m194 218 7 6-7 6m11 0h10" stroke="${arena}" stroke-width="3" fill="none"/>
      ${texto(229, 230, 'Añadí la sección de proyectos', 18)}
      ${texto(229, 255, 'y probé la vista móvil.', 18)}
      ${caja(192, 278, 306, 42, 12, '#1d1b19', '#ffffff25')}
      ${texto(209, 305, '+   Escribe un mensaje', 16, tenue, 500)}
      <circle cx="476" cy="299" r="13" fill="${arena}"/><path d="M476 305v-12m-5 5 5-5 5 5" stroke="#2b211a" stroke-width="2" fill="none"/>`;
  return `
  ${caja(79, 44, 482, 306, 23, '#211e1c', '#ffffff32')}
  ${caja(109, 70, 422, 275, 19, 'url(#panel-codix)', '#d1ad8980')}
  <path d="M109 125h422M166 125v220" stroke="#ffffff24"/>
  <g stroke="${arena}" fill="none" stroke-width="2.6">
    <path d="M132 106c-12-14 3-29 15-19 16-3 17 20 1 20h-16zM139 92l5 5-5 4m8 0h5"/>
    <rect x="122" y="${sesiones ? 192 : 141}" width="31" height="32" rx="9" fill="#eac1941c" stroke-width="1"/>
    <path d="M129 151h17v11h-10l-7 4zM129 202h17m-17 6h17m-17 6h10M130 254l6 6-6 6m8 0h8"/>
  </g>
  ${texto(175, 105, 'Codix', 23)}
  ${texto(406, 103, '~/web', 16, tenue)}
  <circle cx="486" cy="98" r="4" fill="${arena}"/>
  ${panel}`;
}

function montes(tema) {
  const colores = tema
    ? ['#0d1321', '#1d2d44', '#3e5c76', '#748cab', '#f0ebd8']
    : ['#2c1d19', '#543229', '#995c43', '#d48a63', '#ffdda4'];
  return `${caja(70, 46, 500, 308, 19, colores[0], colores[3])}
  <clipPath id="paisaje-${tema}"><rect x="71" y="47" width="498" height="306" rx="18"/></clipPath>
  <g clip-path="url(#paisaje-${tema})">
    <circle cx="415" cy="159" r="68" fill="${colores[4]}"/>
    ${repetir(36, (i) => `<circle cx="${95 + ((i * 271) % 460)}" cy="${84 + ((i * 97) % 111)}" r="${1 + (i % 2) * 0.5}" fill="${colores[4]}"/>`)}
    <path d="M60 221 160 141 232 209 288 170 335 222 405 187 445 208 535 143 610 209V380H60Z" fill="${colores[3]}"/>
    <path d="M60 250 205 174 337 255 449 198 580 249V380H60Z" fill="${colores[2]}"/>
    <path d="M60 270 188 234 348 268 467 238 580 200V380H60Z" fill="${colores[1]}"/>
    ${repetir(30, (i) => `<path d="M${68 + i * 18} 365v-${40 + Math.round(55 * Math.cos(i * 0.13) ** 2)}l-16 40h32l-16-40" fill="${colores[0]}"/>`)}
    <path d="M70 281 Q165 253 296 308T580 259V369H70Z" fill="${colores[0]}"/>
  </g>
  ${
    tema
      ? `${caja(85, 58, 470, 26, 10, '#1d2d44')}
  ${texto(100, 77, '◉   1   2   3', 14)}${texto(295, 77, '20:48', 14)}${texto(466, 77, 'Omarchy', 14)}
  ${caja(105, 111, 218, 142, 12, '#0d1321f5', '#748cab')}
  ${texto(126, 147, '❯   MatTheme', 21, colores[4])}${texto(126, 178, 'Hyprland  /  Lua', 16, '#9eb1c8')}
  ${colores.map((c, i) => caja(126 + i * 34, 201, 29, 25, 4, c, '#ffffff44')).join('')}`
      : `
  ${repetir(3, (i) => `<path d="M${381 - i * 9} ${147 + i * 25} q34 8 54 -14 20 22 54 14l-25 9v24h-58v-24Z" fill="#37221c" transform="translate(${i * 9} 0)"/>`)}
  <path d="M435 136v-26M406 192v43h58v-43" stroke="#37221c" stroke-width="4" fill="#37221c"/>
  ${texto(105, 315, 'Monte Hua', 38, '#ffdda4')}`
  }`;
}

function luca() {
  return `${caja(175, 16, 290, 368, 34, '#221f1d', '#bd9c78')}
  ${caja(279, 31, 82, 6, 3, '#534538')}
  ${texto(213, 82, 'Luca', 28, arena)}
  ${caja(233, 105, 210, 54, 16, '#45382c')}
  ${texto(250, 139, 'Gasté $8 en almuerzo', 17)}
  ${caja(196, 179, 246, 173, 20, '#302b26', '#ffffff30')}
  ${texto(218, 215, 'Alimentación', 18, arena)}
  ${texto(218, 263, '$ 68', 37)}${texto(310, 262, 'de $ 100', 19, tenue)}
  ${caja(218, 280, 200, 9, 4, '#544c44')}${caja(218, 280, 136, 9, 4, arena)}
  ${texto(218, 325, 'Te quedan $32 este mes.', 16)}`;
}

function wellhub() {
  return `${caja(81, 62, 478, 276, 17, 'url(#panel-wellhub)', '#bd9c78')}
  ${texto(114, 107, 'Lecturas de visitas', 22)}
  ${texto(114, 180, '−97 %', 50, arena)}
  ${texto(324, 173, 'Carga incremental', 18, tenue)}
  ${caja(114, 211, 410, 13, 6, '#98836d')}
  ${texto(114, 252, 'Sin corte   ·   1.031.000', 17)}
  ${caja(114, 269, 13, 13, 6, arena)}${texto(114, 311, 'Con corte   ·   31.382', 17)}`;
}

function uees() {
  return `<g transform="rotate(-8 320 200)">${caja(146, 57, 320, 290, 14, '#574534', '#bd9c78')}</g>
  ${caja(174, 51, 318, 287, 14, '#302b26', '#bd9c78')}
  ${texto(209, 103, 'Solicitud académica', 23, arena)}
  ${['Trámite', 'Requisitos', 'Documentos']
    .map(
      (t, i) => `
    <circle cx="223" cy="${155 + i * 54}" r="13" fill="${arena}"/>
    <path d="M216 ${155 + i * 54}l5 5 9-10" fill="none" stroke="#302b26" stroke-width="3"/>
    ${texto(253, 162 + i * 54, t, 20)}
    ${caja(209, 180 + i * 54, 240, 1, 0, '#ffffff25')}`,
    )
    .join('')}`;
}

function airport() {
  return `${caja(69, 78, 502, 244, 18, '#edcfaa')}
  <path d="M456 78V322" stroke="#2c221b" stroke-dasharray="5 6"/>
  ${texto(100, 129, 'PASE DE ABORDAJE', 17, '#5b4430')}
  ${texto(100, 214, 'GYE', 52, '#281f19')}${texto(314, 214, 'UIO', 52, '#281f19')}
  <path d="M233 190h18l-12-24h8l21 24h20l8 5-8 5h-20l-21 24h-8l12-24h-18l-6 6h-5l3-11-3-11h5Z" fill="#473624"/>
  ${texto(100, 281, 'MOSTRADOR   02      /      EQUIPAJE   01', 15, '#5b4430')}
  ${repetir(34, (i) => caja(483, 103 + 5.6 * i, 60, 1 + (((i * i) % 7) % 4), 0, '#281f19'))}`;
}

// Las vistas comparten el mismo encuadre para evitar saltos al cambiar de lámina.
function ventana(titulo, contenido, azul = false) {
  const linea = azul ? '#748cab' : '#a18466';
  return `${caja(73, 49, 494, 302, 20, azul ? '#0d1321' : '#24211e', linea)}
  <path stroke="${linea}" opacity=".5" d="M74 105H566"/>
  ${repetir(3, (i) => `<circle cx="${104 + 18 * i}" cy="78" r="5" opacity="${1 - 0.25 * i}" fill="${linea}"/>`)}
  ${texto(170, 85, titulo, 20, azul ? '#f0ebd8' : arena)}
  ${contenido}`;
}

function terminal(tema) {
  const lineas = tema
    ? ['❯ omarchy theme current', 'MatTheme', '❯ omarchy theme bg next', '❯']
    : ['~/web   ·   Codix', '❯ npm run build', '✓ Compilación terminada', '❯'];
  return ventana(
    tema ? 'MatTheme   /   Terminal' : 'Codix   /   Terminal',
    lineas
      .map((l, i) =>
        texto(110, 157 + i * 48, l, 22, i % 2 === 0 ? (tema ? '#9bb7dc' : arena) : '#fbf6ef'),
      )
      .join('') + caja(135, 280, 11, 25, 1, tema ? '#748cab' : arena),
    tema,
  );
}

function paleta() {
  const colores = ['#0d1321', '#1d2d44', '#3e5c76', '#748cab', '#f0ebd8'];
  return ventana(
    'MatTheme   /   Colores',
    colores
      .map(
        (c, i) =>
          caja(100 + i * 89, 134, 84, 141, 8, c, '#ffffff35') +
          texto(111 + i * 89, 305, c, 15, '#f0ebd8'),
      )
      .join(''),
    true,
  );
}

function balance() {
  return ventana(
    'Luca   /   Balance mensual',
    `
    ${texto(110, 154, 'Saldo disponible', 19, tenue)}
    ${texto(110, 214, '$ 342', 48)}
    ${texto(110, 265, 'Ingresos     + $ 800', 19, arena)}
    ${texto(110, 302, 'Gastos        − $ 458', 19, tenue)}
    <g fill="none" stroke-width="24" transform="rotate(-90 434 225)">
      <circle cx="434" cy="225" r="78" stroke="#524538"/>
      <circle cx="434" cy="225" r="78" stroke="${arena}" stroke-dasharray="210 500" stroke-linecap="round"/>
    </g>${texto(398, 235, '43 %', 31)}`,
  );
}

function alerta() {
  return ventana(
    'Luca   /   Presupuestos',
    `
    ${texto(110, 159, 'Alimentación', 24)}
    ${texto(461, 159, '90 %', 24, arena)}
    ${caja(110, 184, 420, 12, 6, '#51453b')}${caja(110, 184, 378, 12, 6, arena)}
    ${caja(108, 226, 424, 93, 13, '#3c3228')}
    ${texto(132, 263, 'Te quedan $10 este mes.', 22, arena)}
    ${texto(132, 295, 'Has usado $90 de tu presupuesto de $100.', 16, tenue)}`,
  );
}

function flujo() {
  return ventana(
    'Wellhub   /   Flujo de datos',
    ['PostgreSQL', 'Pentaho', 'Wellhub DW']
      .map((n, i) => {
        const x = 170 + 150 * i;
        return `<g transform="translate(${x} 198)" stroke="${arena}" stroke-width="2" fill="#44372c">
      ${
        i === 1
          ? '<path d="M-34-28h68L8 3v23l-16 7V3Z"/>'
          : repetir(3, (j) => `<path d="M-30 ${7 - 18 * j}v15a30 10 0 0 0 60 0v-15"/>`) +
            '<ellipse cy="-29" rx="30" ry="10"/>'
      }
      ${i < 2 ? '<path d="M49 0h52m-8-8 8 8-8 8" fill="none"/>' : ''}
      </g><g text-anchor="middle">${texto(x, 282, n, 20)}</g>`;
      })
      .join(''),
  );
}

function tabla(titulo, filas) {
  return ventana(
    titulo,
    filas
      .map(
        ([etiqueta, valor], i) => `
    ${caja(102, 130 + i * 68, 436, 56, 8, i === 2 ? '#47392d' : '#ffffff08')}
    ${texto(124, 166 + i * 68, etiqueta, 20)}
    <g text-anchor="end">${texto(516, 166 + i * 68, valor, 20, arena)}</g>`,
      )
      .join(''),
  );
}

function camino() {
  return `<clipPath id="mapa"><rect x="70" y="46" width="500" height="308" rx="19"/></clipPath>
  <g clip-path="url(#mapa)">
    ${caja(70, 46, 500, 308, 19, '#44281f')}
    <circle cx="455" cy="142" r="68" fill="#ffdda4"/>
    <path d="M60 249 164 146 207 202 307 103 388 220 464 134 580 244V368H60" fill="#985a42"/>
    <path d="M60 288 211 211 282 262 340 174 389 230 477 174 580 235V368H60" fill="#673b2d"/>
    <path d="M60 296 187 265 364 291 514 215 580 226V368H60" fill="#321f1b"/>
    <path d="M142 267Q242 277 293 208T470 132" stroke="#ffdda4" stroke-dasharray="7 6" stroke-width="3" fill="none"/>
    ${[
      [142, 267, 'Patio'],
      [293, 208, 'Acantilado'],
      [470, 132, 'Cima'],
    ]
      .map(
        ([x, y, n]) =>
          `<circle cx="${x}" cy="${y}" r="11" fill="#ffdda4" stroke="#44281f" stroke-width="5"/>
      <g text-anchor="middle">${caja(x - 62, y + 16, 124, 35, 8, '#331f1bf5')}${texto(x, y + 40, n, 18)}</g>`,
      )
      .join('')}
  </g>`;
}

function mostradores() {
  return ventana(
    'Aeropuerto   /   Check-in',
    [4, 2, 3]
      .map(
        (n, i) =>
          texto(
            110,
            169 + i * 65,
            traducirIlustracion('Fila 0') + (i + 1),
            21,
            i === 1 ? arena : tenue,
          ) +
          repetir(
            n,
            (
              j,
            ) => `<g fill="${i === 1 ? arena : tenue}" transform="translate(${238 + j * 52} ${158 + i * 65})">
      <circle cy="-8" r="8"/><path d="M-13 14a13 13 0 0 1 26 0Z"/></g>`,
          ) +
          (i === 1 ? texto(348, 235, '←  Siguiente', 20, arena) : ''),
      )
      .join(''),
  );
}

const graficos = {
  codix: [() => codix(false), () => codix(true), () => terminal(false)],
  mattheme: [() => montes(true), paleta, () => terminal(true)],
  luca: [luca, balance, alerta],
  wellhub: [
    wellhub,
    flujo,
    () =>
      tabla('Wellhub   /   Diciembre', [
        ['Sin corte', '64.050 hechos'],
        ['Con corte', '64.050 hechos'],
        ['Diferencia', '0 hechos'],
      ]),
  ],
  monte: [
    () => montes(false),
    camino,
    () =>
      tabla('Monte Hua   /   Progreso', [
        ['01   El patio', '02:14'],
        ['02   El acantilado', '04:32'],
        ['03   La cima', 'Disponible'],
      ]),
  ],
  uees: [
    uees,
    () =>
      ventana(
        'UEES   /   Asistente',
        `
    ${caja(193, 136, 334, 55, 15, '#4d3e32')}${texto(217, 171, '¿Qué documentos necesito?', 20)}
    ${texto(111, 239, 'Elige un trámite para consultar', 21)}
    ${texto(111, 270, 'los requisitos de tu solicitud.', 21)}
    ${texto(111, 315, 'Ver catálogo   →', 18, arena)}`,
      ),
    () =>
      tabla('UEES   /   Seguimiento', [
        ['01   Solicitud', 'Enviada'],
        ['02   Facultad', 'En revisión'],
        ['03   Consejo', 'Pendiente'],
      ]),
  ],
  airport: [
    airport,
    mostradores,
    () =>
      tabla('Equipaje   /   Vuelo GYE–UIO', [
        ['M001', 'Pasajero P001'],
        ['M002', 'Pasajero P001'],
        ['M003', 'Pasajero P002'],
      ]),
  ],
};

function contorno() {
  return `<g class="project-rings" stroke="${arena}" fill="none" stroke-width=".95">
      ${repetir(
        24,
        (i) =>
          `<ellipse cx="320" cy="200" rx="303" ry="${98 + 3.7 * i}" transform="rotate(${i * 1.1 - 18} 320 200)" opacity="${0.13 + i * 0.006}"/>`,
      )}
      <path class="ring-marks" d="M38 70h18m-9-9v18M586 327h18m-9-9v18M571 52h12m-6-6v12M70 345h12m-6-6v12"/>
    </g>`;
}

export function ilustrar(id, indice = 0, formato = 'portada') {
  const mini = formato === 'mini';
  // Cada SVG necesita identificadores únicos cuando la ficha se superpone a la galería.
  const prefijo = `${formato}-${id}-${indice}-`;
  const dibujo = graficos[id][indice]()
    .replaceAll('id="', 'id="' + prefijo)
    .replaceAll('url(#', 'url(#' + prefijo);
  return `<svg class="project-art" viewBox="0 0 640 400" aria-hidden="true">
    <defs><linearGradient id="${prefijo}panel-${id}" x2=".8" y2="1">
      <stop stop-color="#40372f"/><stop offset="1" stop-color="#211e1b"/>
    </linearGradient></defs>
    ${mini ? '' : contorno()}
    <g class="project-drawing">${dibujo}</g>
  </svg>`;
}
