// Tiệm Bơ Dạo Bước — Full 3D Cozy Pastel Công viên Thống Nhất (Three.js Local Bundle)

import * as THREE from '../vendor/three.module.min.js';
import { installWorldExtras } from './world-extras.js';
import { mergeStatic } from './optimize.js';
import { installWater, createPedalDuck } from './water.js';

// Large scenic park landmarks around Hồ Bảy Mẫu (world units ≈ meters)
export const BENCHES = [
  { id: 'bench_lake_1', x: -50, z: 2, rot: Math.PI / 2, name: 'Ghế đá mép hồ phía Tây' },
  { id: 'bench_lake_2', x: -4, z: -42, rot: 0, name: 'Ghế đá bờ Bắc' },
  { id: 'bench_island_1', x: 14, z: -6, rot: 0.25, name: 'Ghế đá Đảo Hòa Bình' },
  { id: 'bench_palm_1', x: 54, z: -20, rot: -1.1, name: 'Ghế đá Rừng Cọ' },
  { id: 'bench_bougainvillea_1', x: -44, z: 30, rot: 0.72, name: 'Ghế đá Vườn Hoa Giấy' },
  { id: 'bench_south_1', x: 4, z: 42, rot: Math.PI, name: 'Ghế đá ven hồ phía Nam' },
];

export const CAT_SPOTS = [
  { id: 'spot_island', x: 18, z: 6 },
  { id: 'spot_flower', x: -48, z: 22 },
  { id: 'spot_palm', x: 52, z: -14 },
  { id: 'spot_north', x: 18, z: -41 },
  { id: 'spot_south', x: -16, z: 40 },
  { id: 'spot_west', x: -50, z: -14 },
];

// Wide scenic trail looping around Hồ Bảy Mẫu (~300+ units perimeter!)
const TRAIL_POINTS = [
  new THREE.Vector3(0, 0, -45),
  new THREE.Vector3(24, 0, -43),
  new THREE.Vector3(44, 0, -32),
  new THREE.Vector3(53, 0, -12),
  new THREE.Vector3(50, 0, 12),
  new THREE.Vector3(40, 0, 32),
  new THREE.Vector3(18, 0, 44),
  new THREE.Vector3(-8, 0, 45),
  new THREE.Vector3(-34, 0, 38),
  new THREE.Vector3(-49, 0, 20),
  new THREE.Vector3(-53, 0, -4),
  new THREE.Vector3(-46, 0, -28),
  new THREE.Vector3(-26, 0, -42),
];

export const TRAIL_CURVE = new THREE.CatmullRomCurve3(TRAIL_POINTS, true, 'catmullrom', 0.5);

// Weather visual presets
const WEATHER_PRESETS = {
  sunny: {
    skyTop: 0x89c4e6,
    skyBottom: 0xfbf4e4,
    fog: 0xe6f0e6,
    fogNear: 78,
    fogFar: 215,
    sunColor: 0xfff0cc,
    sunIntensity: 1.55,
    hemiSky: 0xfff9ea,
    hemiGround: 0x8ab084,
    hemiIntensity: 0.95,
    waterColor: 0x86cfcf,
    sunPos: [55, 72, -35],
    lampGlow: 0,
    starsOpacity: 0,
  },
  cloudy: {
    skyTop: 0xb7c9d4,
    skyBottom: 0xe7eeea,
    fog: 0xdce6e4,
    fogNear: 68,
    fogFar: 185,
    sunColor: 0xeef2f5,
    sunIntensity: 0.9,
    hemiSky: 0xe3ecf0,
    hemiGround: 0x7c9880,
    hemiIntensity: 1.05,
    waterColor: 0x8db6bc,
    sunPos: [30, 80, 15],
    lampGlow: 0.15,
    starsOpacity: 0,
  },
  sunset: {
    skyTop: 0x7a659e,
    skyBottom: 0xffc69c,
    fog: 0xe8b8c0,
    fogNear: 70,
    fogFar: 195,
    sunColor: 0xffb382,
    sunIntensity: 1.45,
    hemiSky: 0xf7b9ce,
    hemiGround: 0x73696f,
    hemiIntensity: 0.9,
    waterColor: 0xb79fc2,
    sunPos: [-70, 26, 20],
    lampGlow: 0.85,
    starsOpacity: 0.25,
  },
  night: {
    skyTop: 0x1b2442,
    skyBottom: 0x3b4d78,
    fog: 0x263254,
    fogNear: 58,
    fogFar: 175,
    sunColor: 0x9bb8eb,
    sunIntensity: 0.65,
    hemiSky: 0x4b6296,
    hemiGround: 0x35464a,
    hemiIntensity: 1.1,
    waterColor: 0x3c677a,
    sunPos: [40, 62, -45],
    lampGlow: 1.65,
    starsOpacity: 0.95,
  },
  rain: {
    skyTop: 0x7e9aa8,
    skyBottom: 0xc8d8dc,
    fog: 0xb9cbd0,
    fogNear: 52,
    fogFar: 160,
    sunColor: 0xdbe8ed,
    sunIntensity: 0.78,
    hemiSky: 0xc2d5dc,
    hemiGround: 0x627c6e,
    hemiIntensity: 0.98,
    waterColor: 0x729ea8,
    sunPos: [20, 70, -10],
    lampGlow: 0.55,
    starsOpacity: 0,
  },
};

// Three.js r155+ uses physically-correct light units, so the original (legacy-tuned) intensities
// rendered ~3x too dark and washed out the pastel palette. These multipliers restore the intended look.
const SUN_BOOST = 1.35;
const HEMI_BOOST = 1.9;
const LAMP_BOOST = 2.4;

