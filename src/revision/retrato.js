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

function peinado(head, { oval, material }) {
  const base = material('#1b171c', 0.55),
    ondas = material('#231d21', 0.54),
    luz = material('#2c2428', 0.56);
  oval(head, base, 0, 0.47, -0.24, 0.941, 0.766, 0.82);
  for (const s of [-1, 1]) {
    oval(head, base, s * 0.801, 0.43, 0.085, 0.148, 0.56, 0.39, s * 0.06);
    oval(head, base, s * 0.75, 0.66, 0.18, 0.245, 0.399, 0.42, s * 0.09);
  }
  oval(head, base, 0, 0.85, 0.09, 0.88, 0.388, 0.527);
  // Raya irregular, volumen en las sienes y mechón que vuelve hacia la frente.
  trazo(
    head,
    ondas,
    [
      [-0.88, 0.26, 0.28],
      [-0.88, 0.68, 0.4],
      [-0.62, 0.99, 0.4],
      [-0.24, 1.09, 0.4],
      [0.12, 0.92, 0.48],
    ],
    [0.005, 0.133, 0.231, 0.251, 0.189, 0.02],
    1.38,
  );
  trazo(
    head,
    base,
    [
      [-0.83, 0.25, 0.36],
      [-0.72, 0.65, 0.58],
      [-0.42, 0.84, 0.64],
      [-0.12, 1, 0.55],
      [0.18, 0.99, 0.4],
    ],
    [0.01, 0.13, 0.22, 0.245, 0.15, 0.008],
    1.35,
  );
  trazo(
    head,
    ondas,
    [
      [0.89, 0.28, 0.19],
      [0.87, 0.75, 0.27],
      [0.65, 1.02, 0.41],
      [0.3, 1.06, 0.42],
      [0.08, 0.84, 0.53],
    ],
    [0.01, 0.15, 0.216, 0.24, 0.211, 0.01],
    1.44,
  );
  trazo(
    head,
    base,
    [
      [0.85, 0.46, 0.29],
      [0.7, 0.55, 0.59],
      [0.6, 0.84, 0.63],
      [0.37, 1.02, 0.58],
      [0.09, 0.93, 0.55],
    ],
    [0.004, 0.116, 0.181, 0.188, 0.186, 0.01],
    1.12,
  );
  trazo(
    head,
    ondas,
    [
      [-0.215, 0.86, 0.563],
      [0.023, 1.089, 0.587],
      [0.355, 1.093, 0.631],
      [0.468, 0.854, 0.729],
      [0.351, 0.678, 0.804],
      [0.198, 0.592, 0.766],
    ],
    [0.005, 0.158, 0.197, 0.169, 0.092, 0.053, 0.005],
    1.26,
  );
  trazo(
    head,
    base,
    [
      [0.005, 0.97, 0.68],
      [0.237, 1.032, 0.738],
      [0.372, 0.891, 0.792],
      [0.296, 0.718, 0.859],
      [0.121, 0.627, 0.811],
    ],
    [0.004, 0.093, 0.096, 0.091, 0.064, 0.043, 0.003],
  );
  trazo(
    head,
    ondas,
    [
      [-0.09, 0.88, 0.7],
      [-0.29, 0.788, 0.763],
      [-0.544, 0.747, 0.734],
      [-0.696, 0.594, 0.67],
      [-0.81, 0.511, 0.479],
    ],
    [0.004, 0.106, 0.149, 0.118, 0.066, 0.003],
  );
  trazo(
    head,
    ondas,
    [
      [0.482, 1.017, 0.6],
      [0.62, 0.916, 0.69],
      [0.64, 0.7, 0.696],
      [0.722, 0.518, 0.58],
      [0.853, 0.554, 0.464],
    ],
    [0.004, 0.097, 0.109, 0.09, 0.055, 0.003],
  );
  trazo(
    head,
    base,
    [
      [-0.58, 0.732, 0.698],
      [-0.398, 0.652, 0.781],
      [-0.217, 0.704, 0.804],
      [-0.07, 0.845, 0.684],
    ],
    [0.002, 0.057, 0.1, 0.081, 0.002],
  );
  trazo(
    head,
    base,
    [
      [0.538, 1, 0.705],
      [0.585, 0.808, 0.773],
      [0.548, 0.61, 0.761],
      [0.637, 0.453, 0.683],
    ],
    [0.002, 0.092, 0.061, 0.038, 0.002],
  );
  trazo(
    head,
    base,
    [
      [-0.31, 1.019, 0.502],
      [-0.032, 1.116, 0.637],
      [0.27, 1.09, 0.624],
      [0.343, 0.92, 0.641],
      [0.092, 0.861, 0.55],
      [-0.227, 0.84, 0.54],
    ],
    [0.001, 0.132, 0.144, 0.118, 0.082, 0.005],
  );
  trazo(
    head,
    ondas,
    [
      [-0.509, 0.802, 0.646],
      [-0.32, 0.811, 0.779],
      [-0.136, 0.926, 0.837],
      [0.042, 1.17, 0.731],
      [0.263, 1.269, 0.6],
      [0.55, 1.167, 0.469],
    ],
    [0.002, 0.054, 0.088, 0.102, 0.089, 0.051, 0.002],
  );
  trazo(
    head,
    base,
    [
      [-0.375, 0.715, 0.66],
      [-0.441, 0.632, 0.753],
      [-0.585, 0.588, 0.742],
      [-0.673, 0.473, 0.625],
      [-0.721, 0.353, 0.477],
    ],
    [0.002, 0.06, 0.058, 0.047, 0.002],
  );
  trazo(
    head,
    ondas,
    [
      [0.39, 1.034, 0.737],
      [0.425, 0.856, 0.825],
      [0.374, 0.692, 0.849],
      [0.203, 0.595, 0.806],
    ],
    [0.001, 0.05, 0.059, 0.032, 0.002],
  );
  trazo(
    head,
    luz,
    [
      [0.63, 1.071, 0.519],
      [0.787, 0.949, 0.591],
      [0.854, 0.758, 0.565],
      [0.826, 0.572, 0.548],
    ],
    [0.001, 0.031, 0.05, 0.027, 0.001],
  );
  trazo(
    head,
    ondas,
    [
      [-0.92, 0.505, 0.356],
      [-0.925, 0.72, 0.496],
      [-0.771, 0.888, 0.65],
      [-0.512, 0.962, 0.76],
      [-0.234, 1.144, 0.646],
    ],
    [0.002, 0.053, 0.076, 0.077, 0.058, 0.001],
  );
  trazo(
    head,
    luz,
    [
      [-0.864, 0.694, 0.544],
      [-0.72, 0.928, 0.674],
      [-0.5, 1.076, 0.699],
      [-0.21, 1.17, 0.683],
    ],
    [0.001, 0.014, 0.021, 0.011, 0.001],
  );
  trazo(
    head,
    ondas,
    [
      [-0.111, 1.019, 0.772],
      [0.104, 1.158, 0.815],
      [0.319, 1.151, 0.812],
      [0.453, 1.01, 0.779],
      [0.501, 0.803, 0.751],
    ],
    [0.001, 0.069, 0.056, 0.046, 0.036, 0.001],
  );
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
  const capas = new T.Group(),
    anterior = new T.Group();
  head.add(capas, anterior);
  crearCapas(capas, tools);
  peinado(anterior, tools);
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
  return { eyes, capas, anterior };
}
