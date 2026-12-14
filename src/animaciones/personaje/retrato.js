import { crearCapas } from './capas.js';
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Las secciones de cada trazo siguen la curva. El radio variable permite
// afinar tanto las puntas del pelo como el borde inferior de las gafas.
function trazo(parent, mat, puntos, radios, fondo = 1, cerrado = false) {
  const curva = new T.CatmullRomCurve3(
    puntos.map((p) => new T.Vector3(...p)),
    cerrado,
  );
  const n = 40,
    lados = 12;
  const geo = new T.TubeGeometry(curva, n, 1, lados, cerrado);
  const pos = geo.attributes.position;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const p = curva.getPointAt(u);
    const k = u * (radios.length - 1);
    const j = Math.min(Math.floor(k), radios.length - 2);
    const r = T.MathUtils.lerp(radios[j], radios[j + 1], k - j);
    for (let a = 0; a <= lados; a++) {
      const idx = i * (lados + 1) + a;
      pos.setXYZ(
        idx,
        p.x + (pos.getX(idx) - p.x) * r,
        p.y + (pos.getY(idx) - p.y) * r,
        p.z + (pos.getZ(idx) - p.z) * r * fondo,
      );
    }
  }
  geo.computeVertexNormals();
  parent.add(new T.Mesh(geo, mat));
}

export function retrato(head, tools) {
  const { oval, material, skin, ear, frame, ivory, stroke } = tools;
  const pelo = material('#271e21'),
    iris = material('#442923', 0.39),
    pupila = material('#160f14', 0.3);
  const bisagra = material('#f4e1bc', 0.28, 0.48);
  const geo = new RoundedBoxGeometry(1.72, 1.89, 1.51, 12, 0.69);
  const pos = geo.attributes.position,
    colores = [];
  const tono = new T.Color('#ffffff'),
    sombra = new T.Color('#aa9797');
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const menton = Math.max(0, -y - 0.18);
    pos.setX(i, x * (1 - 0.189 * menton));
    pos.setY(i, y + 0.21 * menton * menton * x * x - 0.047 * menton * menton);
    const barba = T.MathUtils.smoothstep(menton + 0.52 * x * x, 0.42, 0.788);
    colores.push(
      ...tono
        .setRGB(1, 1, 1)
        .lerp(sombra, barba * 0.88)
        .toArray(),
    );
  }
  geo.setAttribute('color', new T.Float32BufferAttribute(colores, 3));
  geo.computeVertexNormals();
  const cara = skin.clone();
  cara.vertexColors = true;
  head.add(new T.Mesh(geo, cara));
  crearCapas(head, tools);
  const eyes = [];
  for (const s of [-1, 1]) {
    oval(head, skin, s * 0.841, -0.17, -0.024, 0.157, 0.233, 0.134);
    oval(head, ear, s * 0.889, -0.165, 0.079, 0.074, 0.134, 0.039);
    const eye = new T.Group();
    eye.position.set(s * 0.347, -0.073, 0.735);
    head.add(eye);
    eyes.push(eye);
    oval(eye, iris, 0, 0, 0, 0.091, 0.098, 0.058);
    oval(eye, pupila, 0, 0.004, 0.024, 0.072, 0.078, 0.046);
    oval(eye, ivory, -0.021, 0.034, 0.068, 0.019, 0.02, 0.012);
    const espejo = (points) => points.map(([x, y, z]) => [x * s, y, z]);
    trazo(
      head,
      pelo,
      espejo([
        [0.134, 0.181, 0.754],
        [0.227, 0.229, 0.761],
        [0.37, 0.249, 0.742],
        [0.531, 0.211, 0.674],
        [0.627, 0.13, 0.595],
      ]),
      [0.007, 0.051, 0.057, 0.051, 0.036, 0.005],
      0.88,
    );
    // Montura oscura con las esquinas superiores elevadas y remaches claros.
    trazo(
      head,
      frame,
      espejo([
        [0.087, 0.003, 0.863],
        [0.185, 0.093, 0.858],
        [0.403, 0.118, 0.841],
        [0.628, 0.081, 0.796],
        [0.7, -0.045, 0.781],
        [0.63, -0.277, 0.797],
        [0.397, -0.383, 0.832],
        [0.168, -0.306, 0.858],
        [0.081, -0.131, 0.872],
      ]),
      [0.031, 0.026, 0.022, 0.034, 0.022, 0.018, 0.017, 0.018, 0.02, 0.025, 0.031],
      1,
      true,
    );
    stroke(
      head,
      frame,
      espejo([
        [0.632, 0.054, 0.79],
        [0.742, 0.065, 0.762],
        [0.844, 0.031, 0.489],
        [0.907, -0.006, 0.066],
      ]),
      0.03,
    );
    oval(head, frame, s * 0.704, 0.051, 0.772, 0.073, 0.046, 0.039);
    oval(head, bisagra, s * 0.702, 0.057, 0.81, 0.034, 0.012, 0.012);
  }
  stroke(
    head,
    frame,
    [
      [-0.107, 0.012, 0.859],
      [0, 0.032, 0.873],
      [0.107, 0.012, 0.859],
    ],
    0.03,
  );
  oval(head, skin, 0, -0.259, 0.763, 0.112, 0.088, 0.104);
  oval(head, material('#c86d68'), 0, -0.514, 0.71, 0.144, 0.052, 0.034);
  trazo(
    head,
    material('#753838'),
    [
      [-0.19, -0.45, 0.717],
      [-0.093, -0.481, 0.741],
      [0, -0.484, 0.747],
      [0.099, -0.48, 0.74],
      [0.193, -0.444, 0.717],
    ],
    [0.003, 0.016, 0.021, 0.018, 0.003],
  );
  return eyes;
}
