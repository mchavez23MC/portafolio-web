import { t } from './idioma.js';
import { $, $$, tour, quick, contact, motion } from './dom.js';

export function iniciarRecorrido(seccionDeLectura) {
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
    const action = t(paused ? 'Activar animaciones' : 'Pausar animaciones');
    control.title = action;
    control.setAttribute('aria-label', action);
    window.dispatchEvent(new Event('motionchange'));
    schedule();
  }
  control.onclick = () => setMotion(!paused);
  motion.addEventListener('change', () => setMotion(motion.matches));

  const medidor = $('.meter');
  let recorrido = 1;
  let frame = 0;
  let reposo;
  function schedule() {
    if (frame || tour.hidden) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      medidor.style.transform = `scaleX(${Math.min(1, scrollY / recorrido)})`;
    });
  }
  function resize() {
    recorrido = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    schedule();
  }
  function movimiento(activo) {
    if (document.body.classList.contains('desplazando') === activo) return;
    document.body.classList.toggle('desplazando', activo);
    window.dispatchEvent(new Event('scrollactivity'));
  }
  window.addEventListener(
    'scroll',
    () => {
      if (tour.hidden) return;
      movimiento(true);
      clearTimeout(reposo);
      reposo = setTimeout(() => movimiento(false), 150);
      schedule();
    },
    { passive: true },
  );
  window.addEventListener('resize', resize);
  new ResizeObserver(resize).observe(tour);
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
  if (seccionDeLectura) {
    mode(seccionDeLectura === 'resumen');
  } else if (location.hash) {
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
