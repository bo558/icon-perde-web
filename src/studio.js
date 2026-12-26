// Gerçek zamanlı oda: güneş pencereden girer, seçili sistem gölgeyi gerçekten keser.
import * as THREE from 'three';

const WIN = { w: 4.4, h: 3.0, sill: 0.45 };
const TOP = WIN.sill + WIN.h;

function canvasTexture(w, h, draw, repeat) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  return t;
}

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const planks = () => canvasTexture(1024, 1024, (g, w, h) => {
  const n = 9;
  for (let i = 0; i < n; i++) {
    const x = (i * w) / n;
    const l = 46 + rnd() * 9;
    g.fillStyle = `hsl(30 36% ${l}%)`;
    g.fillRect(x, 0, w / n, h);
    for (let k = 0; k < 70; k++) {
      g.strokeStyle = `hsla(26 40% ${l - 12 + rnd() * 20}% / .35)`;
      g.lineWidth = 0.6 + rnd() * 1.8;
      const px = x + rnd() * (w / n);
      g.beginPath();
      g.moveTo(px, 0);
      g.bezierCurveTo(px + rnd() * 8 - 4, h * 0.3, px + rnd() * 8 - 4, h * 0.7, px, h);
      g.stroke();
    }
    g.fillStyle = 'rgba(30,18,8,.55)';
    g.fillRect(x, 0, 2, h);
    g.fillRect(x, rnd() * h, w / n, 2);
  }
}, [2, 2]);

const weave = (base) => canvasTexture(512, 512, (g, w, h) => {
  g.fillStyle = base;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 2) {
    g.fillStyle = `rgba(255,255,255,${rnd() * 0.16})`;
    g.fillRect(i, 0, 1, h);
    g.fillStyle = `rgba(60,40,20,${rnd() * 0.14})`;
    g.fillRect(0, i, w, 1);
  }
}, [3, 2]);

