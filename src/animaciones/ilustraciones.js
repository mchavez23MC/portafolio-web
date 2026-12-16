import { $, $$, tour, contact, isPaused } from '../dom.js';
export function iniciarIlustraciones() {
  // Ilustraciones vectoriales. Cada grupo se desplaza según su profundidad.
  function drawing(kind) {
    const grid = Array.from({ length: 5 }, (_, i) => {
      const r = 76 + 31 * i;
      return (
        '<circle cx="240" cy="240" r="' +
        r +
        '" stroke-opacity=".15" stroke-dasharray="' +
        (i % 2 ? '3 7' : '1 0') +
        '"/>'
      );
    }).join('');
    const marks = Array.from(
      { length: 60 },
      (_, i) =>
        '<path transform="rotate(' +
        i * 6 +
        ' 240 240)" d="M240 27v' +
        (i % 5 ? '4' : '11') +
        '" stroke-opacity="' +
        (i % 5 ? '.28' : '.6') +
        '"/>',
    ).join('');
    const layer = (factor, shape) =>
      '<g class="layer" style="--factor:' + factor + '">' + shape + '</g>';
    const art = { product, web, backend }[kind](layer);
    return `<svg viewBox="0 0 480 480" aria-hidden="true">
    <g class="orbit">${grid}${marks}
      <circle cx="102" cy="88" r="4" fill="currentColor"/>
      <circle cx="418" cy="342" r="4" fill="currentColor"/>
    </g>${art}
    <g class="replay" transform="translate(433 433)">
      <circle r="19" fill="#241f1c" stroke-opacity=".55"/>
      <path d="M-8 -7v6h6M-8 -1a8 8 0 1 1 1 5" stroke-width="1.8"/>
    </g>
  </svg>`;
  }

  // Las líneas luminosas recorren los propios trazos del dibujo.
  const trace = (d) => `<path class="trace" d="${d}" pathLength="1" stroke="#ffe3b8"
  stroke-width="3.5" stroke-dasharray=".24 1" stroke-dashoffset=".25" opacity="0"/>`;
  const ripple = (x, y, r) => `<circle class="ripple" cx="${x}" cy="${y}" r="${r}" opacity="0"/>`;

  function product(layer) {
    const bubble = (x, flip) => `<g transform="translate(${x} 127) scale(${flip} 1)">
    <g class="bubble">
      <path fill="#2e2721" d="M-48-35H48Q60-35 60-23V22Q60 34 48 34H-10L-33 52V34H-48Q-60 34-60 22V-23Q-60-35-48-35Z"/>
      <path class="message" d="M-37-9h74M-37 8h45" stroke-width="3"/>
      <g class="typing" fill="#ffdfb5" opacity="0">
        <circle cx="-20" r="4"/><circle r="4"/><circle cx="20" r="4"/>
      </g>
    </g>
  </g>`;
    const left = 'M149 145V202Q149 226 173 226H240';
    const right = 'M331 145V202Q331 226 307 226H240';
    const down = 'M240 226v50';
    return `<path d="${left}${right}${down}" stroke-dasharray="4 5"/>
    ${trace(left)}${trace(right)}${trace(down)}
    ${layer(-0.6, bubble(149, 1))}${layer(0.4, bubble(331, -1))}
    <circle cx="240" cy="226" r="5" fill="currentColor"/>${ripple(240, 226, 21)}
    ${layer(
      0.9,
      `<g class="ticket">
      <rect x="130" y="264" width="220" height="123" rx="12" fill="#332b24"/>
      <rect x="121" y="255" width="220" height="123" rx="12" fill="#201e1c"/>
      <path class="check" d="M147 287l6 6 13-15" pathLength="1" stroke-dasharray="1" stroke-width="3"/>
      <path d="M180 285h105" stroke-width="3"/>
      <g stroke-opacity=".72">
        <path class="copy" d="M146 313h168"/><path class="copy" d="M146 330h150"/><path class="copy" d="M146 347h98"/>
      </g>
      <circle cx="315" cy="285" r="5" fill="currentColor"/>${ripple(156, 285, 24)}
    </g>`,
    )}`;
  }

  function web(layer) {
    return (
      layer(
        -0.65,
        `<rect x="61" y="102" width="301" height="218" rx="14" fill="#25211e"/>
    <path d="M61 138h301M139 138v182"/><path d="M81 164h39M81 180h28M81 196h34M81 212h16" stroke-width="2"/>
    <g fill="currentColor"><circle cx="84" cy="121" r="3"/><circle cx="97" cy="121" r="3"/><circle cx="110" cy="121" r="3"/></g>
    <g class="picture">
      <rect x="160" y="159" width="174" height="85" rx="5" fill="#45372c"/>
      <path d="M161 228l48-45 40 39 26-26 58 44" fill="#302820"/>
      <circle class="sun" cx="259" cy="180" r="9"/>
    </g>
    <path class="copy" d="M160 267h123"/><path class="copy" d="M160 284h90"/>
    ${ripple(212, 217, 32)}
    <g transform="translate(212 217)">
      <path class="pointer" d="M0 0l7 25 5-9 9 10 5-5-10-9 9-4Z" fill="#ffe4be" stroke="#29221d" stroke-width="2" opacity="0"/>
    </g>`,
      ) +
      layer(
        1,
        `<g class="phone">
    <rect x="282" y="188" width="122" height="213" rx="18" fill="#201e1c" stroke-width="2"/>
    <path d="M330 202h26M331 387h24" stroke-width="3"/>
    <g class="picture">
      <rect x="298" y="221" width="90" height="66" rx="4" fill="#3d322a"/>
      <path d="M299 276l31-34 30 36 18-19 9 12"/>
      <circle class="sun" cx="360" cy="240" r="6"/>
    </g>
    <path class="copy" d="M298 307h90"/><path class="copy" d="M298 323h70"/><path class="copy" d="M298 339h84"/>
    <rect class="cta" x="298" y="355" width="43" height="12" rx="4" fill="#eac194"/>
  </g>`,
      )
    );
  }

  function backend(layer) {
    const network = 'M190 170l50-34 50 34';
    const nodes = [
      [190, 170],
      [240, 136],
      [290, 170],
    ]
      .map(
        ([x, y]) =>
          `<circle class="node" cx="${x}" cy="${y}" r="11" fill="#1c1a18" stroke-width="2"/>${ripple(x, y, 25)}`,
      )
      .join('');
    const edge = 'M-130 32L0 97 130 32';
    const slab = (y, tone, top = false) => `<g class="slab">
    <g transform="translate(240 ${y})">
      <path class="edge" d="M-130 32v18L0 115l130-65V32" fill="#33291f"/>
      <path d="M0-97L130-32V32L0 97-130 32v-64Z" fill="${tone}"/>
      <path d="M0 97v18"/>
      <path d="M0-67L89-22V22L0 67-89 22v-44Z" stroke-dasharray="4 6"/>
      ${trace(edge)}
    </g>
    ${top ? `<path d="${network}" stroke-width="2"/>${trace(network)}${nodes}` : ''}
  </g>`;
    return (
      layer(0.92, slab(323, '#241f1c')) +
      layer(0.1, slab(242, '#302820')) +
      layer(-0.85, slab(159, '#3b3027', true))
    );
  }

  // Una línea de tiempo común por escena, con una pausa al final para leer.
  function animateArt(art) {
    const duration = 6400;
    const tracks = [];
    const all = (selector) => $$(selector, art);
    const one = (selector) => $(selector, art);
    function track(el, property, stops, easing = 'ease-in-out') {
      const frames = stops.map(([ms, value]) => ({
        offset: ms / duration,
        [property]: value,
        easing,
      }));
      tracks.push(
        el.animate([{ ...frames[0], offset: 0 }, ...frames, { ...frames.at(-1), offset: 1 }], {
          duration,
          iterations: Infinity,
        }),
      );
    }
    const move = (el, stops) => track(el, 'transform', stops);
    const fade = (el, stops) => track(el, 'opacity', stops);
    function signal(el, t, length) {
      track(
        el,
        'strokeDashoffset',
        [
          [t, 0.25],
          [t + length, -1],
        ],
        'linear',
      );
      fade(el, [
        [t, 0],
        [t + 100, 1],
        [t + length - 100, 1],
        [t + length, 0],
      ]);
    }
    function pulse(el, t) {
      move(el, [
        [t, 'scale(.25)'],
        [t + 700, 'scale(1.25)'],
      ]);
      fade(el, [
        [t, 0],
        [t + 150, 1],
        [t + 700, 0],
      ]);
    }
    function write(el, t) {
      move(el, [
        [t, 'scaleX(1)'],
        [t + 350, 'scaleX(.08)'],
        [t + 950, 'scaleX(1)'],
      ]);
    }

    if (art.dataset.art === 'product') {
      all('.bubble').forEach((bubble, i) => {
        const t = 120 + i * 710;
        move(bubble, [
          [t, 'none'],
          [t + 460, 'translateY(-13px) scale(1.08)'],
          [t + 1250, 'none'],
        ]);
        fade($('.message', bubble), [
          [t, 1],
          [t + 200, 0],
          [t + 820, 0],
          [t + 1060, 1],
        ]);
        fade($('.typing', bubble), [
          [t, 0],
          [t + 240, 1],
          [t + 750, 1],
          [t + 930, 0],
        ]);
        $$('.typing circle', bubble).forEach((dot, j) => {
          const start = t + 170 + j * 125;
          move(dot, [
            [start, 'none'],
            [start + 210, 'translateY(-10px)'],
            [start + 440, 'none'],
          ]);
        });
      });
      const [left, right, down] = all('.trace');
      signal(left, 1310, 1180);
      signal(right, 1880, 740);
      pulse(all('.ripple')[0], 2310);
      signal(down, 2460, 420);
      move(one('.ticket'), [
        [2450, 'none'],
        [2970, 'translateY(12px) scale(1.05)'],
        [4240, 'none'],
      ]);
      all('.copy').forEach((el, i) => write(el, 2370 + i * 150));
      track(one('.check'), 'strokeDashoffset', [
        [2130, 0],
        [2480, 1],
        [3580, 1],
        [4030, 0],
      ]);
      pulse(all('.ripple')[1], 3810);
    } else if (art.dataset.art === 'web') {
      const cursor = one('.pointer');
      fade(cursor, [
        [160, 0],
        [510, 1],
        [1740, 1],
        [2170, 0],
      ]);
      move(cursor, [
        [160, 'translate(-74px,54px)'],
        [1120, 'none'],
        [1280, 'scale(.75)'],
        [1470, 'none'],
        [2170, 'translate(55px,44px)'],
      ]);
      pulse(one('.ripple'), 1250);
      move(one('.phone'), [
        [1150, 'none'],
        [2350, 'translate(22px,-33px) rotate(4deg) scale(1.09)'],
        [3340, 'translate(14px,-26px) rotate(-2deg) scale(1.09)'],
        [4530, 'none'],
      ]);
      all('.picture').forEach((picture, i) => {
        const t = 1260 + i * 710;
        move(picture, [
          [t, 'none'],
          [t + 420, 'scale(.72,.9)'],
          [t + 1030, 'none'],
        ]);
        track($('.sun', picture), 'fill', [
          [t, 'transparent'],
          [t + 480, '#ffe0ad'],
          [t + 1770, '#ffe0ad'],
          [t + 2290, 'transparent'],
        ]);
      });
      all('.copy').forEach((el, i) => write(el, 1320 + i * 180 + (i >= 2 ? 460 : 0)));
      move(one('.cta'), [
        [2950, 'none'],
        [3510, 'scale(1.3,1.15)'],
        [3970, 'none'],
      ]);
    } else {
      all('.slab').forEach((slab, i) => {
        const t = 250 + (2 - i) * 240;
        const spread = 'translateY(' + (1 - i) * 35 + 'px)';
        move(slab, [
          [t, 'none'],
          [t + 880, spread],
          [3460 + i * 170, spread],
          [4350 + i * 170, 'none'],
        ]);
        const start = 1540 + (2 - i) * 620;
        signal($('.trace', slab), start, 970);
        track($('.edge', slab), 'fill', [
          [start, '#33291f'],
          [start + 460, '#b47b48'],
          [start + 1170, '#33291f'],
        ]);
      });
      signal(all('.trace').at(-1), 470, 1300);
      all('.node').forEach((node, i) => {
        const t = 380 + i * 490;
        track(node, 'fill', [
          [t, '#1c1a18'],
          [t + 300, '#ffe0ad'],
          [t + 1060, '#1c1a18'],
        ]);
        pulse(all('.ripple')[i], t + 120);
      });
    }
    return tracks;
  }

  // Al salir de pantalla se descartan las animaciones y queda el SVG completo.
  const visible = new Set();
  const playing = new Map();
  const dibujos = $$('.art');
  function updateArt() {
    for (const art of dibujos) {
      art.disabled = isPaused();
      if (!visible.has(art) || isPaused() || tour.hidden) {
        playing.get(art)?.forEach((track) => track.cancel());
        playing.delete(art);
      } else if (
        contact.open ||
        document.hidden ||
        document.body.classList.contains('desplazando')
      ) {
        playing.get(art)?.forEach((track) => track.pause());
      } else if (playing.has(art)) {
        playing.get(art).forEach((track) => track.play());
      } else {
        playing.set(art, animateArt(art));
      }
    }
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.intersectionRatio >= 0.35) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      updateArt();
    },
    { threshold: [0, 0.35] },
  );

  for (const art of dibujos) {
    art.innerHTML = drawing(art.dataset.art);
    art.addEventListener('click', () => {
      visible.add(art);
      updateArt();
      playing.get(art)?.forEach((track) => {
        track.currentTime = 0;
      });
    });
    observer.observe(art);
  }
  window.addEventListener('scrollactivity', updateArt);
  window.addEventListener('motionchange', updateArt);
  document.addEventListener('visibilitychange', updateArt);
  const changes = new MutationObserver(updateArt);
  changes.observe(contact, { attributes: true, attributeFilter: ['open'] });
  changes.observe(tour, { attributes: true, attributeFilter: ['hidden'] });
  updateArt();
}
