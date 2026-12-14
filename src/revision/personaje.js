import { colores, predeterminado } from './paleta.js';
import { retrato } from './retrato.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { contact, isPaused, tour } from '../dom.js';

// Un ciclo de cinco segundos. Sin WebGL se usan fotogramas de la misma escena.
const periodo = 5;
export function escena(canvas, context, ancho = 624) {
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setSize(ancho, ancho / 1.3, false);
  canvas.addEventListener('ampliar', () => {
    const zoom = canvas.closest('dialog');
    renderer.setSize(zoom ? 936 : ancho, zoom ? 720 : ancho / 1.3, false);
  });
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-2.34, 2.34, 1.8, -1.8, 0.1, 40);
  camera.position.set(0, 1.55, 10);
  camera.lookAt(0, 0, 0);
  const model = new T.Group();
  scene.add(model);
  model.rotation.y = 0.197;

  function material(color, roughness = 0.63, metalness = 0) {
    return new T.MeshStandardMaterial({ color, roughness, metalness });
  }
  const skin = material('#e29c80'),
    ear = material('#c47660');
  const tejido = material(colores[predeterminado].tela, 0.82),
    seam = material('#b0825c'),
    ivory = material('#fff2cd');
  const frame = material('#211e21', 0.32),
    caseMetal = material('#474448', 0.35, 0.42),
    gold = material('#ffd89a', 0.45, 0.14);
  const sphere = new T.SphereGeometry(1, 32, 24);
  function mesh(parent, geo, mat, x, y, z) {
    const obj = new T.Mesh(geo, mat);
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  function oval(parent, mat, x, y, z, w, h, d, angle = 0) {
    const obj = mesh(parent, sphere, mat, x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.z = angle;
    return obj;
  }
  function box(parent, mat, x, y, z, w, h, d, r) {
    return mesh(parent, new RoundedBoxGeometry(w, h, d, 4, r), mat, x, y, z);
  }
  function stroke(parent, mat, points, r = 0.02) {
    const curve = new T.CatmullRomCurve3(points.map((p) => new T.Vector3(...p)));
    return mesh(parent, new T.TubeGeometry(curve, 24, r, 8, false), mat, 0, 0, 0);
  }
  const saco = new T.Group(),
    sudadera = new T.Group();
  model.add(saco, sudadera);
  const grafito = material('#363743', 0.84),
    solapa = material('#474754', 0.88),
    camisa = material('#fffbef');
  oval(model, skin, 0, -0.647, 0, 0.302, 0.41, 0.392);
  oval(saco, grafito, 0, -1.154, -0.067, 0.958, 0.494, 0.541);
  oval(sudadera, tejido, 0, -1.17, -0.04, 0.97, 0.5, 0.62);
  oval(sudadera, seam, 0, -0.71, -0.17, 0.91, 0.33, 0.63);
  function pieza(mat, puntos, z) {
    const forma = new T.Shape(puntos.map(([x, y]) => new T.Vector2(x, y)));
    const geo = new T.ExtrudeGeometry(forma, {
      depth: 0.03,
      bevelSize: 0.014,
      bevelThickness: 0.012,
      bevelSegments: 3,
    });
    mesh(saco, geo, mat, 0, 0, z);
  }
  pieza(
    camisa,
    [
      [-0.335, -0.645],
      [0, -0.829],
      [0.335, -0.645],
      [0.28, -1.35],
      [-0.28, -1.35],
    ],
    0.446,
  );
  const hands = [];
  for (const s of [-1, 1]) {
    const lado = (mat, puntos, z) =>
      pieza(
        mat,
        puntos.map(([x, y]) => [x * s, y]),
        z,
      );
    lado(
      solapa,
      [
        [0.364, -0.536],
        [0.64, -0.735],
        [0.452, -0.824],
        [0.601, -0.897],
        [0.141, -1.41],
        [0.064, -1.41],
      ],
      0.512,
    );
    lado(
      camisa,
      [
        [0.32, -0.557],
        [0.36, -0.814],
        [0.251, -0.942],
        [0.056, -0.825],
      ],
      0.554,
    );
    oval(sudadera, tejido, s * 0.39, -0.76, 0.16, 0.57, 0.21, 0.5, s * 0.37);
    for (const [grupo, tela] of [
      [saco, grafito],
      [sudadera, tejido],
    ]) {
      oval(grupo, tela, s * 0.852, -1.227, 0.109, 0.308, 0.55, 0.326, s * 0.486);
      oval(grupo, tela, s * 0.927, -1.433, 0.391, 0.369, 0.219, 0.259);
    }
    hands.push(oval(model, skin, s * 0.665, -1.409, 0.785, 0.278, 0.135, 0.211));
    oval(sudadera, gold, s * 0.37, -0.782, 0.655, 0.05, 0.05, 0.025);
    stroke(
      sudadera,
      ivory,
      [
        [s * 0.37, -0.782, 0.665],
        [s * 0.361, -0.99, 0.682],
        [s * 0.4, -1.31, 0.58],
      ],
      0.026,
    );
  }
  const head = new T.Group();
  model.add(head);
  const { eyes, capas, anterior } = retrato(head, {
    oval,
    material,
    skin,
    ear,
    frame,
    ivory,
    stroke,
  });
  const mesa = box(model, material('#886345'), 0, -1.7, 0.47, 2.87, 0.13, 1.68, 0.063);
  mesa.rotation.y = -0.1;
  const laptop = new T.Group();
  model.add(laptop);
  laptop.position.set(-0.063, -1.561, 1.115);
  laptop.rotation.y = -0.1;
  box(laptop, caseMetal, 0, 0, -0.24, 2.05, 0.09, 0.93, 0.04);
  const lid = new T.Group();
  laptop.add(lid);
  lid.rotation.x = 0.162;
  lid.scale.set(0.97, 0.795, 1);
  laptop.scale.x = 0.859;
  box(lid, caseMetal, 0, 0.53, 0.14, 1.95, 1.1, 0.095, 0.045);
  box(lid, frame, 0, 0.035, 0.14, 1.98, 0.065, 0.1, 0.03);
  // El monograma de la cabecera, en relieve sobre la tapa.
  const eme = new T.Shape();
  eme.moveTo(-0.263, 0.43);
  for (const [x, y] of [
    [-0.263, 0.678],
    [-0.2, 0.678],
    [-0.132, 0.52],
    [-0.071, 0.678],
    [-0.01, 0.678],
    [-0.01, 0.43],
    [-0.06, 0.43],
    [-0.06, 0.588],
    [-0.11, 0.459],
    [-0.156, 0.459],
    [-0.211, 0.588],
    [-0.211, 0.43],
  ])
    eme.lineTo(x, y);
  eme.closePath();
  mesh(lid, new T.ShapeGeometry(eme), gold, 0, 0, 0.196);
  const ce = mesh(lid, new T.TorusGeometry(0.102, 0.026, 10, 40, 5.23), gold, 0.133, 0.554, 0.196);
  ce.rotation.z = 0.526;
  ce.scale.y = 1.042;
  oval(lid, gold, 0.274, 0.457, 0.196, 0.032, 0.032, 0.017);
  scene.add(new T.HemisphereLight(0xfff8e8, 0xeac3a1, 1.5));
  function light(c, strength, x, y, z) {
    const l = new T.DirectionalLight(c, strength);
    l.position.set(x, y, z);
    scene.add(l);
  }
  light(0xffede2, 2.3, -4, 6, 4);
  light(0xffce91, 4.45, 3, 3, -3);
  light(0xc9dbff, 0.75, 2, 0, 3);
  light(0xcddaff, 1.62, -4, 2, -3);
  const glow = new T.PointLight(0xffdda8, 0.36, 2);
  glow.position.set(0.16, -0.35, 1.25);
  scene.add(glow);
  model.position.y = 0.085;
  model.scale.setScalar(0.9);

  const sin = Math.sin;
  return (t, estilo = 'sudadera', corte = 'capas', color = predeterminado) => {
    capas.visible = corte === 'capas';
    anterior.visible = corte === 'anterior';
    tejido.color.set(colores[color].tela);
    seam.color.copy(tejido.color).multiplyScalar(0.58);
    sudadera.visible = estilo === 'sudadera';
    saco.visible = !sudadera.visible;
    const look = (1 + Math.tanh(5 * (sin(t * 1.257 - 1.45) - 0.58))) / 2;
    head.rotation.set(
      0.135 - look * 0.246 + 0.027 * sin(2.514 * t),
      -0.12 * look - 0.08 + 0.05 * sin(t * 2.514),
      0.019 + 0.031 * sin(t * 1.257),
    );
    head.position.y = 0.324 + 0.02 * sin(2.514 * t);
    const blink = 1 - 0.97 * Math.pow(Math.max(0, Math.cos((t - 1) * 2.514)), 160);
    eyes.forEach((eye) => {
      eye.scale.y = blink;
      eye.position.y = -0.096 + 0.051 * look;
    });
    hands.forEach((hand, i) => {
      hand.position.y = -1.422 + 0.04 * (1 - look) * sin(t * 13.823 + i * 3);
    });
    renderer.render(scene, camera);
  };
}

// Cada mitad tiene la misma línea temporal. Solo se necesitan los dos
// archivos correspondientes al peinado y el vestuario seleccionados.
function prepararFotogramas(canvas, variantes) {
  const ctx = canvas.getContext('2d');
  canvas.width = 390;
  canvas.height = 300;
  const fuentes = variantes ?? {
    './frames/capas.webp': new URL('./frames/capas.webp', import.meta.url).href,
    './frames/grafito.webp': new URL('./frames/grafito.webp', import.meta.url).href,
  };
  function cargar(nombre) {
    const imagen = new Image();
    imagen.src = fuentes['./frames/' + nombre + '.webp'];
    return imagen.decode().then(() => imagen);
  }
  let parteAlta, parteBaja;
  return async (estilo, corte, color) => {
    const ropa = estilo === 'sudadera' ? color : 'saco';
    if (parteAlta?.nombre !== corte) parteAlta = { nombre: corte, imagen: cargar(corte) };
    if (parteBaja?.nombre !== ropa) parteBaja = { nombre: ropa, imagen: cargar(ropa) };
    const partes = await Promise.all([parteAlta.imagen, parteBaja.imagen]);
    return (t) => {
      const n = Math.floor((t * 100) / periodo) % 100;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let y = 0;
      for (const imagen of partes) {
        const w = imagen.width / 10,
          h = imagen.height / 10;
        ctx.drawImage(
          imagen,
          (n % 10) * w,
          Math.floor(n / 10) * h,
          w,
          h,
          (canvas.width - w) / 2,
          y,
          w,
          h,
        );
        y += h;
      }
    };
  };
}

export function crearPersonaje(canvas, variantes) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  const escena3D = context && escena(canvas, context);
  const cargar = !context && prepararFotogramas(canvas, variantes);
  let dibujar, seleccion;
  async function vestir(estilo, corte, color) {
    const clave = [estilo, corte, color].join('/');
    if (seleccion === clave) return;
    seleccion = clave;
    const renderizar = escena3D
      ? (t) => escena3D(t, estilo, corte, color)
      : await cargar(estilo, corte, color);
    if (seleccion !== clave) return;
    dibujar = renderizar;
    Object.assign(canvas.dataset, { estilo, corte, color });
    last = 0;
    request();
  }
  let t = 0,
    last = 0,
    visible = false,
    ticket;
  function render(now) {
    ticket = 0;
    if (!dibujar || !visible || tour.hidden || document.hidden || contact.open || canvas.hidden) {
      last = 0;
      return;
    }
    if (!isPaused() && last && now - last < 32) {
      request();
      return;
    }
    if (!isPaused() && last) t += Math.min(0.08, (now - last) / 1000);
    last = now;
    dibujar(t % periodo);
    if (!isPaused()) request();
  }
  function request() {
    if (!ticket) ticket = requestAnimationFrame(render);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(canvas);
  canvas.addEventListener('ampliar', request);
  document.addEventListener('visibilitychange', request);
  window.addEventListener('motionchange', request);
  contact.addEventListener('close', request);
  return vestir;
}