export function createStudio(canvas) {
  const small = Math.min(innerWidth, innerHeight) < 700;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#1b1612');
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 80);

  const std = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const add = (geo, mat, x, y, z, parent = scene) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    parent.add(m);
    return m;
  };
  const box = (w, h, d, mat, x, y, z, parent) => add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, parent);

  // oda
  const wall = std('#efe7da', { emissive: '#3a3026', emissiveIntensity: 0.35 });
  const side = 6;
  box(side, 9, 0.3, wall, -WIN.w / 2 - side / 2, 4.5, -0.15);
  box(side, 9, 0.3, wall, WIN.w / 2 + side / 2, 4.5, -0.15);
  box(WIN.w, 9 - TOP, 0.3, wall, 0, (9 + TOP) / 2, -0.15);
  box(WIN.w, WIN.sill, 0.3, wall, 0, WIN.sill / 2, -0.15);
  const floor = add(new THREE.PlaneGeometry(16, 12), std('#ffffff', { map: planks(), roughness: 0.62 }), 0, 0, 5.9);
  floor.rotation.x = -Math.PI / 2;
  const frame = std('#2a221c', { roughness: 0.5, metalness: 0.3 });
  for (const x of [-WIN.w / 2, -WIN.w / 6, WIN.w / 6, WIN.w / 2]) box(0.055, WIN.h, 0.08, frame, x, WIN.sill + WIN.h / 2, -0.22);
  for (const y of [WIN.sill, TOP]) box(WIN.w + 0.06, 0.07, 0.1, frame, 0, y, -0.22);

  // mobilya
  const walnut = std('#4a2f1d', { roughness: 0.45 });
  const boucle = std('#e6ddcd', { map: weave('#e8e0d0'), roughness: 1 });
  box(1.9, 0.09, 0.62, walnut, -1.15, 0.43, 1.25);
  for (const x of [-1.98, -0.32]) box(0.07, 0.4, 0.55, walnut, x, 0.2, 1.25);
  box(0.82, 0.12, 0.55, boucle, -1.62, 0.54, 1.25);
  const pts = [[0, 0], [0.16, 0], [0.25, 0.16], [0.22, 0.38], [0.09, 0.52], [0.07, 0.62], [0.1, 0.64]].map(([x, y]) => new THREE.Vector2(x, y));
  add(new THREE.LatheGeometry(pts, 40), std('#8d5a3b', { roughness: 0.35 }), -0.55, 0.47, 1.22);
  const twig = std('#4b3a28');
  for (let i = 0; i < 9; i++) {
    const len = 0.55 + rnd() * 0.6;
    const t = add(new THREE.CylinderGeometry(0.004, 0.009, len, 5), twig, -0.55, 1.08 + len / 2, 1.22);
    const a = (rnd() - 0.5) * 0.9;
    t.rotation.z = a;
    t.rotation.x = (rnd() - 0.5) * 0.5;
    t.position.x -= Math.sin(a) * len * 0.5;
    for (let k = 0; k < 6; k++) {
      const s = 0.25 + rnd() * 0.75;
      add(new THREE.SphereGeometry(0.022, 6, 5), std('#b99a6b'), -0.55 - Math.sin(a) * len * s, 1.08 + Math.cos(a) * len * s, 1.22 + (rnd() - 0.5) * 0.12);
    }
  }
  const pouf = add(new THREE.SphereGeometry(0.46, 40, 24), boucle, 1.45, 0.29, 1.9);
  pouf.scale.set(1, 0.62, 1);
  add(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 40), walnut, 2.35, 0.55, 1.35);
  add(new THREE.CylinderGeometry(0.03, 0.05, 0.53, 12), walnut, 2.35, 0.27, 1.35);

  // dışarısı
  const skyCanvas = document.createElement('canvas');
  skyCanvas.width = 512;
  skyCanvas.height = 384;
  const sky = new THREE.CanvasTexture(skyCanvas);
  sky.colorSpace = THREE.SRGBColorSpace;
  const skyMesh = new THREE.Mesh(new THREE.PlaneGeometry(11, 7), new THREE.MeshBasicMaterial({ map: sky, toneMapped: false }));
  skyMesh.position.set(0, 2.1, -3.2);
  scene.add(skyMesh);
  const hills = Array.from({ length: 70 }, () => [rnd() * 512, 250 + rnd() * 90, 14 + rnd() * 34]);
  function paintSky(top, low, land) {
    const g = skyCanvas.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 300);
    grad.addColorStop(0, top);
    grad.addColorStop(1, low);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 384);
    g.filter = 'blur(6px)';
    g.fillStyle = land;
    for (const [x, y, r] of hills) {
      g.beginPath();
      g.arc(x, y + 20, r, 0, Math.PI * 2);
      g.fill();
    }
    g.fillRect(0, 300, 512, 90);
    g.filter = 'none';
    sky.needsUpdate = true;
  }

  // ışıklar
  const sun = new THREE.DirectionalLight('#fff', 3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
  sun.shadow.bias = -0.0002;
  sun.shadow.normalBias = 0.008;
  sun.target.position.set(0, 0.5, 1.2);
  scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#fff3e0', '#5a4330', 0.8);
  scene.add(hemi);
  const fill = new THREE.DirectionalLight('#ffe9d0', 0.95);
  fill.position.set(2, 3, 6);
  scene.add(fill);

  // ---- ürünler ----
  const groups = {};
  const W = WIN.w - 0.04;
  const unit = (name) => {
    const g = (groups[name] = new THREE.Group());
    g.position.z = 0.09;
    scene.add(g);
    return g;
  };
  const rail = std('#3b2617', { roughness: 0.4 });

  // ahşap jaluzi
  const jal = unit('jaluzi');
  const wood = std('#8a5a32', { roughness: 0.42, map: canvasTexture(1024, 64, (g, w, h) => {
    g.fillStyle = '#c9a37c';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = `rgba(90,55,25,${rnd() * 0.35})`;
      g.fillRect(rnd() * w - 100, rnd() * h, 80 + rnd() * 400, 1 + rnd() * 2);
    }
  }) });
  const N = 30;
  const slats = Array.from({ length: N }, () => box(W, 0.012, 0.11, wood, 0, TOP, 0, jal));
  box(W + 0.04, 0.11, 0.13, rail, 0, TOP + 0.02, 0, jal);
  const bottomRail = box(W, 0.06, 0.11, rail, 0, 0, 0, jal);
  const tapes = [-1.45, 0, 1.45].map((x) => box(0.05, 1, 0.006, std('#6b4a30'), x, 0, 0.062, jal));

  // plise
  const pli = unit('plise');
  const PL = 44;
  const pliGeo = new THREE.PlaneGeometry(W, 1, 1, PL);
  const pliBase = pliGeo.attributes.position.array.slice();
  const pliMat = std('#e2d3b8', { map: weave('#e6d8bd'), side: THREE.DoubleSide, flatShading: true, emissive: '#6b5636', emissiveIntensity: 0.18 });
  add(pliGeo, pliMat, 0, 0, 0, pli).frustumCulled = false;
  const pliTop = box(W, 0.05, 0.1, rail, 0, TOP, 0, pli);
  const pliBot = box(W, 0.05, 0.1, rail, 0, 0, 0, pli);

  // stor
  const sto = unit('stor');
  const stoMat = std('#b9aa93', { map: weave('#c4b59d'), side: THREE.DoubleSide, emissive: '#5a4a35', emissiveIntensity: 0.22 });
  const sheet = add(new THREE.PlaneGeometry(W, 1), stoMat, 0, 0, 0, sto);
  const tube = add(new THREE.CylinderGeometry(0.09, 0.09, W, 32), stoMat, 0, TOP + 0.03, 0, sto);
  tube.rotation.z = Math.PI / 2;
  const stoBar = box(W, 0.045, 0.05, rail, 0, 0, 0, sto);

  // zebra: iki kat, dönüşümlü opak ve tül şeritler
  const zeb = unit('zebra');
  const BAND = 0.16;
  const opaque = std('#a8967b', { map: weave('#b09e82'), side: THREE.DoubleSide });
  const sheer = std('#efe8da', { transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false });
  const layer = (z, mat, shadow) => Array.from({ length: Math.ceil(WIN.h / (BAND * 2)) + 2 }, () => {
    const m = add(new THREE.PlaneGeometry(W, 1), mat, 0, 0, z, zeb);
    m.castShadow = shadow;
    return m;
  });
  const layers = [
    { z: 0.035, solid: layer(0.035, opaque, true), thin: layer(0.035, sheer, false), off: 0 },
    { z: -0.02, solid: layer(-0.02, opaque, true), thin: layer(-0.02, sheer, false), off: 1 },
  ];
  const zebTube = add(new THREE.CylinderGeometry(0.08, 0.08, W, 24), opaque, 0, TOP + 0.03, 0, zeb);
  zebTube.rotation.z = Math.PI / 2;
  const zebBar = box(W, 0.045, 0.09, rail, 0, 0, 0, zeb);

  const place = (mesh, a, b) => {
    // [a,b] aralığını pencereye kırpıp şeridi yerleştirir
    const lo = Math.max(a, 0);
    mesh.visible = b - lo > 0.002;
    mesh.scale.y = Math.max(b - lo, 0.001);
    return (lo + b) / 2;
  };

  // drop: 0 toplu, 1 tam inik. k: kullanıcı ayarı 0..1
  function setProduct(name, drop, k) {
    for (const [n, g] of Object.entries(groups)) g.visible = n === name;
    const len = 0.12 + (WIN.h - 0.12) * drop;
    if (name === 'jaluzi') {
      const tilt = (k - 0.5) * Math.PI * 0.92;
      const gap = (WIN.h - 0.08) / N;
      slats.forEach((s, i) => {
        const y = TOP - 0.06 - gap * (i + 0.5);
        const stacked = TOP - len - 0.02 + (N - 1 - i) * 0.013;
        s.position.y = Math.max(y, stacked);
        s.rotation.x = y > stacked ? tilt : 0;
      });
      const by = TOP - len - 0.05;
      bottomRail.position.y = by;
      for (const t of tapes) {
        t.scale.y = TOP - by;
        t.position.y = (TOP + by) / 2;
      }
    } else if (name === 'plise') {
      // k: üstten açıklık (yukarıdan aşağı / aşağıdan yukarı)
      const top = TOP - k * WIN.h * 0.6;
      const bot = Math.min(top - 0.1, TOP - len);
      const p = pliGeo.attributes.position;
      const fold = (top - bot) / PL;
      for (let i = 0; i < p.count; i++) {
        const row = Math.floor(i / 2);
        p.setXYZ(i, pliBase[i * 3], top - row * fold, row % 2 ? 0.045 : -0.045);
      }
      p.needsUpdate = true;
      pliGeo.computeVertexNormals();
      pliTop.position.y = top;
      pliBot.position.y = bot;
    } else if (name === 'stor') {
      const l = len * (0.18 + 0.82 * k);
      sheet.scale.y = l;
      sheet.position.set(0, TOP - l / 2, 0.085);
      stoBar.position.set(0, TOP - l, 0.085);
    } else {
      const bot = TOP - len;
      for (const L of layers) {
        const shift = L.off ? k * BAND : 0;
        L.solid.forEach((m, i) => {
          const a = TOP - (i - 1) * BAND * 2 - shift;
          m.position.y = place(m, Math.max(a - BAND, bot), Math.min(a, TOP));
        });
        L.thin.forEach((m, i) => {
          const a = TOP - (i - 1) * BAND * 2 - shift - BAND;
          m.position.y = place(m, Math.max(a - BAND, bot), Math.min(a, TOP));
        });
      }
      zebBar.position.y = bot;
    }
  }

  // gün: 0 sabah 07:30, 1 akşam 19:30
  const keys = [
    { t: 0, sun: '#ffdcb0', i: 3.2, top: '#9fbfd9', low: '#f6dfc3', land: '#6f7d68', hemi: 1.15, x: -5.5, y: 5.2 },
    { t: 0.45, sun: '#fff6e8', i: 3.6, top: '#6fa6d8', low: '#dcebf2', land: '#61745a', hemi: 1.35, x: -0.6, y: 8.2 },
    { t: 0.78, sun: '#ffb868', i: 3.8, top: '#7d8fb8', low: '#ffc27d', land: '#4d4a3c', hemi: 0.95, x: 3.8, y: 4.6 },
    { t: 1, sun: '#ff7a45', i: 2.4, top: '#1f2a4a', low: '#e0744f', land: '#1c1b22', hemi: 0.55, x: 5.8, y: 3.0 },
  ];
  const ca = new THREE.Color();
  const cb = new THREE.Color();
  const mix = (a, b, f) => '#' + ca.set(a).lerp(cb.set(b), f).getHexString();
  let lastSky = -1;
  function setDay(t) {
    let i = 0;
    while (i < keys.length - 2 && t > keys[i + 1].t) i++;
    const a = keys[i];
    const b = keys[i + 1];
    const f = THREE.MathUtils.clamp((t - a.t) / (b.t - a.t), 0, 1);
    const n = (k) => a[k] + (b[k] - a[k]) * f;
    sun.color.set(mix(a.sun, b.sun, f));
    sun.intensity = n('i');
    sun.position.set(n('x'), n('y'), -6.5);
    hemi.intensity = n('hemi');
    if (Math.abs(t - lastSky) > 0.012) {
      lastSky = t;
      paintSky(mix(a.top, b.top, f), mix(a.low, b.low, f), mix(a.land, b.land, f));
    }
  }

  const look = new THREE.Vector3();
  let pointer = 0;
  let dirty = true;
  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // dar ekranda pencere genişliği sığacak kadar geri çekil
    const tall = camera.aspect < 1;
    camera.fov = tall ? 52 : 40;
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.userData.z = tall ? Math.max(7.4, 2.55 / (tan * camera.aspect)) : Math.max(7.2, 3.3 / (tan * camera.aspect));
    look.set(0, tall ? 1.35 : 1.35, 0.4);
    camera.updateProjectionMatrix();
    dirty = true;
  }
  new ResizeObserver(resize).observe(canvas);
  addEventListener('pointermove', (e) => {
    pointer = e.clientX / innerWidth - 0.5;
    dirty = true;
  }, { passive: true });

  let camX = 0;
  return {
    // gölgelendiriciler kaydırmadan önce, ana iş parçacığını tıkamadan derlenir
    warmUp: () => renderer.compileAsync(scene, camera),
    setDay: (t) => { setDay(t); dirty = true; },
    setProduct: (...a) => { setProduct(...a); dirty = true; },
    render() {
      const target = pointer * 1.1;
      if (Math.abs(target - camX) > 0.002) {
        camX += (target - camX) * 0.05;
        dirty = true;
      }
      if (!dirty) return;
      dirty = false;
      camera.position.set(camX, 2.75, camera.userData.z || 7.4);
      camera.lookAt(look);
      renderer.render(scene, camera);
    },
  };
}
