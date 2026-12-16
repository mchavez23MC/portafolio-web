import * as THREE from 'three';
import { tour, contact, isPaused } from '../dom.js';
// La superficie comparte la misma geometría y cámara en WebGL y en la proyección de reserva.
export function iniciarOnda() {
  const host = document.querySelector('.hero');
  const canvas = document.getElementById('waves');
  const screen = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera((2 * Math.atan(1 / 3.25) * 180) / Math.PI, 1, 0.1, 12);
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const { sin, cos } = Math;
  let renderer,
    ctx,
    surface = canvas;
  let width = 0,
    height = 0,
    aspect = 1,
    time = 0,
    lastFrame = 0,
    ticket;
  let x = 0,
    y = 0,
    goalX = 0,
    goalY = 0,
    visible = true,
    dirty = true;
  let lastScroll = 0;

  try {
    const context = canvas.getContext('webgl2', {
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    if (context) {
      renderer = new THREE.WebGLRenderer({ canvas, context, alpha: true, antialias: false });
      renderer.setClearColor(0x000000, 0);
    }
  } catch (error) {
    console.warn('Se usará la proyección por software.', error);
  }

  function software() {
    renderer = null;
    surface = canvas.cloneNode(false);
    canvas.replaceWith(surface);
    ctx = surface.getContext('2d');
    surface.dataset.motor = 'three-canvas';
    dirty = true;
  }
  if (!renderer) software();
  else {
    canvas.dataset.motor = 'three-webgl';
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        software();
        request();
      },
      { once: true },
    );
  }

  const uniforms = {
    seconds: { value: 0 },
    density: { value: 54 },
    small: { value: 0 },
    resolution: { value: new THREE.Vector2(1, 1) },
  };
  const vertexShader = `
    varying vec2 st;
    varying vec3 viewPos;
    void main(){
      st=uv;
      vec4 v=modelViewMatrix*vec4(position,1.);
      viewPos=v.xyz;
      gl_Position=projectionMatrix*v;
    }`;
  const fragmentShader = `
    varying vec2 st;
    varying vec3 viewPos;
    uniform float seconds, density, small;
    uniform vec2 resolution;
    void main(){
      vec2 p=gl_FragCoord.xy/resolution;
      vec3 n=normalize(cross(dFdx(viewPos),dFdy(viewPos)));
      vec3 v=normalize(-viewPos);
      float rim=pow(1.-abs(dot(n,v)),2.);
      float s=seconds;
      float a=st.x*21.-s*0.86+st.y*1.7;
      float shine=pow(max(0.,sin(a)),7.);
      float light=abs(dot(n,normalize(vec3(.33,.84,.42))));
      float strand=st.y*density;
      float footprint=max(fwidth(strand),0.001);
      float dist=abs(fract(strand+.5)-.5);
      float thread=1.-smoothstep(.015,.05+.72*footprint,dist);
      thread=mix(thread,0.16,smoothstep(.44,1.35,footprint));
      float edge=1.-smoothstep(.0,.018+fwidth(st.y),min(st.y,1.-st.y));
      vec3 amber=vec3(.74,.43,.225);
      vec3 pale=vec3(1.,.855,.66);
      vec3 tint=mix(amber,pale,clamp(light*.65+rim*.38+shine*.44,0.,1.));
      float opacity=(.05+.115*light+.21*rim)+thread*(.27+.29*light)+edge*.3;
      opacity*=.64+.51*shine+.29*rim;
      float mask=smoothstep(.16,.49,abs(p.x-.5));
      float safe=mix(.095,.94,mask);
      float silhouette=smoothstep(.10,.30,abs(p.y-.59));
      safe+=silhouette*(1.-mask)*.19;
      safe*=1.-small*.27;
      gl_FragColor=vec4(tint,min(opacity*safe,.93));
    }`;

  const nx = renderer ? 240 : 122,
    ny = renderer ? 36 : 47;
  const geometry = new THREE.PlaneGeometry(1, 1, nx, ny);
  const positions = geometry.getAttribute('position').setUsage(THREE.DynamicDrawUsage);
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    side: THREE.DoubleSide,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
  });
  material.forceSinglePass = true;
  const fabric = new THREE.Mesh(geometry, material);
  fabric.frustumCulled = false;
  screen.add(fabric);

  // Reflejos sobre la propia malla, interpolados entre vértices vecinos.
  const count = 84;
  const sparks = new THREE.BufferGeometry();
  const lights = new THREE.Float32BufferAttribute(new Float32Array(count * 3), 3);
  lights.setUsage(THREE.DynamicDrawUsage);
  sparks.setAttribute('position', lights);
  const seeds = Array.from({ length: count }, (_, i) => (i * 0.618033989) % 1);
  sparks.setAttribute('seed', new THREE.Float32BufferAttribute(seeds, 1));
  const glints = new THREE.Points(
    sparks,
    new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
      attribute float seed;
      uniform float seconds, small;
      uniform vec2 resolution;
      varying float amount;
      void main(){
        vec4 mv = modelViewMatrix * vec4(position,1.);
        gl_Position = projectionMatrix * mv;
        float side = smoothstep(.36,.89,abs(gl_Position.x/gl_Position.w));
        amount = (.4+.55*pow(.5+.5*sin(1.7*seconds+seed*39.),3.))*side;
        gl_PointSize = (4.+5.*seed) * clamp(resolution.y/700.,.8,1.8) * 3.25/(-mv.z) * (1.-small*.28);
      }`,
      fragmentShader: `
      varying float amount;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float light=.8*exp(-r*r*28.)+.25*exp(-r*r*4.5);
        gl_FragColor=vec4(1.,.81,.58,amount*light);
      }`,
    }),
  );
  glints.frustumCulled = false;
  screen.add(glints);

  function speculars(t) {
    for (let k = 0; k < count; k++) {
      const along = ((k * 0.3863 + t * (0.018 + 0.015 * seeds[k])) % 1) * nx;
      const i = Math.floor(along),
        j = Math.round(seeds[k] * ny);
      const a = 3 * (j * (nx + 1) + i);
      for (let c = 0; c < 3; c++) {
        const start = positions.array[a + c];
        lights.array[k * 3 + c] = start + (along - i) * (positions.array[a + 3 + c] - start);
      }
    }
    lights.needsUpdate = true;
  }

  // A lo largo de la curva, cada sección transversal gira sobre su propio eje.
  function deform(t, scroll) {
    const mobile = width < 650;
    const gain = mobile ? 0.79 : 1;
    const phase = t * 0.42 + scroll * 2.3;
    const pulse = sin(phase * 0.8);
    const cursor = x * 0.8;
    for (let i = 0; i <= nx; i++) {
      const u = ((2 * i) / nx - 1) * 1.62;
      const delta = u - x;
      const pull = Math.exp(-delta * delta * 5);
      const centre =
        0.105 +
        gain *
          (0.325 * sin(u * 4.5 + 0.62 * pulse + 0.24) +
            0.115 * sin(7.4 * u - phase + 0.4) +
            0.08 * cos(u * 2.3 + phase * 0.7)) +
        0.14 * y * pull +
        scroll * 0.22;
      const twist = u * 4.15 + 0.34 + 0.68 * sin(phase + u * 2.1) + 0.44 * cursor + scroll * 1.8;
      const radius = gain * (0.246 + 0.072 * sin(u * 4.8 - phase + 0.9) + pull * 0.045);
      const z = 0.34 * cos(u * 4.2 + 0.48 * phase) + 0.08 * sin(u * 6 + phase);
      const rise = cos(twist) * radius,
        depth = sin(twist) * 0.55;
      const tilt = 0.1 * cos(3.9 * u + phase * 0.55);
      for (let j = 0; j <= ny; j++) {
        const v = (2 * j) / ny - 1;
        const curve = 1 - v * v;
        const bend = 0.13 * curve * sin(twist + 1.6 * v);
        positions.setXYZ(
          j * (nx + 1) + i,
          aspect * (u + v * tilt + 0.055 * curve * sin(phase + u * 4.1)),
          centre + v * rise + gain * bend + 0.022 * sin(9 * u + v * 4 - phase),
          z + v * depth + 0.19 * curve * cos(twist) + 0.15 * pull * y,
        );
      }
    }
    positions.needsUpdate = true;
    speculars(t);
  }

  const vp = new THREE.Matrix4(),
    point = new THREE.Vector3();
  function drawCPU() {
    const w = surface.width,
      h = surface.height;
    const line = ctx.createLinearGradient(0, 0, w, 0);
    const factor = width < 650 ? 0.65 : 1;
    for (const [k, a] of [
      [0, 0.72],
      [0.15, 0.48],
      [0.36, 0.06],
      [0.5, 0.05],
      [0.64, 0.06],
      [0.85, 0.48],
      [1, 0.72],
    ]) {
      line.addColorStop(k, 'rgba(239,190,139,' + a * factor + ')');
    }
    ctx.clearRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = line;
    vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    for (let j = 0; j <= ny; j++) {
      ctx.globalAlpha = 0.58 + 0.25 * sin(j * 0.17 + time * 0.72);
      ctx.lineWidth = ((j === 0 || j === ny ? 1.3 : 0.83) * w) / width;
      ctx.beginPath();
      for (let i = 0; i <= nx; i++) {
        point.fromBufferAttribute(positions, j * (nx + 1) + i).applyMatrix4(vp);
        ctx.lineTo((1 + point.x) * w * 0.5, (1 - point.y) * h * 0.5);
      }
      ctx.stroke();
    }
    ctx.fillStyle = '#ffdbac';
    for (let k = 0; k < count; k++) {
      point.fromBufferAttribute(lights, k).applyMatrix4(vp);
      ctx.globalAlpha =
        clamp((Math.abs(point.x) - 0.4) * 1.6) * (0.48 + 0.32 * sin(1.7 * time + seeds[k] * 39));
      ctx.beginPath();
      ctx.arc(
        ((point.x + 1) * w) / 2,
        ((1 - point.y) * h) / 2,
        ((0.7 + 0.6 * seeds[k]) * w) / width,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }
  function resizeSurface() {
    width = host.clientWidth;
    height = host.clientHeight;
    if (!width || !height) return;
    aspect = width / height;
    const ratio = Math.min(devicePixelRatio, 1.75, Math.sqrt(2250000 / (width * height)));
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    if (renderer) {
      renderer.setPixelRatio(ratio);
      renderer.setSize(width, height, false);
      renderer.getDrawingBufferSize(uniforms.resolution.value);
    } else {
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
    }
    uniforms.small.value = width < 650 ? 1 : 0;
    uniforms.density.value = width < 650 ? 30 : 55;
    dirty = false;
  }
  function render(now) {
    ticket = 0;
    if (
      !visible ||
      document.hidden ||
      tour.hidden ||
      contact.open ||
      document.body.classList.contains('desplazando')
    ) {
      lastFrame = 0;
      return;
    }
    if (dirty) resizeSurface();
    if (!width || !height) return;
    const frozen = isPaused();
    const elapsed = lastFrame ? Math.min((now - lastFrame) / 1000, 0.08) : 0;
    if (!frozen && elapsed && elapsed < (renderer ? 0.015 : 0.031)) {
      request();
      return;
    }
    lastFrame = now;
    if (!frozen) {
      const ease = 1 - Math.exp(-elapsed * 4.6);
      x += (goalX - x) * ease;
      y += (goalY - y) * ease;
      time += elapsed;
      lastScroll = clamp(scrollY / height);
    }
    deform(time, lastScroll);
    camera.position.set(
      aspect * x * 0.31,
      y * 0.26 + sin(time * 0.26) * 0.07,
      3.25 - lastScroll * 0.35,
    );
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    uniforms.seconds.value = time;
    if (renderer) renderer.render(screen, camera);
    else drawCPU();
    if (!frozen) request();
  }
  function request() {
    if (!ticket) ticket = requestAnimationFrame(render);
  }
  host.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || isPaused()) return;
    const rect = host.getBoundingClientRect();
    goalX = (2 * e.clientX) / rect.width - 1;
    goalY = 1 - (2 * (e.clientY - rect.top)) / rect.height;
  });
  host.addEventListener('pointerleave', () => {
    goalX = goalY = 0;
  });
  new ResizeObserver(() => {
    dirty = true;
    request();
  }).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(host);
  document.addEventListener('visibilitychange', request);
  contact.addEventListener('close', request);
  window.addEventListener('scrollactivity', request);
  window.addEventListener('motionchange', request);
  request();
}