function makeMat(color, roughness = 0.82, metalness = 0.02, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

function makeTextTexture(text, { bg = '#FFFDF6', fg = '#4A4238', border = '#C5B9A5', width = 512, height = 128, font = 'bold 42px Quicksand, sans-serif', subtext = '' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, width - 16, height - 16);

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = font;
  ctx.fillText(text, width / 2, subtext ? height * 0.38 : height / 2);

  if (subtext) {
    ctx.fillStyle = '#C97367';
    ctx.font = 'bold 42px Quicksand, sans-serif';
    ctx.fillText(subtext, width / 2, height * 0.71);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCobbleTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#F2EADE';
  ctx.fillRect(0, 0, 256, 256);

  const stones = ['#EAE0CF', '#E4D8C5', '#F6F0E5', '#DFD3BF'];
  for (let i = 0; i < 64; i++) {
    ctx.fillStyle = stones[i % stones.length];
    const x = (i * 47) % 256;
    const y = (Math.floor(i / 6) * 28 + (i % 3) * 7) % 256;
    ctx.beginPath();
    ctx.ellipse(x, y, 16 + (i % 6), 9 + (i % 4), (i % 5) * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(36, 1.4);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper to elevate Bơ naturally when walking across the arched bridge onto Đảo Hòa Bình
 */
export function getGroundHeight(x, z) {
  // Arched wooden bridge runs along z ≈ 0, x from 25.5 to 45.5
  if (x >= 25.0 && x <= 46.5 && Math.abs(z) <= 3.6) {
    const t = (x - 25.0) / 21.5;
    return Math.sin(t * Math.PI) * 2.15 + 0.12;
  }
  // Đảo Hòa Bình raised grassy island centered at (14, 0)
  const islandDist = Math.hypot((x - 14) / 13.5, z / 11.5);
  if (islandDist <= 1.0) {
    return 0.72 * Math.max(0, Math.min(1, (1 - islandDist) * 3.5));
  }
  return 0;
}

export class Park3DWorld {
  constructor(canvas, equippedItem = 'avocado_backpack', readBenchIds = []) {
    this.canvas = canvas;
    this.equippedItem = equippedItem;
    this.readBenchIds = new Set(readBenchIds);

    this.interactables = [];
    this.benchMarkers = new Map();
    this.lampBulbs = [];
    this.lanternLights = [];
    this.swayingPalms = [];
    this.clouds = [];
    this.birds = [];
    this.trailParticles = [];
    this.weatherParticles = [];
    this.currentWeather = 'sunny';

    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();

    this.initRenderer();
    this.initScene();
    this.initLightingAndSky();
    this.buildTerrainAndLake();
    this.buildTrail();
    this.buildPeaceIslandAndBridge();
    this.buildGatesAndPlazas();
    this.buildFlora();
    this.buildBenches();
    this.buildLamps();
    this.buildAvocadoCharacter();
    this.buildCats();
    installWorldExtras(this, getGroundHeight);
    installWater(this);
    this.optimizeStaticScenery();
    this.buildWeatherSystems();
    this.applyWeather('sunny');

    window.addEventListener('resize', () => this.resize());
  }

  /** Gộp cây/hoa/cổng tĩnh theo vật liệu → giảm mạnh số mesh & draw call. */
  optimizeStaticScenery() {
    const roots = (this.staticRoots || []).filter((r) => r.parent === this.scene);
    const r = mergeStatic(this.scene, roots);
    this.mergeStats = r;
    this.staticRoots = [];
  }

  initRenderer() {
    const isSmall = Math.min(window.innerWidth, window.innerHeight) < 640;
    const lowPower = isSmall || (navigator.hardwareConcurrency || 8) <= 4;
    this.quality = {
      maxPixelRatio: isSmall ? 1.5 : 1.75,
      pixelRatio: 1,
      shadowSize: lowPower ? 1024 : 2048,
      minPixelRatio: 0.7,
    };
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: !isSmall,
      powerPreference: 'high-performance',
    });
    this.quality.pixelRatio = Math.min(window.devicePixelRatio || 1, this.quality.maxPixelRatio);
    this.renderer.setPixelRatio(this.quality.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // No filmic tone mapping: ACES crushed the pastel palette into muddy, dark tones
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    // Recover gracefully if the GPU drops the WebGL context (tab switch, driver reset)
    this.contextLost = false;
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      this.contextLost = false;
    });

    // Adaptive resolution: lower the pixel ratio when frames take too long
    this._fpsAcc = 0;
    this._fpsFrames = 0;
  }

  adaptQuality(dt) {
    this._fpsAcc += dt;
    this._fpsFrames += 1;
    if (this._fpsAcc < 2.5) return;
    const fps = this._fpsFrames / this._fpsAcc;
    this._fpsAcc = 0;
    this._fpsFrames = 0;
    const q = this.quality;
    if (fps < 38 && q.pixelRatio > q.minPixelRatio) {
      q.pixelRatio = Math.max(q.minPixelRatio, q.pixelRatio - 0.25);
      this.renderer.setPixelRatio(q.pixelRatio);
      this.renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
    } else if (fps > 57 && q.pixelRatio < Math.min(window.devicePixelRatio || 1, q.maxPixelRatio)) {
      q.pixelRatio = Math.min(q.maxPixelRatio, window.devicePixelRatio || 1, q.pixelRatio + 0.25);
      this.renderer.setPixelRatio(q.pixelRatio);
      this.renderer.setSize(window.innerWidth, Math.max(1, window.innerHeight), false);
    }
  }

  initScene() {
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog(0xe6f0e6, 78, 215);

    this.camera = new THREE.PerspectiveCamera(
      52,
      window.innerWidth / Math.max(1, window.innerHeight),
      0.5,
      460
    );
    this.camera.position.set(0, 10, -60);
  }

  resize() {
    const w = window.innerWidth;
    const h = Math.max(1, window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  initLightingAndSky() {
    // Gradient Sky Dome
    this.skyUniforms = {
      topColor: { value: new THREE.Color(0x89c4e6) },
      bottomColor: { value: new THREE.Color(0xfbf4e4) },
    };
    const skyGeo = new THREE.SphereGeometry(260, 28, 18);
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms,
      side: THREE.BackSide,
      depthWrite: false,
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 topColor;
        uniform vec3 bottomColor;
        varying vec3 vWorldPos;
        void main() {
          float h = normalize(vWorldPos).y;
          float t = smoothstep(-0.08, 0.65, h);
          gl_FragColor = vec4(mix(bottomColor, topColor, t), 1.0);
        }
      `,
    });
    this.scene.add(new THREE.Mesh(skyGeo, skyMat));

    // Soft twinkling stars (for night firefly mode)
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.44;
      const r = 210;
      starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      starPos[i * 3 + 1] = r * Math.cos(phi) + 18;
      starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    this.starsMat = new THREE.PointsMaterial({ color: 0xfff8d9, size: 2.1, transparent: true, opacity: 0 });
    this.scene.add(new THREE.Points(starGeo, this.starsMat));

    // Lights
    this.hemiLight = new THREE.HemisphereLight(0xfff9ea, 0x8ab084, 0.95 * HEMI_BOOST);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff0cc, 1.55 * SUN_BOOST);
    this.sunOffset = new THREE.Vector3(55, 72, -35);
    this.sunLight.position.copy(this.sunOffset);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.set(this.quality.shadowSize, this.quality.shadowSize);
    this.sunLight.shadow.camera.near = 10;
    this.sunLight.shadow.camera.far = 260;
    // Shadow frustum follows Bơ so shadows stay crisp instead of covering the whole 350m park
    const d = 44;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0004;
    this.sunLight.shadow.normalBias = 0.04;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);
    this._shadowTexel = (d * 2) / this.quality.shadowSize;

    // Visible soft sun/moon orb
    this.orbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(9.5, 20, 16),
      new THREE.MeshBasicMaterial({ color: 0xfff2bd })
    );
    this.orbMesh.position.set(90, 95, -95);
    this.scene.add(this.orbMesh);

    // Fluffy drifting clouds
    const cloudMat = new THREE.MeshStandardMaterial({ color: 0xfffdf8, roughness: 0.95, flatShading: true });
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const puffs = 3 + (i % 3);
      for (let p = 0; p < puffs; p++) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(4 + Math.random() * 2.8, 8, 7), cloudMat);
        m.position.set((p - 1.5) * 4.2, (Math.random() - 0.5) * 1.4, (Math.random() - 0.5) * 2.2);
        m.scale.set(1.2, 0.72, 1);
        g.add(m);
      }
      g.position.set((Math.random() - 0.5) * 200, 34 + Math.random() * 14, (Math.random() - 0.5) * 180);
      g.userData.speed = 0.7 + Math.random() * 0.9;
      this.clouds.push(g);
      this.scene.add(g);
    }

    // Gliding tiny birds
    const birdMat = new THREE.MeshBasicMaterial({ color: 0x4a4238, side: THREE.DoubleSide });
    for (let i = 0; i < 7; i++) {
      const bird = new THREE.Group();
      const wingGeo = new THREE.BufferGeometry();
      wingGeo.setAttribute(
        'position',
        new THREE.BufferAttribute(new Float32Array([0, 0, -0.35, 1.15, 0.15, 0, 0, 0, 0.35]), 3)
      );
      const wl = new THREE.Mesh(wingGeo, birdMat);
      const wr = new THREE.Mesh(wingGeo, birdMat);
      wr.scale.x = -1;
      bird.add(wl, wr);
      bird.userData = { angle: Math.random() * Math.PI * 2, radius: 22 + Math.random() * 24, height: 15 + Math.random() * 9, speed: 0.25 + Math.random() * 0.15, wl, wr };
      this.birds.push(bird);
      this.scene.add(bird);
    }
  }

  buildTerrainAndLake() {
    // Huge park lawn base with organic lake hole carved out (so lake truly sits recessed!)
    const groundShape = new THREE.Shape();
    groundShape.absarc(0, 0, 175, 0, Math.PI * 2, false);

    // Organic Hồ Bảy Mẫu lake hole
    const lakeHole = new THREE.Path();
    const segs = 48;
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rx = 40 + Math.sin(a * 2 + 0.5) * 4.5 + Math.cos(a * 3) * 2.2;
      const rz = 30 + Math.cos(a * 2 - 0.3) * 3.8 + Math.sin(a * 3) * 1.8;
      const px = Math.cos(a) * rx;
      const py = Math.sin(a) * rz;
      if (i === 0) lakeHole.moveTo(px, py);
      else lakeHole.lineTo(px, py);
    }
    groundShape.holes.push(lakeHole);

    const groundGeo = new THREE.ShapeGeometry(groundShape, 48);
    groundGeo.rotateX(-Math.PI / 2);
    const ground = new THREE.Mesh(groundGeo, makeMat(0xcee2c8, 0.92));
    ground.receiveShadow = true;
    this.scene.add(ground);

    // Sandy cream bank rim around Hồ Bảy Mẫu
    const bankGeo = new THREE.RingGeometry(0.95, 1.08, 64);
    const bankShape = new THREE.Shape();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rx = 41.2 + Math.sin(a * 2 + 0.5) * 4.5 + Math.cos(a * 3) * 2.2;
      const rz = 31.2 + Math.cos(a * 2 - 0.3) * 3.8 + Math.sin(a * 3) * 1.8;
      if (i === 0) bankShape.moveTo(Math.cos(a) * rx, Math.sin(a) * rz);
      else bankShape.lineTo(Math.cos(a) * rx, Math.sin(a) * rz);
    }
    const innerHole = new THREE.Path();
    for (let i = 0; i <= segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const rx = 38.4 + Math.sin(a * 2 + 0.5) * 4.3 + Math.cos(a * 3) * 2.1;
      const rz = 28.4 + Math.cos(a * 2 - 0.3) * 3.6 + Math.sin(a * 3) * 1.7;
      if (i === 0) innerHole.moveTo(Math.cos(a) * rx, Math.sin(a) * rz);
      else innerHole.lineTo(Math.cos(a) * rx, Math.sin(a) * rz);
    }
    bankShape.holes.push(innerHole);
    const bankGeo2 = new THREE.ShapeGeometry(bankShape, 48);
    bankGeo2.rotateX(-Math.PI / 2);
    const bankMesh = new THREE.Mesh(bankGeo2, makeMat(0xeae0cc, 0.9));
    bankMesh.position.y = -0.02;
    bankMesh.receiveShadow = true;
    this.scene.add(bankMesh);
    void bankGeo;

    // Animated Hồ Bảy Mẫu water surface
    const waterGeo = new THREE.PlaneGeometry(110, 90, 38, 30);
    waterGeo.rotateX(-Math.PI / 2);
    this.waterBaseY = new Float32Array(waterGeo.attributes.position.count);
    for (let i = 0; i < waterGeo.attributes.position.count; i++) {
      this.waterBaseY[i] = waterGeo.attributes.position.getY(i);
    }
    this.waterMat = new THREE.MeshStandardMaterial({
      color: 0x86cfcf,
      roughness: 0.22,
      metalness: 0.14,
      transparent: true,
      opacity: 0.9,
      flatShading: true,
    });
    this.waterMesh = new THREE.Mesh(waterGeo, this.waterMat);
    this.waterMesh.position.y = -0.35;
    this.waterMesh.receiveShadow = true;
    this.scene.add(this.waterMesh);

    // Lake bed underneath
    const bed = new THREE.Mesh(new THREE.PlaneGeometry(110, 90), makeMat(0x63989e, 1));
    bed.rotation.x = -Math.PI / 2;
    bed.position.y = -1.6;
    this.scene.add(bed);

    // Rolling soft distant pastel hills around horizon
    const hillMat1 = makeMat(0xb8d4b4, 0.95, 0, { flatShading: true });
    const hillMat2 = makeMat(0xa8c8a8, 0.95, 0, { flatShading: true });
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2;
      const dist = 112 + (i % 3) * 16;
      const h = 10 + (i % 4) * 5;
      const hill = new THREE.Mesh(
        new THREE.SphereGeometry(22 + (i % 3) * 8, 10, 8),
        i % 2 === 0 ? hillMat1 : hillMat2
      );
      hill.position.set(Math.cos(a) * dist, -4, Math.sin(a) * dist);
      hill.scale.set(1.4, h / 18, 1.1);
      this.scene.add(hill);
    }

    // Lily pads & pastel pink lotus flowers
    const padMat = makeMat(0x7fb586, 0.78);
    const lotusMat = makeMat(0xf5b8b8, 0.65);
    const lilySpots = [
      [-18, 8], [-22, 12], [-14, 15], [2, -16], [6, -18], [-8, -19], [-20, -11], [10, 20], [16, 18],
    ];
    lilySpots.forEach(([x, z], idx) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(1.4 + (idx % 3) * 0.35, 1.4, 0.12, 14, 1, false, 0.25, Math.PI * 1.82), padMat);
      pad.position.set(x, -0.28, z);
      pad.rotation.y = idx * 1.1;
      this.scene.add(pad);
      if (idx % 2 === 0) {
        const flower = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.65, 7), lotusMat);
        flower.position.set(x, -0.04, z);
        flower.rotation.x = Math.PI;
        this.scene.add(flower);
      }
    });

    // Cozy Wooden Dock on West Shore + Parked Duck Pedal Boat
    const dockGroup = new THREE.Group();
    dockGroup.position.set(-41, 0.08, -2);
    const plankMat = makeMat(0xc9a079, 0.85);
    for (let i = 0; i < 6; i++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 5.2), plankMat);
      plank.position.set(i * 1.25 - 1, 0, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      dockGroup.add(plank);
    }
    const postGeo = new THREE.CylinderGeometry(0.22, 0.22, 2.2, 8);
    const postMat = makeMat(0x9a7352, 0.9);
    [[-1, -2.2], [-1, 2.2], [5.4, -2.2], [5.4, 2.2]].forEach(([px, pz]) => {
      const post = new THREE.Mesh(postGeo, postMat);
      post.position.set(px, -0.2, pz);
      post.castShadow = true;
      dockGroup.add(post);
    });
    this.scene.add(dockGroup);

    this.parkedDuckBoat = this.createDuckBoatMesh();
    this.parkedDuckBoat.position.set(-32.5, -0.15, -2);
    this.parkedDuckBoat.rotation.y = Math.PI / 2;
    this.scene.add(this.parkedDuckBoat);
  }

  buildTrail() {
    // Wide smooth cobblestone ribbon hugging Hồ Bảy Mẫu
    const segments = 180;
    const halfW = 2.85;
    const positions = [];
    const uvs = [];
    const indices = [];

    for (let i = 0; i <= segments; i++) {
      const t = i / segments;
      const pt = TRAIL_CURVE.getPointAt(t);
      const tan = TRAIL_CURVE.getTangentAt(t);
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();

      const l = pt.clone().addScaledVector(right, -halfW);
      const r = pt.clone().addScaledVector(right, halfW);
      positions.push(l.x, 0.05, l.z, r.x, 0.05, r.z);
      uvs.push(t, 0, t, 1);

      if (i < segments) {
        const a = i * 2;
        indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }

    const trailGeo = new THREE.BufferGeometry();
    trailGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    trailGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    trailGeo.setIndex(indices);
    trailGeo.computeVertexNormals();

    const trailMesh = new THREE.Mesh(
      trailGeo,
      new THREE.MeshStandardMaterial({ map: makeCobbleTexture(), roughness: 0.92, side: THREE.DoubleSide })
    );
    trailMesh.receiveShadow = true;
    this.scene.add(trailMesh);

    // Subtle stone curb dots bordering both sides of the path
    const curbGeo = new THREE.BoxGeometry(0.95, 0.2, 0.42);
    const curbMat = makeMat(0xded3c1, 0.9);
    for (let i = 0; i < 90; i++) {
      const t = i / 90;
      const pt = TRAIL_CURVE.getPointAt(t);
      const tan = TRAIL_CURVE.getTangentAt(t);
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      for (const side of [-1, 1]) {
        const c = new THREE.Mesh(curbGeo, curbMat);
        c.position.copy(pt).addScaledVector(right, side * (halfW + 0.16));
        c.position.y = 0.08;
        c.rotation.y = -Math.atan2(tan.z, tan.x);
        c.receiveShadow = true;
        this.scene.add(c);
      }
    }
  }

  buildPeaceIslandAndBridge() {
    // Raised grassy Đảo Hòa Bình
    const islandGeo = new THREE.CylinderGeometry(13.5, 16, 2.2, 24);
    const island = new THREE.Mesh(islandGeo, makeMat(0xc3dfb9, 0.92));
    island.scale.set(1, 1, 0.85);
    island.position.set(14, -0.35, 0);
    island.receiveShadow = true;
    island.castShadow = true;
    this.scene.add(island);

    // Sand edge ring
    const sandEdge = new THREE.Mesh(new THREE.CylinderGeometry(15.2, 16.5, 0.7, 24), makeMat(0xeae0cc, 0.9));
    sandEdge.scale.set(1, 1, 0.86);
    sandEdge.position.set(14, -0.42, 0);
    sandEdge.receiveShadow = true;
    this.scene.add(sandEdge);

    // Traditional glowing stone lantern on the island
    const lan = new THREE.Group();
    lan.position.set(8.5, 0.72, -3.5);
    const stMat = makeMat(0xc8bfb2, 0.9);
    const lanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.1, 1.3, 6), stMat);
    lanBase.position.set(0, 0.65, 0);
    lanBase.castShadow = true;
    lan.add(lanBase);
    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(1.15, 1.0, 1.15),
      new THREE.MeshStandardMaterial({ color: 0xfff0c2, emissive: 0xffc86b, emissiveIntensity: 0.4, roughness: 0.4 })
    );
    bulb.position.y = 1.8;
    lan.add(bulb);
    this.lampBulbs.push(bulb);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.1, 6), stMat);
    roof.position.y = 2.85;
    roof.castShadow = true;
    lan.add(roof);
    const lanLight = new THREE.PointLight(0xffcf7d, 0, 18);
    lanLight.position.set(0, 2.2, 0);
    lan.add(lanLight);
    this.lanternLights.push(lanLight);
    this.scene.add(lan);

    // Arched Wooden Bridge connecting East trail to Đảo Hòa Bình
    const woodMat = makeMat(0xcfa57c, 0.84);
    const railMat = makeMat(0x9a704b, 0.86);
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = 25.0 + t * 21.5;
      const y = Math.sin(t * Math.PI) * 2.15;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.28, 5.4), woodMat);
      plank.position.set(x, y, 0);
      plank.castShadow = true;
      plank.receiveShadow = true;
      this.scene.add(plank);

      if (i % 4 === 0) {
        for (const sz of [-2.55, 2.55]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 1.9, 8), railMat);
          post.position.set(x, y + 0.95, sz);
          post.castShadow = true;
          this.scene.add(post);
        }
      }
    }
    // Smooth arched handrails
    for (const sz of [-2.55, 2.55]) {
      const railPts = [];
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        railPts.push(new THREE.Vector3(25.0 + t * 21.5, Math.sin(t * Math.PI) * 2.15 + 1.82, sz));
      }
      const railCurve = new THREE.CatmullRomCurve3(railPts);
      const rail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 24, 0.15, 8, false), railMat);
      rail.castShadow = true;
      this.scene.add(rail);
    }

    // Lush island trees
    this.addCozyTree(19, -5.5, 1.25, 0x80b082);
    this.addCozyTree(6.5, 5.2, 1.0, 0x99c292);
    this.addCozyTree(18.5, 7, 0.88, 0xf2bec2); // tiny cherry-pink accent
  }

  buildGatesAndPlazas() {
    const createGate = (x, z, rotY, titleText) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = rotY;
      const cream = makeMat(0xf4ecdc, 0.86);
      const green = makeMat(0x749978, 0.8);

      [-6.5, 6.5].forEach((px) => {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.7, 7.6, 1.7), cream);
        pillar.position.set(px, 3.8, 0);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        g.add(pillar);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.65, 2.3), green);
        cap.position.set(px, 7.8, 0);
        g.add(cap);
      });

      const beam = new THREE.Mesh(new THREE.BoxGeometry(16.2, 1.4, 2.1), green);
      beam.position.set(0, 7.1, 0);
      beam.castShadow = true;
      g.add(beam);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(17.8, 0.7, 3.2), makeMat(0x5f8263, 0.78));
      roof.position.set(0, 8.1, 0);
      roof.castShadow = true;
      g.add(roof);

      const signMat = new THREE.MeshStandardMaterial({
        map: makeTextTexture(titleText, { font: 'bold 40px Quicksand, sans-serif' }),
        roughness: 0.7,
      });
      const sign = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.1, 0.28), signMat);
      sign.position.set(0, 7.05, 1.15);
      g.add(sign);
      const signBack = sign.clone();
      signBack.position.z = -1.15;
      signBack.rotation.y = Math.PI;
      g.add(signBack);

      this.scene.add(g);
      (this.staticRoots ||= []).push(g);
    };

    // North Entrance: Cổng Trần Nhân Tông
    createGate(0, -58, 0, 'CỔNG TRẦN NHÂN TÔNG');
    const plaza = new THREE.Mesh(new THREE.CylinderGeometry(11.5, 12, 0.14, 28), makeMat(0xf0e7d8, 0.92));
    plaza.position.set(0, 0.02, -52);
    plaza.receiveShadow = true;
    this.scene.add(plaza);

    // South-East Entrance: Cổng Đại Cồ Việt
    createGate(48, 52, -0.78, 'CỔNG ĐẠI CỒ VIỆT');

    // Máy Gắp Thú 3D (Gachapon Booth beside North Gate — clickable!)
    const gacha = new THREE.Group();
    gacha.position.set(10.5, 0, -49.5);
    gacha.rotation.y = -0.35;
    const gBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 2.6, 2.3), makeMat(0xf4c2ba, 0.7));
    gBase.position.y = 1.3;
    gBase.castShadow = true;
    gacha.add(gBase);
    const gDome = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 2.5, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, roughness: 0.15 })
    );
    gDome.position.y = 3.85;
    gacha.add(gDome);
    const gRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 2.7), makeMat(0x7a9d7e, 0.72));
    gRoof.position.y = 5.35;
    gRoof.castShadow = true;
    gacha.add(gRoof);
    const capColors = [0xf2c97d, 0xb8d8d8, 0xc7b9d9, 0xe8a598, 0x9dbe96];
    for (let i = 0; i < 8; i++) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 8), makeMat(capColors[i % capColors.length], 0.4));
      cap.position.set((Math.random() - 0.5) * 1.6, 3.0 + (i % 3) * 0.58, (Math.random() - 0.5) * 1.2);
      gacha.add(cap);
    }
    const gKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 12), makeMat(0xfffdf6, 0.5));
    gKnob.rotation.x = Math.PI / 2;
    gKnob.position.set(0, 1.5, 1.25);
    gacha.add(gKnob);
    gacha.userData = { interactType: 'gachapon', label: 'Máy Gắp Thú Pastel' };
    this.registerInteractable(gacha);
    this.scene.add(gacha);

    // Bảng Tin Đầu Cổng 3D (Bulletin Board — clickable!)
    const board = new THREE.Group();
    board.position.set(-10.5, 0, -49.5);
    board.rotation.y = 0.35;
    const bWood = makeMat(0xb68d67, 0.85);
    [-1.6, 1.6].forEach((px) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.8, 8), bWood);
      p.position.set(px, 1.9, 0);
      p.castShadow = true;
      board.add(p);
    });
    const frame = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.7, 0.26), bWood);
    frame.position.y = 3.2;
    frame.castShadow = true;
    board.add(frame);
    const cork = new THREE.Mesh(
      new THREE.PlaneGeometry(3.7, 2.2),
      new THREE.MeshStandardMaterial({ map: makeTextTexture('LỜI NHẮN HÔM NAY', { bg: '#FFF7E6', font: 'bold 34px Patrick Hand, sans-serif' }), roughness: 0.9 })
    );
    cork.position.set(0, 3.2, 0.14);
    board.add(cork);
    const corkBack = cork.clone();
    corkBack.position.z = -0.14;
    corkBack.rotation.y = Math.PI;
    board.add(corkBack);
    board.userData = { interactType: 'bulletin', label: 'Bảng Tin Đầu Cổng' };
    this.registerInteractable(board);
    this.scene.add(board);
  }

  addCozyTree(x, z, scale = 1, leafColor = 0x86b285) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.65, 3.6, 7), makeMat(0xa57c5b, 0.9));
    trunk.position.y = 1.8;
    trunk.castShadow = true;
    g.add(trunk);

    const leafMat = makeMat(leafColor, 0.85, 0, { flatShading: true });
    const leafMat2 = makeMat(new THREE.Color(leafColor).offsetHSL(0, 0, 0.05).getHex(), 0.85, 0, { flatShading: true });
    const puffs = [
      [0, 4.9, 0, 2.7],
      [-1.4, 4.1, 0.7, 1.9],
      [1.5, 4.2, -0.5, 1.85],
      [0.4, 6.2, 0.3, 1.8],
    ];
    puffs.forEach(([px, py, pz, r], idx) => {
      const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), idx % 2 === 0 ? leafMat : leafMat2);
      m.position.set(px, py, pz);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    });
    this.scene.add(g);
    (this.staticRoots ||= []).push(g);
  }

  addPalmTree(x, z, scale = 1) {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.scale.setScalar(scale);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.45, 3.2, 0.2),
      new THREE.Vector3(-0.35, 6.8, -0.2),
      new THREE.Vector3(0.25, 9.6, 0.1),
    ]);
    const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.36, 7, false), makeMat(0xb08968, 0.88));
    trunk.castShadow = true;
    g.add(trunk);

    const crown = new THREE.Group();
    crown.position.set(0.25, 9.6, 0.1);
    const frondMat = makeMat(0x76a278, 0.8, 0, { side: THREE.DoubleSide, flatShading: true });
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      const frond = new THREE.Mesh(new THREE.ConeGeometry(1.15, 4.6, 4), frondMat);
      frond.scale.set(0.55, 1, 0.18);
      frond.rotation.z = Math.PI * 0.62;
      frond.rotation.y = angle;
      frond.position.set(Math.cos(angle) * 1.9, -0.4, -Math.sin(angle) * 1.9);
      frond.castShadow = true;
      crown.add(frond);
    }
    crown.userData.phase = Math.random() * Math.PI * 2;
    this.swayingPalms.push(crown);
    g.add(crown);
    this.scene.add(g);
  }

  buildFlora() {
    // Rừng Cọ (North-East)
    const palmSpots = [
      [56, -34, 1.15], [64, -26, 1.0], [62, -14, 1.18], [58, -3, 0.92],
      [68, -20, 1.08], [49, -39, 0.96], [66, -34, 1.2],
    ];
    palmSpots.forEach(([x, z, s]) => this.addPalmTree(x, z, s));

    // Vườn Hoa Giấy (South-West Pergola)
    const pergola = new THREE.Group();
    pergola.position.set(-53, 0, 29);
    pergola.rotation.y = 0.65;
    const wMat = makeMat(0xbc9672, 0.86);
    for (const px of [-5, 5]) {
      for (const pz of [-2.4, 2.4]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 0.45), wMat);
        post.position.set(px, 2.6, pz);
        post.castShadow = true;
        pergola.add(post);
      }
    }
    for (let i = -5.5; i <= 5.5; i += 1.8) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.25, 5.6), wMat);
      slat.position.set(i, 5.25, 0);
      slat.castShadow = true;
      pergola.add(slat);
    }
    const pinkColors = [0xe89ca0, 0xf2b8b5, 0xdf828b, 0xf6c9c4];
    for (let i = 0; i < 24; i++) {
      const bl = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1.1 + Math.random() * 0.65, 1),
        makeMat(pinkColors[i % pinkColors.length], 0.82, 0, { flatShading: true })
      );
      bl.position.set((Math.random() - 0.5) * 11, 4.9 + Math.random() * 1.1, (Math.random() - 0.5) * 5.2);
      bl.castShadow = true;
      pergola.add(bl);
    }
    this.scene.add(pergola);

    // Outer Park Ring of Cozy Trees
    const treePalette = [0x82b084, 0x94bd90, 0x729f75, 0xa2c598, 0xf0bcc2];
    for (let i = 0; i < 52; i++) {
      const a = (i / 52) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
      const dist = 63 + Math.random() * 28;
      const x = Math.cos(a) * dist * 1.12;
      const z = Math.sin(a) * dist * 0.94;
      // Leave gates clear
      if (Math.abs(x) < 15 && z < -45) continue;
      if (Math.hypot(x - 48, z - 52) < 15) continue;
      if (Math.hypot(x + 53, z - 29) < 12) continue;
      const color = i % 9 === 0 ? treePalette[4] : treePalette[i % 4];
      this.addCozyTree(x, z, 0.85 + Math.random() * 0.72, color);
    }

    // Scattered wildflower tufts near the path
    const flColors = [0xfffdf6, 0xf2c97d, 0xf2b5b2, 0xd8c9eb];
    for (let i = 0; i < 42; i++) {
      const t = Math.random();
      const pt = TRAIL_CURVE.getPointAt(t);
      const tan = TRAIL_CURVE.getTangentAt(t);
      const right = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      const side = Math.random() < 0.5 ? -1 : 1;
      const pos = pt.clone().addScaledVector(right, side * (4.2 + Math.random() * 4.5));
      if (Math.hypot(pos.x / 40, pos.z / 30) < 1.05) continue;
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.32, 6, 6),
        makeMat(flColors[i % flColors.length], 0.7)
      );
      fl.position.set(pos.x, 0.25, pos.z);
      this.scene.add(fl);
      (this.staticRoots ||= []).push(fl);
    }
  }

  buildBenches() {
    const stoneMat = makeMat(0xebe3d5, 0.86);
    const legMat = makeMat(0xc3b9a8, 0.88);
    BENCHES.forEach((b) => {
      const g = new THREE.Group();
      const gy = getGroundHeight(b.x, b.z);
      g.position.set(b.x, gy, b.z);
      g.rotation.y = b.rot;

      const seat = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.28, 1.35), stoneMat);
      seat.position.y = 0.85;
      seat.castShadow = true;
      seat.receiveShadow = true;
      g.add(seat);

      const back = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.1, 0.25), stoneMat);
      back.position.set(0, 1.55, -0.55);
      back.rotation.x = -0.1;
      back.castShadow = true;
      g.add(back);

      [-1.65, 1.65].forEach((lx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.82, 1.0), legMat);
        leg.position.set(lx, 0.41, 0);
        leg.castShadow = true;
        g.add(leg);
      });

      // Floating marker diamond (gold if unread, blush pink if read)
      const isRead = this.readBenchIds.has(b.id);
      const marker = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.45, 0),
        new THREE.MeshStandardMaterial({
          color: isRead ? 0xe8a598 : 0xf2c97d,
          emissive: isRead ? 0xd98a7c : 0xe5b14e,
          emissiveIntensity: 0.45,
          roughness: 0.35,
        })
      );
      marker.position.set(0, 3.05, 0);
      marker.userData.baseY = 3.05;
      g.add(marker);
      this.benchMarkers.set(b.id, marker);

      g.userData = { interactType: 'bench', benchId: b.id, label: b.name };
      this.registerInteractable(g);
      this.scene.add(g);
    });
  }

  markBenchRead(benchId) {
    this.readBenchIds.add(benchId);
    const marker = this.benchMarkers.get(benchId);
    if (marker) {
      marker.material.color.setHex(0xe8a598);
      marker.material.emissive.setHex(0xd98a7c);
    }
  }

  buildLamps() {
    const poleMat = makeMat(0x637868, 0.7);
    const count = 12;
    for (let i = 0; i < count; i++) {
      const t = (i + 0.3) / count;
      const pt = TRAIL_CURVE.getPointAt(t);
      const tan = TRAIL_CURVE.getTangentAt(t);
      const out = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      // Always place on outer edge of loop
      if (out.dot(pt) < 0) out.negate();
      const pos = pt.clone().addScaledVector(out, 3.85);

      const g = new THREE.Group();
      g.position.set(pos.x, 0, pos.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 5.4, 8), poleMat);
      pole.position.y = 2.7;
      pole.castShadow = true;
      g.add(pole);

      const globe = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 12, 10),
        new THREE.MeshStandardMaterial({ color: 0xfff5d4, emissive: 0xffc873, emissiveIntensity: 0, roughness: 0.3 })
      );
      globe.position.y = 5.6;
      g.add(globe);
      this.lampBulbs.push(globe);

      if (i % 2 === 0) {
        const pl = new THREE.PointLight(0xffcf82, 0, 22);
        pl.position.set(0, 5.2, 0);
        g.add(pl);
        this.lanternLights.push(pl);
      }
      this.scene.add(g);
    }
  }

  createDuckBoatMesh() {
    return createPedalDuck();
  }

  buildAvocadoCharacter() {
    this.boRoot = new THREE.Group();
    this.boVisual = new THREE.Group();
    this.boRoot.add(this.boVisual);

    // Sculpted pear-shaped avocado rind via LatheGeometry!
    const profile = [
      new THREE.Vector2(0.01, 0.0),
      new THREE.Vector2(0.72, 0.08),
      new THREE.Vector2(1.08, 0.42),
      new THREE.Vector2(1.16, 0.92),
      new THREE.Vector2(1.02, 1.52),
      new THREE.Vector2(0.76, 2.05),
      new THREE.Vector2(0.45, 2.48),
      new THREE.Vector2(0.01, 2.66),
    ];
    const bodyGeo = new THREE.LatheGeometry(profile, 22);
    bodyGeo.scale(1, 1, 0.78);
    const rindMat = makeMat(0x6b946f, 0.65);
    const bodyMesh = new THREE.Mesh(bodyGeo, rindMat);
    bodyMesh.position.y = 0.42;
    bodyMesh.castShadow = true;
    this.boVisual.add(bodyMesh);

    // Creamy pale yellow-green flesh face plate (+Z forward!)
    const flesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.96, 18, 16),
      makeMat(0xeef4c9, 0.72)
    );
    flesh.scale.set(0.94, 1.24, 0.24);
    flesh.position.set(0, 1.56, 0.73);
    this.boVisual.add(flesh);

    // Glossy warm-brown avocado seed belly
    const seed = new THREE.Mesh(
      new THREE.SphereGeometry(0.48, 16, 14),
      makeMat(0x9c6b4e, 0.28, 0.08)
    );
    seed.scale.set(1, 1, 0.62);
    seed.position.set(0, 1.15, 0.88);
    this.boVisual.add(seed);

    // Cute eyes with sparkle
    const eyeMat = makeMat(0x3a332d, 0.2);
    const specMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    [-0.31, 0.31].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), eyeMat);
      eye.position.set(ex, 1.98, 0.92);
      this.boVisual.add(eye);
      const sp = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), specMat);
      sp.position.set(ex - 0.03, 2.02, 1.01);
      this.boVisual.add(sp);
    });

    // Rosy blush cheeks
    const blushMat = makeMat(0xe8a598, 0.8);
    [-0.52, 0.52].forEach((bx) => {
      const bl = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8), blushMat);
      bl.scale.set(1.2, 0.65, 0.4);
      bl.position.set(bx, 1.82, 0.9);
      this.boVisual.add(bl);
    });

    // Stubby swinging arms & feet
    const limbMat = makeMat(0x5d8461, 0.72);
    this.boLegL = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.34, 6, 8), limbMat);
    this.boLegL.position.set(-0.42, 0.34, 0);
    this.boLegL.castShadow = true;
    this.boLegR = this.boLegL.clone();
    this.boLegR.position.x = 0.42;
    this.boVisual.add(this.boLegL, this.boLegR);

    this.boArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.46, 6, 8), limbMat);
    this.boArmL.position.set(-1.08, 1.55, 0.05);
    this.boArmL.rotation.z = 0.55;
    this.boArmR = this.boArmL.clone();
    this.boArmR.position.x = 1.08;
    this.boArmR.rotation.z = -0.55;
    this.boVisual.add(this.boArmL, this.boArmR);

    // Wardrobe 3D accessory mount
    this.boAccGroup = new THREE.Group();
    this.boVisual.add(this.boAccGroup);
    this.setEquippedItem(this.equippedItem);

    // Magic Overlays: Umbrella 3D
    this.boUmbrella = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.1, 8), makeMat(0xa68265, 0.7));
    pole.position.set(0.85, 2.85, 0.25);
    this.boUmbrella.add(pole);
    const canopy = new THREE.Mesh(
      new THREE.ConeGeometry(2.15, 0.95, 16),
      makeMat(0xf5c8c0, 0.65, 0, { side: THREE.DoubleSide })
    );
    canopy.position.set(0.85, 4.25, 0.25);
    canopy.castShadow = true;
    this.boUmbrella.add(canopy);
    this.boUmbrella.visible = false;
    this.boVisual.add(this.boUmbrella);

    // Magic Overlays: Matcha / Milk tea cup 3D
    this.boDrink = new THREE.Group();
    this.boDrink.position.set(-1.28, 1.52, 0.45);
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.72, 12), makeMat(0xc4dec2, 0.4));
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), makeMat(0xfffdf8, 0.35));
    lid.position.y = 0.36;
    const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), makeMat(0xe8a598, 0.4));
    straw.position.set(0.06, 0.56, 0);
    straw.rotation.z = -0.18;
    this.boDrink.add(cup, lid, straw);
    this.boDrink.visible = false;
    this.boVisual.add(this.boDrink);

    // Magic Overlays: Giant Cozy Avocado Hug Buddy 3D
    this.boHugBuddy = new THREE.Group();
    const hugOuter = new THREE.Mesh(new THREE.SphereGeometry(1.9, 18, 16), makeMat(0x8bb38e, 0.75));
    hugOuter.scale.set(1.08, 1.15, 0.92);
    hugOuter.position.set(0, 1.75, -0.35);
    const hugArmL = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 1.5, 6, 8), makeMat(0x6b946f, 0.7));
    hugArmL.position.set(-1.25, 1.65, 0.6);
    hugArmL.rotation.set(0.3, 0, -1.2);
    const hugArmR = hugArmL.clone();
    hugArmR.position.x = 1.25;
    hugArmR.rotation.z = 1.2;
    this.boHugBuddy.add(hugOuter, hugArmL, hugArmR);
    this.boHugBuddy.visible = false;
    this.boRoot.add(this.boHugBuddy);

    // Burst Rides: Duck Pedal Boat & Giant Avocado Surfboard
    this.boDuckBoat = this.createDuckBoatMesh();
    this.boDuckBoat.position.y = -0.2;
    this.boDuckBoat.visible = false;
    this.boRoot.add(this.boDuckBoat);

    this.boAvocadoSurf = new THREE.Group();
    const surfRind = new THREE.Mesh(new THREE.SphereGeometry(1.75, 18, 12), makeMat(0x5a815e, 0.55));
    surfRind.scale.set(0.95, 0.24, 1.7);
    const surfFlesh = new THREE.Mesh(new THREE.SphereGeometry(1.52, 16, 10), makeMat(0xeef4c9, 0.62));
    surfFlesh.scale.set(0.9, 0.22, 1.55);
    surfFlesh.position.y = 0.08;
    const surfPit = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), makeMat(0x9c6b4e, 0.3));
    surfPit.scale.set(1, 0.45, 1.1);
    surfPit.position.set(0, 0.14, -0.5);
    this.boAvocadoSurf.add(surfRind, surfFlesh, surfPit);
    this.boAvocadoSurf.position.y = 0.22;
    this.boAvocadoSurf.visible = false;
    this.boRoot.add(this.boAvocadoSurf);

    const start = TRAIL_CURVE.getPointAt(0);
    this.boRoot.position.copy(start);
    this.scene.add(this.boRoot);
  }

  setEquippedItem(itemId) {
    this.equippedItem = itemId;
    if (!this.boAccGroup) return;
    while (this.boAccGroup.children.length) {
      this.boAccGroup.remove(this.boAccGroup.children[0]);
    }

    const addSprout = () => {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.45, 6), makeMat(0x5c7e61, 0.7));
      stem.position.set(0, 3.16, 0);
      const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 6), makeMat(0x8bc183, 0.6));
      leaf1.scale.set(1.3, 0.32, 0.65);
      leaf1.position.set(0.26, 3.38, 0);
      leaf1.rotation.z = 0.45;
      const leaf2 = leaf1.clone();
      leaf2.position.x = -0.22;
      leaf2.rotation.z = -0.5;
      this.boAccGroup.add(stem, leaf1, leaf2);
    };

    if (itemId === 'default' || ['avocado_backpack', 'sunglasses', 'cozy_scarf', 'cute_sign'].includes(itemId)) {
      addSprout();
    }

    if (itemId === 'avocado_backpack') {
      const pack = new THREE.Mesh(new THREE.SphereGeometry(0.68, 12, 10), makeMat(0x5e8362, 0.7));
      pack.scale.set(0.82, 1.05, 0.55);
      pack.position.set(0, 1.48, -0.82);
      const pFlesh = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), makeMat(0xeef4c9, 0.7));
      pFlesh.scale.set(0.8, 1.0, 0.2);
      pFlesh.position.set(0, 1.48, -1.12);
      const pSeed = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), makeMat(0x9c6b4e, 0.35));
      pSeed.position.set(0, 1.32, -1.18);
      this.boAccGroup.add(pack, pFlesh, pSeed);
    } else if (itemId === 'bunny_ears') {
      const earMat = makeMat(0xfffdf8, 0.8);
      const innerMat = makeMat(0xf3c1b8, 0.8);
      [-0.36, 0.36].forEach((x, idx) => {
        const ear = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.85, 6, 8), earMat);
        ear.position.set(x, 3.35, 0);
        ear.rotation.z = idx === 0 ? 0.22 : -0.22;
        const inner = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.6, 5, 6), innerMat);
        inner.position.set(x, 3.35, 0.14);
        inner.rotation.z = idx === 0 ? 0.22 : -0.22;
        this.boAccGroup.add(ear, inner);
      });
    } else if (itemId === 'duck_hat') {
      const dYel = makeMat(0xffe07a, 0.55);
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), dYel);
      body.scale.set(1, 0.72, 1.25);
      body.position.set(0, 3.12, 0);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), dYel);
      head.position.set(0, 3.55, 0.28);
      const bill = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.3, 6), makeMat(0xf0944d, 0.6));
      bill.rotation.x = Math.PI / 2;
      bill.position.set(0, 3.5, 0.62);
      this.boAccGroup.add(body, head, bill);
    } else if (itemId === 'sunglasses') {
      const glassMat = makeMat(0x3a322e, 0.18, 0.5);
      const rimMat = makeMat(0xf2c97d, 0.35, 0.6);
      [-0.32, 0.32].forEach((x) => {
        const lens = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.3, 0.14), glassMat);
        lens.position.set(x, 2.0, 0.96);
        this.boAccGroup.add(lens);
      });
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.08, 0.1), rimMat);
      bridge.position.set(0, 2.04, 0.96);
      this.boAccGroup.add(bridge);
    } else if (itemId === 'cozy_scarf') {
      const scMat = makeMat(0xe8a598, 0.85);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.2, 8, 18), scMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, 1.56, 0.12);
      const tail = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.85, 0.16), scMat);
      tail.position.set(0.45, 1.15, 0.9);
      tail.rotation.z = -0.22;
      this.boAccGroup.add(ring, tail);
    } else if (itemId === 'cute_sign') {
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.8, 6), makeMat(0x9c6b4e, 0.8));
      stick.position.set(1.45, 2.1, 0.3);
      const board = new THREE.Mesh(
        new THREE.BoxGeometry(2.15, 1.1, 0.12),
        new THREE.MeshStandardMaterial({
          map: makeTextTexture('Hôm nay tui', { subtext: 'rất xinh ♥', width: 320, height: 170, font: 'bold 40px Quicksand, sans-serif' }),
          roughness: 0.7,
        })
      );
      board.position.set(1.45, 2.95, 0.3);
      board.rotation.z = -0.08;
      this.boAccGroup.add(stick, board);
    } else if (itemId === 'flower_crown') {
      const fColors = [0xf7c7be, 0xfffdf8, 0xe6d2f0, 0xf2c97d];
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 8), makeMat(fColors[i % fColors.length], 0.7));
        fl.position.set(Math.cos(a) * 0.56, 2.86, Math.sin(a) * 0.45);
        this.boAccGroup.add(fl);
      }
    } else if (itemId === 'beret_hat') {
      const beret = new THREE.Mesh(new THREE.SphereGeometry(0.82, 14, 10), makeMat(0xf3e5d0, 0.85));
      beret.scale.set(1, 0.36, 0.92);
      beret.position.set(0.05, 2.96, 0);
      beret.rotation.z = -0.18;
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.25, 6), makeMat(0x9c6b4e, 0.8));
      knob.position.set(0.12, 3.28, 0);
      this.boAccGroup.add(beret, knob);
    }
  }

  createCatMesh(furColor = 0xf2be86) {
    const g = new THREE.Group();
    const mat = makeMat(furColor, 0.82);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), mat);
    body.scale.set(0.9, 0.85, 1.3);
    body.position.y = 0.55;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 12, 10), mat);
    head.position.set(0, 1.05, 0.58);
    head.castShadow = true;
    g.add(head);
    [-0.26, 0.26].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 4), mat);
      ear.position.set(ex, 1.48, 0.58);
      g.add(ear);
    });
    const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.72, 5, 6), mat);
    tail.position.set(0, 0.95, -0.78);
    tail.rotation.x = -0.55;
    g.add(tail);
    g.userData.tail = tail;
    return g;
  }

  buildCats() {
    // Magic companion cat (runs beside Bơ when typing mèo/meow)
    this.companionCat = this.createCatMesh(0xf2be86);
    this.companionCat.visible = false;
    this.scene.add(this.companionCat);

    // Park visiting cat (clickable on map when spawned!)
    this.visitingCat = this.createCatMesh(0xf6e8de);
    const pawBadge = new THREE.Mesh(
      new THREE.SphereGeometry(0.55, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0xe8a598, emissive: 0xe8a598, emissiveIntensity: 0.4 })
    );
    pawBadge.position.set(0, 2.7, 0);
    this.visitingCat.add(pawBadge);
    this.visitingCat.userData.pawBadge = pawBadge;
    this.visitingCat.userData.interactType = 'cat';
    this.visitingCat.visible = false;
    this.registerInteractable(this.visitingCat);
    this.scene.add(this.visitingCat);
  }

  showVisitingCat(spot, furHex = 0xf6e8de) {
    if (!this.visitingCat) return;
    const gy = getGroundHeight(spot.x, spot.z);
    this.visitingCat.position.set(spot.x, gy, spot.z);
    this.visitingCat.traverse((child) => {
      if (child.isMesh && child !== this.visitingCat.userData.pawBadge) {
        child.material.color.setHex(furHex);
      }
    });
    this.visitingCat.visible = true;
  }

  hideVisitingCat() {
    if (this.visitingCat) this.visitingCat.visible = false;
  }

  buildWeatherSystems() {
    // 1. Fireflies (clustered heavily around Đảo Hòa Bình!)
    const ffGeo = new THREE.BufferGeometry();
    const ffCount = 54;
    const ffPos = new Float32Array(ffCount * 3);
    this.fireflyMeta = [];
    for (let i = 0; i < ffCount; i++) {
      const aroundIsland = i < 34;
      const cx = aroundIsland ? 14 : 0;
      const cz = 0;
      const rad = aroundIsland ? 4 + Math.random() * 14 : 18 + Math.random() * 44;
      const ang = Math.random() * Math.PI * 2;
      ffPos[i * 3] = cx + Math.cos(ang) * rad;
      ffPos[i * 3 + 1] = 1.5 + Math.random() * 5.2;
      ffPos[i * 3 + 2] = cz + Math.sin(ang) * rad;
      this.fireflyMeta.push({ baseY: ffPos[i * 3 + 1], phase: Math.random() * Math.PI * 2, speed: 1 + Math.random() * 1.4 });
    }
    ffGeo.setAttribute('position', new THREE.BufferAttribute(ffPos, 3));
    this.fireflyMat = new THREE.PointsMaterial({ color: 0xfff599, size: 0.95, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
    this.fireflies = new THREE.Points(ffGeo, this.fireflyMat);
    this.fireflies.visible = false;
    this.scene.add(this.fireflies);

    // 2. Rain streaks (follow around Bơ!)
    const rainCount = 260;
    const rainPos = new Float32Array(rainCount * 6);
    for (let i = 0; i < rainCount; i++) {
      const rx = (Math.random() - 0.5) * 65;
      const ry = Math.random() * 28;
      const rz = (Math.random() - 0.5) * 65;
      rainPos[i * 6] = rx;
      rainPos[i * 6 + 1] = ry;
      rainPos[i * 6 + 2] = rz;
      rainPos[i * 6 + 3] = rx - 0.25;
      rainPos[i * 6 + 4] = ry - 1.65;
      rainPos[i * 6 + 5] = rz;
    }
    const rainGeo = new THREE.BufferGeometry();
    rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
    this.rainLines = new THREE.LineSegments(
      rainGeo,
      new THREE.LineBasicMaterial({ color: 0xdff2f7, transparent: true, opacity: 0.55 })
    );
    this.rainLines.visible = false;
    this.scene.add(this.rainLines);

    // 3. Falling leaves / petals
    const leafCount = 46;
    const leafGeo = new THREE.PlaneGeometry(0.55, 0.3);
    this.leafMeshes = [];
    const leafColors = [0x9bc492, 0xf2b5b2, 0xf4cf84, 0xd8b290];
    for (let i = 0; i < leafCount; i++) {
      const m = new THREE.Mesh(leafGeo, makeMat(leafColors[i % leafColors.length], 0.8, 0, { side: THREE.DoubleSide }));
      m.position.set((Math.random() - 0.5) * 90, 4 + Math.random() * 18, (Math.random() - 0.5) * 80);
      m.userData = { speed: 0.65 + Math.random() * 0.9, phase: Math.random() * Math.PI * 2 };
      this.leafMeshes.push(m);
      this.scene.add(m);
    }
  }

  applyWeather(weather) {
    this.currentWeather = weather;
    const p = WEATHER_PRESETS[weather] || WEATHER_PRESETS.sunny;
    this.skyUniforms.topColor.value.setHex(p.skyTop);
    this.skyUniforms.bottomColor.value.setHex(p.skyBottom);
    this.scene.fog.color.setHex(p.fog);
    this.scene.fog.near = p.fogNear;
    this.scene.fog.far = p.fogFar;
    this.sunLight.color.setHex(p.sunColor);
    this.sunLight.intensity = p.sunIntensity * SUN_BOOST;
    this.sunOffset.set(...p.sunPos);
    this.sunLight.position.copy(this.sunOffset).add(this.sunLight.target.position);
    this.hemiLight.color.setHex(p.hemiSky);
    this.hemiLight.groundColor.setHex(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity * HEMI_BOOST;
    this.waterMat.color.setHex(p.waterColor);
    this.starsMat.opacity = p.starsOpacity;
    this.orbMesh.material.color.setHex(weather === 'night' ? 0xf2f0d8 : weather === 'sunset' ? 0xffb382 : 0xfff2bd);
    this.orbMesh.position.set(...p.sunPos.map((v) => v * 1.9));

    this.lampBulbs.forEach((b) => { b.material.emissiveIntensity = p.lampGlow; });
    this.lanternLights.forEach((l) => { l.intensity = p.lampGlow * 1.4 * LAMP_BOOST; });

    this.fireflies.visible = weather === 'night';
    this.rainLines.visible = weather === 'rain';
    this.leafMeshes.forEach((m) => { m.visible = weather === 'cloudy' || weather === 'sunset' || weather === 'sunny'; });
  }

  registerInteractable(group) {
    group.traverse((child) => {
      if (child.isMesh) {
        child.userData.__interactRoot = group;
      }
    });
    this.interactables.push(group);
  }

  pickInteractable(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.interactables, true);
    for (const h of hits) {
      const root = h.object.userData.__interactRoot;
      if (root && root.visible) return root.userData;
    }
    return null;
  }

  spawnTrailPuff(worldPos, ride) {
    const colors = ride === 'duck'
      ? [0xebf7f7, 0xfffdf6, 0xb8d8d8]
      : [0xf7c7be, 0xf9e3a1, 0xb8e0c8, 0xb8d4e8, 0xd8c9eb];
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.36 + Math.random() * 0.25, 8, 6),
      new THREE.MeshBasicMaterial({ color: colors[Math.floor(Math.random() * colors.length)], transparent: true, opacity: 0.9 })
    );
    m.position.set(worldPos.x + (Math.random() - 0.5) * 0.9, worldPos.y + 0.5 + Math.random() * 0.4, worldPos.z + (Math.random() - 0.5) * 0.9);
    m.userData = { life: 1.0, vy: 0.7 + Math.random() * 0.6 };
    this.trailParticles.push(m);
    this.scene.add(m);
  }

  projectWorldToScreen(worldVec) {
    const v = worldVec.clone().project(this.camera);
    const inFront = v.z < 1 && v.z > -1;
    return {
      x: (v.x * 0.5 + 0.5) * window.innerWidth,
      y: (-v.y * 0.5 + 0.5) * window.innerHeight,
      visible: inFront,
    };
  }

  updateEnvironment(dt, elapsedSec, boPos) {
    for (const fn of this.extraUpdaters || []) fn(dt, elapsedSec, boPos);
    // Keep the shadow frustum centred on Bơ (snapped to shadow texels to avoid shimmering)
    if (boPos) {
      const t = this._shadowTexel || 0.05;
      const tx = Math.round(boPos.x / t) * t;
      const tz = Math.round(boPos.z / t) * t;
      this.sunLight.target.position.set(tx, 0, tz);
      this.sunLight.position.set(tx + this.sunOffset.x, this.sunOffset.y, tz + this.sunOffset.z);
      this.sunLight.target.updateMatrixWorld();
    }
    // Gentle lake wave ripple
    const posAttr = this.waterMesh.geometry.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      posAttr.setY(i, Math.sin(vx * 0.14 + elapsedSec * 1.4) * 0.1 + Math.cos(vz * 0.16 + elapsedSec * 1.1) * 0.08);
    }
    posAttr.needsUpdate = true;

    // Gentle sway on palm crowns
    for (const crown of this.swayingPalms) {
      crown.rotation.z = Math.sin(elapsedSec * 1.15 + crown.userData.phase) * 0.06;
    }

    // Float bench markers
    for (const marker of this.benchMarkers.values()) {
      marker.rotation.y += dt * 1.4;
      marker.position.y = marker.userData.baseY + Math.sin(elapsedSec * 2.4) * 0.25;
    }

    // Visiting cat paw badge bob + tail wag
    if (this.visitingCat?.visible) {
      this.visitingCat.userData.pawBadge.position.y = 2.75 + Math.sin(elapsedSec * 4) * 0.26;
      this.visitingCat.userData.tail.rotation.z = Math.sin(elapsedSec * 5) * 0.35;
    }
    if (this.companionCat?.visible) {
      this.companionCat.userData.tail.rotation.z = Math.sin(elapsedSec * 7) * 0.45;
    }

    // Drifting clouds
    for (const c of this.clouds) {
      c.position.x += c.userData.speed * dt;
      if (c.position.x > 130) c.position.x = -130;
    }

    // Gliding birds
    for (const b of this.birds) {
      const u = b.userData;
      u.angle += u.speed * dt;
      b.position.set(Math.cos(u.angle) * u.radius, u.height + Math.sin(elapsedSec * 2 + u.angle) * 0.5, Math.sin(u.angle) * u.radius * 0.78);
      b.rotation.y = -u.angle;
      const flap = Math.sin(elapsedSec * 8 + u.angle) * 0.35;
      u.wl.rotation.z = flap;
      u.wr.rotation.z = -flap;
    }

    // Fireflies bobbing at night
    if (this.fireflies.visible) {
      const attr = this.fireflies.geometry.attributes.position;
      for (let i = 0; i < this.fireflyMeta.length; i++) {
        const m = this.fireflyMeta[i];
        attr.setY(i, m.baseY + Math.sin(elapsedSec * m.speed + m.phase) * 0.65);
      }
      attr.needsUpdate = true;
      this.fireflyMat.opacity = 0.65 + Math.sin(elapsedSec * 3.2) * 0.25;
    }

    // Rain centered around Bơ
    if (this.rainLines.visible && boPos) {
      this.rainLines.position.set(boPos.x, 0, boPos.z);
      const rp = this.rainLines.geometry.attributes.position;
      for (let i = 0; i < rp.count; i += 2) {
        let y = rp.getY(i) - 24 * dt;
        if (y < 0) y = 26;
        rp.setY(i, y);
        rp.setY(i + 1, y - 1.65);
      }
      rp.needsUpdate = true;
    }

    // Falling pastel leaves
    for (const leaf of this.leafMeshes) {
      if (!leaf.visible) continue;
      leaf.position.y -= leaf.userData.speed * dt;
      leaf.position.x += Math.sin(elapsedSec + leaf.userData.phase) * 0.85 * dt;
      leaf.rotation.x += dt * 1.1;
      leaf.rotation.z += dt * 0.8;
      if (leaf.position.y < 0.1) {
        leaf.position.y = 18 + Math.random() * 6;
        leaf.position.x = (boPos?.x || 0) + (Math.random() - 0.5) * 65;
        leaf.position.z = (boPos?.z || 0) + (Math.random() - 0.5) * 65;
      }
    }

    // Burst rainbow/splash trail puffs
    for (let i = this.trailParticles.length - 1; i >= 0; i--) {
      const p = this.trailParticles[i];
      p.userData.life -= dt * 1.45;
      p.position.y += p.userData.vy * dt;
      const s = Math.max(0.01, p.userData.life);
      p.scale.setScalar(s);
      p.material.opacity = Math.max(0, p.userData.life * 0.9);
      if (p.userData.life <= 0) {
        this.scene.remove(p);
        p.geometry.dispose();
        p.material.dispose();
        this.trailParticles.splice(i, 1);
      }
    }
  }

  render() {
    if (this.contextLost) return;
    this.renderer.render(this.scene, this.camera);
  }
}

