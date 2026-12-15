import { $, $$, tour, quick, contact, motion } from './dom.js';
import { iniciarDesplazamiento } from './desplazamiento.js';

export function iniciarRecorrido() {
  iniciarDesplazamiento();
  const tourButton = $('#tour-button');
  const quickButton = $('#quick-button');
  $('#contact-button').onclick = () => contact.showModal();
  $('.close', contact).onclick = () => contact.close();
  contact.addEventListener('click', (e) => {
    const r = contact.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      contact.close();
  });

  // El movimiento es opcional y nunca intercepta el desplazamiento.
  let paused = motion.matches;
  const control = $('.motion-toggle');
  function setMotion(frozen) {
    paused = frozen;
    document.body.classList.toggle('paused', paused);
    const action = paused ? 'Activar animaciones' : 'Pausar animaciones';
    control.title = action;
    control.setAttribute('aria-label', action);
    window.dispatchEvent(new Event('motionchange'));
    schedule();
  }
  control.onclick = () => setMotion(!paused);
  motion.addEventListener('change', () => setMotion(motion.matches));

  const scenes = $$('.scene');
  const heading = $('.headline');
  const sectionTitles = $$('.section-title');
  const clamp = (value) => Math.max(0, Math.min(1, value));
  function smooth(value) {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  }
  let queued = false;

  function paint() {
    queued = false;
    if (tour.hidden) return;
    const y = scrollY,
      vh = innerHeight,
      narrow = innerWidth <= 760;
    document.documentElement.style.setProperty(
      '--read',
      y / Math.max(1, document.documentElement.scrollHeight - vh),
    );
    const ratio = paused ? 0 : clamp(y / $('.hero').offsetHeight);
    heading.style.transform =
      'translateY(' + ratio * vh * 0.135 + 'px) scale(' + (1 - 0.075 * ratio) + ')';
    heading.style.opacity = 1 - smooth((ratio - 0.24) / 0.48);

    for (const title of sectionTitles) {
      const r = title.getBoundingClientRect();
      const t = paused ? 1 : smooth((vh - r.top) / (vh * 0.3));
      $('span', title).style.transform = 'scaleX(' + t + ')';
      $('small', title).style.transform = 'translateX(' + -30 * (1 - t) + 'px)';
      title.style.opacity = 0.05 + 0.95 * t;
    }
    for (const scene of scenes) {
      const rect = scene.getBoundingClientRect();
      if (!paused && (rect.top > vh + 150 || rect.bottom < -150)) continue;
      const flip = scene.classList.contains('flip') ? -1 : 1;
      const art = $('.art', scene);
      for (const [index, block] of Array.from(scene.children).entries()) {
        const direction = index ? flip : -flip;
        const top = rect.top + block.offsetTop;
        const entry = paused
          ? 0
          : 1 - smooth((vh - top) / Math.min(vh * 0.45, block.offsetHeight * 0.75 + 105));
        const exit = paused ? 0 : smooth((vh * 0.28 - top - block.offsetHeight) / (vh * 0.33));
        const delta = entry - exit;
        const dx = direction * (narrow ? 24 : 112) * delta;
        const isArt = block === art;
        const angle = isArt ? direction * delta * 28 : 0;
        const scale = isArt ? 1 - 0.2 * entry - 0.07 * exit : 1;
        block.style.transform =
          'translate3d(' +
          dx +
          'px,' +
          delta * (isArt ? 38 : 20) +
          'px,0) rotateY(' +
          angle +
          'deg) scale(' +
          scale +
          ')';
        block.style.opacity = 1 - 0.95 * Math.max(entry, exit);
        if (!isArt) {
          Array.from(block.children).forEach((child, i) => {
            const via = paused
              ? 0
              : 1 - smooth((vh - top - child.offsetTop) / Math.min(vh * 0.25, 182));
            child.style.transform = 'translateY(' + via * 22 + 'px)';
            child.style.opacity = 1 - 0.95 * via;
          });
        } else {
          const orbit = paused
            ? 0
            : Math.max(-1, Math.min(1, (top + block.offsetHeight * 0.5 - vh * 0.53) / (vh * 0.68)));
          art.style.setProperty('--drift', orbit * 72 + 'px');
          art.style.setProperty('--spin', orbit * 112 + 'deg');
          art.style.setProperty('--tilt', orbit * 10 + 'deg');
        }
      }
    }
  }
  function schedule() {
    if (!queued) {
      queued = true;
      requestAnimationFrame(paint);
    }
  }
  function resize() {
    if (!tour.hidden) schedule();
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', resize);

  new ResizeObserver(schedule).observe(tour);
  document.fonts.ready.then(resize);
  setMotion(paused);

  let readingPoint = 0;
  function mode(isQuick) {
    if (isQuick === tour.hidden) return;
    if (isQuick) readingPoint = scrollY;
    tour.hidden = isQuick;
    quick.hidden = !isQuick;
    document.body.classList.toggle('compact', isQuick);
    tourButton.setAttribute('aria-pressed', String(!isQuick));
    quickButton.setAttribute('aria-pressed', String(isQuick));
    window.scrollTo({ top: isQuick ? 0 : readingPoint, behavior: 'instant' });
    if (!isQuick) resize();
  }
  function visit(id, animate = true) {
    if (id === 'resumen') {
      mode(true);
      return;
    }
    mode(false);
    const target = document.getElementById(id) || $('.hero');
    const job = target.classList.contains('scene');
    const top = target.getBoundingClientRect().top + scrollY - $('.topbar').offsetHeight;
    const space = innerHeight - $('.topbar').offsetHeight - target.offsetHeight;
    const dest = job ? top - Math.max(0, space * 0.5) : top;
    window.scrollTo({
      top: Math.max(0, dest),
      behavior: animate && !paused ? 'smooth' : 'instant',
    });
    target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
    schedule();
  }
  function changeHash(id) {
    history.replaceState(null, '', '#' + id);
  }
  tourButton.onclick = () => {
    if (tour.hidden) {
      mode(false);
      changeHash(lastSection());
    }
  };
  quickButton.onclick = () => {
    mode(true);
    changeHash('resumen');
  };
  function lastSection() {
    return (
      $$('.hero,.chapter,.scene')
        .filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.42)
        .at(-1)?.id || 'inicio'
    );
  }
  $$('a[href^="#"]:not(.skip)').forEach(
    (link) =>
      (link.onclick = (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
        e.preventDefault();
        const id = link.hash.slice(1);
        changeHash(id);
        visit(id);
      }),
  );
  window.addEventListener('hashchange', () => visit(location.hash.slice(1)));
  if (location.hash) {
    const initialId = location.hash.slice(1);
    visit(initialId, false);
    // Al cargar las fuentes puede cambiar la altura de las experiencias anteriores.
    if (initialId !== 'inicio' && initialId !== 'resumen') {
      const initialY = scrollY;
      document.fonts.ready.then(() => {
        if (location.hash === '#' + initialId && Math.abs(scrollY - initialY) < 2) {
          visit(initialId, false);
        }
      });
    }
  }
  resize();
}
