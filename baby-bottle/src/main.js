// Baby bottle (wide-neck, amber PPSU body, frosted hood, white collar) modelled in code.
// Time-driven: window.renderAt(t) renders frame at t seconds and returns base64 JPEG.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

const DURATION = 10;
const W = 1080, H = 1920;

// ---------- renderer ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.4;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const BG = new THREE.Color('#d8d2c8');
scene.background = BG;

const pmrem = new THREE.PMREMGenerator(renderer);
// studio env: soft room + tall softboxes left/right + top panel -> long vertical highlights
function studioEnv() {
  const env = new RoomEnvironment();
  env.children.filter(o => o.isMesh && o.material && o.material.color && o.material.color.r > 0.9).forEach(o => (o.visible = false));
  const panel = (w, h, x, y, z, ry, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(k, k, k * 0.96), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.rotation.y = ry; env.add(m); return m;
  };
  panel(2.2, 9, -9, 0.5, 2, Math.PI / 2, 9);
  panel(1.4, 9, 9, 0.5, -1, -Math.PI / 2, 6);
  panel(4, 4, 0, 7, 0, 0, 5).rotation.set(Math.PI / 2, 0, 0);
  panel(6, 3, 0, 1, 9, 0, 1.6);
  return env;
}
scene.environment = pmrem.fromScene(studioEnv(), 0.02).texture;
scene.environmentIntensity = 0.85;

const camera = new THREE.PerspectiveCamera(30, W / H, 1, 400);

// ---------- lights ----------
const key = new THREE.DirectionalLight('#fff6ea', 2.2);
key.position.set(-14, 26, 16);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 22;
key.shadow.blurSamples = 20;
key.shadow.bias = -0.0005;
key.shadow.intensity = 0.55;
Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 5, far: 70 });
scene.add(key);
const rim = new THREE.DirectionalLight('#ffffff', 1.4);
rim.position.set(16, 12, -18);
scene.add(rim);
scene.add(new THREE.HemisphereLight('#ffffff', '#cbbfae', 0.35));

// ---------- studio cyc: floor curving into backdrop (opaque so transmission sees it) ----------
{
  const shape = [];
  const R = 30;
  for (let i = 0; i <= 40; i++) { // profile in (z, y): flat floor then quarter-circle up
    const a = (i / 40) * Math.PI / 2;
    shape.push([-40 - R * Math.sin(a), R - R * Math.cos(a)]);
  }
  const pts = [[60, 0], ...shape, [-70, 140]];
  const geo = new THREE.BufferGeometry();
  const pos = [], idx = [];
  const xs = [-140, 140];
  pts.forEach(([z, y]) => xs.forEach(x => pos.push(x, y, z)));
  for (let i = 0; i < pts.length - 1; i++) {
    const a = i * 2, b = a + 1, c = a + 2, d = a + 3;
    idx.push(a, b, c, b, d, c);
  }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const cyc = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#ddd6cb', roughness: 0.95, side: THREE.DoubleSide }));
  cyc.receiveShadow = true;
  scene.add(cyc);
}

// contact shadow (soft AO under the base)
function radialTex(inner, outer) {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, `rgba(40,28,15,${inner})`);
  gr.addColorStop(0.55, `rgba(40,28,15,${outer})`);
  gr.addColorStop(1, 'rgba(40,28,15,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const contact = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 7.5),
  new THREE.MeshBasicMaterial({ map: radialTex(0.7, 0.28), transparent: true, depthWrite: false }));
contact.rotation.x = -Math.PI / 2; contact.position.y = 0.01; contact.renderOrder = 1;
scene.add(contact);

// ---------- bottle geometry ----------
const T = 0.13;                 // wall thickness
const CR = 0.78;                // bottom corner radius
const RB = 2.62;                // body radius
const TOP = 7.45;               // top of bottle lip
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function Ro(y) { // outer body radius at height y (y >= CR)
  const bulge = 0.035 * Math.sin(Math.PI * smooth(CR, 5.2, y));
  return RB + bulge - 0.12 * smooth(4.9, 6.4, y);
}
const Ri = y => {
  if (y < CR) { const dy = CR - y, rr = CR - T; return (RB - CR) + Math.sqrt(Math.max(0, rr * rr - dy * dy)); }
  return Ro(y) - T;
};

function bodyProfile() {
  const p = [new THREE.Vector2(0, 0), new THREE.Vector2(RB - CR, 0)];
  for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI / 2; p.push(new THREE.Vector2(RB - CR + CR * Math.sin(a), CR - CR * Math.cos(a))); }
  for (let y = CR + 0.2; y < TOP - 0.05; y += 0.2) p.push(new THREE.Vector2(Ro(y), y));
  p.push(new THREE.Vector2(Ro(TOP) - 0.02, TOP - 0.02), new THREE.Vector2(Ro(TOP) - 0.07, TOP));
  p.push(new THREE.Vector2(Ri(TOP) + 0.04, TOP), new THREE.Vector2(Ri(TOP), TOP - 0.03));
  for (let y = TOP - 0.2; y > CR; y -= 0.2) p.push(new THREE.Vector2(Ri(y), y));
  const rr = CR - T;
  for (let i = 0; i <= 16; i++) { const a = (1 - i / 16) * Math.PI / 2; p.push(new THREE.Vector2(RB - CR + rr * Math.sin(a), CR - rr * Math.cos(a))); }
  p.push(new THREE.Vector2(0, T));
  return p;
}

const SEG = 160;
const bottle = new THREE.Group();
scene.add(bottle);

const ppsu = new THREE.MeshPhysicalMaterial({
  color: '#fffaf0', metalness: 0, roughness: 0.03, transmission: 1, ior: 1.6, thickness: 0.3,
  attenuationColor: '#f0c98a', attenuationDistance: 7, specularIntensity: 1, clearcoat: 0.4, clearcoatRoughness: 0.05,
});
const body = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile(), SEG), ppsu);
body.castShadow = true;
bottle.add(body);

// white screw collar with horizontal grooves
{
  const p = [];
  const y0 = 6.5, y1 = 7.5, ri = Ro(7) + 0.02, ro = 3.08;
  p.push(new THREE.Vector2(ri, y0), new THREE.Vector2(ro - 0.06, y0), new THREE.Vector2(ro, y0 + 0.06));
  for (let y = y0 + 0.08; y <= y1 - 0.08; y += 0.02) {
    const g1 = Math.exp(-((y - 6.98) ** 2) / 0.0012), g2 = Math.exp(-((y - 7.32) ** 2) / 0.0008);
    p.push(new THREE.Vector2(ro - 0.035 * g1 - 0.02 * g2, y));
  }
  p.push(new THREE.Vector2(ro - 0.05, y1), new THREE.Vector2(2.3, y1), new THREE.Vector2(2.3, y1 - 0.12), new THREE.Vector2(ri, y1 - 0.12));
  p.push(p[0].clone());
  const collar = new THREE.Mesh(new THREE.LatheGeometry(p, SEG), new THREE.MeshPhysicalMaterial({
    color: '#f6f5f1', roughness: 0.32, sheen: 0.3, sheenColor: '#ffffff', clearcoat: 0.2, clearcoatRoughness: 0.4,
  }));
  collar.castShadow = true;
  bottle.add(collar);
}

// silicone teat (seen as a soft silhouette through the frosted hood)
{
  const p = [new THREE.Vector2(0, 7.5)];
  p.push(new THREE.Vector2(2.55, 7.5), new THREE.Vector2(2.55, 7.62), new THREE.Vector2(2.35, 7.7));
  for (let i = 1; i <= 20; i++) { // dome shoulder
    const a = (i / 20) * Math.PI / 2;
    p.push(new THREE.Vector2(0.75 + 1.6 * Math.cos(a), 7.7 + 1.9 * Math.sin(a)));
  }
  p.push(new THREE.Vector2(0.62, 9.8), new THREE.Vector2(0.58, 10.4), new THREE.Vector2(0.6, 11.2));
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI / 2; p.push(new THREE.Vector2(0.6 * Math.cos(a), 11.2 + 0.5 * Math.sin(a))); }
  const teat = new THREE.Mesh(new THREE.LatheGeometry(p, 96), new THREE.MeshPhysicalMaterial({
    color: '#bdb6aa', roughness: 0.45, sheen: 0.5, sheenColor: '#fff',
  }));
  bottle.add(teat);
}

// frosted hood
{
  const out = [];
  const yb = 7.48, rw = 3.12, ytop = 13.4, yd = 10.7, rd = 3.02;
  out.push(new THREE.Vector2(rw, yb), new THREE.Vector2(rw, 7.98), new THREE.Vector2(rw - 0.05, 8.04), new THREE.Vector2(rd + 0.04, 8.12));
  for (let y = 8.3; y < yd; y += 0.2) out.push(new THREE.Vector2(rd + 0.04 * (1 - (y - 8.3) / (yd - 8.3)), y));
  for (let i = 0; i <= 32; i++) {
    const a = (i / 32) * Math.PI / 2;
    out.push(new THREE.Vector2(rd * Math.cos(a), yd + (ytop - yd) * Math.sin(a)));
  }
  const th = 0.1;
  const inn = out.slice().reverse().map(v => {
    const r = v.x, y = v.y;
    if (y > yd) { const a = Math.asin(Math.min(1, (y - yd) / (ytop - yd))); return new THREE.Vector2(Math.max(0, (rd - th) * Math.cos(a)), yd + (ytop - yd - th) * Math.sin(a)); }
    return new THREE.Vector2(r - th, y);
  });
  const prof = [...out, ...inn.slice(1)];
  prof.push(new THREE.Vector2(rw, yb));
  const hood = new THREE.Mesh(new THREE.LatheGeometry(prof.map((v, i) => (i === 0 ? v : v)), SEG), new THREE.MeshPhysicalMaterial({
    color: '#fdfcfa', roughness: 0.5, transmission: 0.92, ior: 1.45, thickness: 0.6,
    attenuationColor: '#f2efe8', attenuationDistance: 3, specularIntensity: 0.9, clearcoat: 0.25, clearcoatRoughness: 0.35,
  }));
  hood.castShadow = true;
  bottle.add(hood);
}

// ---------- printed decals: graduation scale + logo ----------
function decalTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
const INK = '#d9311f';
function addDecal(tex, th0, th1, y0, y1, side = THREE.FrontSide) {
  const r = (Ro(2.5) + 0.006);
  const geo = new THREE.CylinderGeometry(r, r, y1 - y0, 64, 1, true, th0, th1 - th0);
  const m = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
    map: tex, transparent: true, roughness: 0.35, depthWrite: false, side, clearcoat: 0.4,
  }));
  m.position.y = (y0 + y1) / 2;
  m.renderOrder = 2;
  bottle.add(m);
  return m;
}
const ML_PER_UNIT = Math.PI * Ri(3) ** 2; // ml per cm height
const yOfMl = ml => T + ml / ML_PER_UNIT;
{
  // graduation (left side)
  const y0 = 1.0, y1 = 6.4, th0 = -1.55, th1 = -0.95;
  const w = 512, h = Math.round(512 * (y1 - y0) / ((th1 - th0) * Ro(2.5)));
  const tex = decalTexture(w, h, (g) => {
    const py = y => h - ((y - y0) / (y1 - y0)) * h;
    const lineX = w * 0.62;
    g.strokeStyle = INK; g.fillStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(lineX, py(yOfMl(20))); g.lineTo(lineX, py(yOfMl(120))); g.stroke();
    for (let ml = 20; ml <= 120; ml += 10) {
      const long = ml % 30 === 0;
      g.lineWidth = long ? 6 : 4;
      g.beginPath(); g.moveTo(lineX, py(yOfMl(ml))); g.lineTo(lineX + (long ? 70 : 42), py(yOfMl(ml))); g.stroke();
      if (long) {
        g.save(); g.translate(lineX + 115, py(yOfMl(ml))); g.rotate(-Math.PI / 2);
        g.font = '600 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(ml), 0, 0); g.restore();
      }
    }
    for (let oz = 1; oz <= 4; oz++) {
      const y = py(yOfMl(oz * 29.57));
      g.lineWidth = 5; g.beginPath(); g.moveTo(lineX, y); g.lineTo(lineX - 50, y); g.stroke();
      g.save(); g.translate(lineX - 95, y); g.rotate(-Math.PI / 2);
      g.font = '600 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(oz), 0, 0); g.restore();
    }
    g.save(); g.translate(lineX + 115, py(yOfMl(140))); g.rotate(-Math.PI / 2);
    g.font = '600 34px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ml', 0, 0); g.restore();
  });
  addDecal(tex, th0, th1, y0, y1);
}
{
  // logo (right side)
  const y0 = 3.55, y1 = 4.55, th0 = 0.55, th1 = 1.45;
  const w = 1024, h = Math.round(1024 * (y1 - y0) / ((th1 - th0) * Ro(4)));
  const tex = decalTexture(w, h, (g) => {
    g.fillStyle = INK; g.font = `900 ${Math.round(h * 0.82)}px "Inter Display", Inter`; g.textBaseline = 'middle';
    g.fillText('Pigeon', w * 0.04, h * 0.55);
  });
  addDecal(tex, th0, th1, y0, y1);
}

// ---------- milk ----------
const milkMat = new THREE.MeshPhysicalMaterial({
  color: '#ffe7a8', roughness: 0.38, sheen: 0.7, sheenColor: '#fff4d6', sheenRoughness: 0.5, emissive: '#6b4f1c', emissiveIntensity: 0.22,
});
const milkTopMat = new THREE.MeshPhysicalMaterial({
  color: '#f7e0a0', roughness: 0.15, clearcoat: 0.6, clearcoatRoughness: 0.15, emissive: '#6b4f1c', emissiveIntensity: 0.3,
});
const H0 = 3.05; // resting milk height (local)
const NA = 128, NS = 40, NR = 24;
const milkSide = new THREE.Mesh(new THREE.BufferGeometry(), milkMat);
const milkTop = new THREE.Mesh(new THREE.BufferGeometry(), milkTopMat);
bottle.add(milkSide, milkTop);
{
  // side: NA x (NS+1) grid; top: center + NR rings x NA
  const sidePos = new Float32Array((NA + 1) * (NS + 1) * 3);
  const sIdx = [];
  for (let i = 0; i < NA; i++) for (let j = 0; j < NS; j++) {
    const a = i * (NS + 1) + j, b = (i + 1) * (NS + 1) + j;
    sIdx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  milkSide.geometry.setAttribute('position', new THREE.BufferAttribute(sidePos, 3));
  milkSide.geometry.setIndex(sIdx);
  const topPos = new Float32Array((1 + NR * (NA + 1)) * 3);
  const tIdx = [];
  for (let i = 0; i < NA; i++) tIdx.push(0, 1 + i + 1, 1 + i);
  for (let k = 0; k < NR - 1; k++) for (let i = 0; i < NA; i++) {
    const a = 1 + k * (NA + 1) + i, b = 1 + (k + 1) * (NA + 1) + i;
    tIdx.push(a, a + 1, b, a + 1, b + 1, b);
  }
  milkTop.geometry.setAttribute('position', new THREE.BufferAttribute(topPos, 3));
  milkTop.geometry.setIndex(tIdx);
}
const wallR = y => Ri(Math.max(T + 0.001, y)) - 0.012;

// surface height (bottle-local) given tilt gradient (gx, gz) and ripple energy
let surf = { gx: 0, gz: 0, e: 0, t: 0 };
function S(x, z) {
  const r = Math.hypot(x, z);
  const rw = wallR(H0);
  const men = 0.07 * Math.exp(-(rw - r) / 0.09);
  const rip = surf.e * 0.05 * Math.cos(5.2 * r - 9 * surf.t) * Math.exp(-0.25 * r)
    + 0.012 * Math.sin(2.1 * x + 1.3 * surf.t) * Math.cos(1.7 * z - 0.9 * surf.t);
  return H0 + surf.gx * x + surf.gz * z + men + rip;
}
function updateMilk() {
  const sp = milkSide.geometry.attributes.position.array;
  const tp = milkTop.geometry.attributes.position.array;
  const rimR = [];
  for (let i = 0; i <= NA; i++) {
    const th = (i / NA) * Math.PI * 2, s = Math.sin(th), c = Math.cos(th);
    // find wall height where surface meets wall (iterate since radius depends on y)
    let y = H0, r = wallR(y);
    for (let k = 0; k < 4; k++) { y = S(r * s, r * c); r = wallR(y); }
    rimR.push([r, y]);
    for (let j = 0; j <= NS; j++) {
      const f = j / NS;
      const yy = T + 0.004 + (y - T - 0.004) * (f * f * (1.6 - 0.6 * f)); // denser near bottom corner
      const rr = j === 0 ? 0.0 : wallR(yy);
      const o = (i * (NS + 1) + j) * 3;
      sp[o] = rr * s; sp[o + 1] = j === 0 ? T + 0.004 : yy; sp[o + 2] = rr * c;
    }
  }
  tp[0] = 0; tp[1] = S(0, 0); tp[2] = 0;
  for (let k = 0; k < NR; k++) {
    const f = (k + 1) / NR;
    for (let i = 0; i <= NA; i++) {
      const th = (i / NA) * Math.PI * 2;
      const r = rimR[i][0] * (k === NR - 1 ? 1 : f);
      const x = r * Math.sin(th), z = r * Math.cos(th);
      const o = (1 + k * (NA + 1) + i) * 3;
      tp[o] = x; tp[o + 1] = k === NR - 1 ? rimR[i][1] : S(x, z); tp[o + 2] = z;
    }
  }
  milkSide.geometry.attributes.position.needsUpdate = true;
  milkTop.geometry.attributes.position.needsUpdate = true;
  milkSide.geometry.computeVertexNormals();
  milkTop.geometry.computeVertexNormals();
  milkSide.geometry.computeBoundingSphere();
  milkTop.geometry.computeBoundingSphere();
}

// foam bubbles: ring along the wall + a few scattered
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const bubbles = [];
for (let i = 0; i < 230; i++) {
  const ring = i < 200;
  const th = rnd() * Math.PI * 2;
  const rf = ring ? 0.86 + 0.13 * Math.sqrt(rnd()) : 0.2 + 0.6 * rnd();
  const size = ring ? 0.025 + 0.075 * rnd() ** 2.2 : 0.02 + 0.04 * rnd();
  bubbles.push({ th, rf, size, ph: rnd() * 6.28 });
}
const bubbleMesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 16, 10), new THREE.MeshPhysicalMaterial({
  color: '#fff7e2', roughness: 0.08, clearcoat: 1, transmission: 0, emissive: '#3b2a0e', emissiveIntensity: 0.15,
}), bubbles.length);
bottle.add(bubbleMesh);
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
function updateBubbles(t) {
  const rw = wallR(H0);
  bubbles.forEach((b, i) => {
    const th = b.th + 0.02 * Math.sin(t * 0.7 + b.ph);
    const r = rw * b.rf - b.size;
    const x = r * Math.sin(th), z = r * Math.cos(th);
    tmpP.set(x, S(x, z) + b.size * 0.15, z);
    tmpS.set(b.size, b.size * 0.8, b.size);
    tmpM.compose(tmpP, tmpQ, tmpS);
    bubbleMesh.setMatrixAt(i, tmpM);
  });
  bubbleMesh.instanceMatrix.needsUpdate = true;
}

// milk drip streak on the inner wall
{
  const th = -0.9;
  const pts = [];
  for (let k = 0; k <= 30; k++) {
    const y = 5.85 - k * (5.85 - H0 + 0.05) / 30;
    const r = wallR(y) - 0.035;
    const w = 0.008 * Math.sin(k * 0.45);
    pts.push(new THREE.Vector3(r * Math.sin(th + w / r), y, r * Math.cos(th + w / r)));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.TubeGeometry(curve, 80, 0.032, 10, false);
  const drip = new THREE.Mesh(tube, milkTopMat);
  bottle.add(drip);
  const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), milkTopMat);
  blob.position.copy(pts[0]).add(new THREE.Vector3(0, -0.05, 0));
  blob.scale.set(0.075, 0.13, 0.06);
  blob.lookAt(0, blob.position.y, 0);
  bottle.add(blob);
}

// ---------- motion ----------
// Bottle is set down (0-0.9s), rocks on its base rim, milk sloshes with lag.
const ease = x => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const LAND = 0.9;
const rockAngle = t => (t < LAND ? 0 : 0.075 * Math.exp(-2.6 * (t - LAND)) * Math.sin(10.5 * (t - LAND)));
// slosh: damped spring of surface tilt toward the "level" target (-rock), precomputed
const DT = 1 / 600, slosh = [];
{
  let a = 0, v = 0;
  for (let i = 0; i <= DURATION / DT + 2; i++) {
    const t = i * DT;
    const target = -rockAngle(t);
    const acc = -(5.8 ** 2) * (a - target) - 1.1 * v;
    v += acc * DT; a += v * DT;
    slosh.push(a);
  }
}
const sloshAt = t => slosh[Math.min(slosh.length - 1, Math.round(t / DT))];

const PIVOT = RB - 0.35;
function poseBottle(t) {
  const drop = t < LAND ? 1.6 * (1 - ease(Math.min(1, t / LAND))) ** 2 : 0;
  const a = rockAngle(t);
  const spin = -2 * Math.PI * ease(Math.min(1, Math.max(0, (t - 2.2) / 7.4))); // one full turn, ends at front
  // rock about z-axis-ish around rim point on the side of tilt (in world, direction x)
  const px = a >= 0 ? -PIVOT : PIVOT;
  const m = new THREE.Matrix4()
    .makeTranslation(px, 0, 0)
    .multiply(new THREE.Matrix4().makeRotationZ(a))
    .multiply(new THREE.Matrix4().makeTranslation(-px, drop, 0))
    .multiply(new THREE.Matrix4().makeRotationY(spin));
  bottle.matrixAutoUpdate = false;
  bottle.matrix.copy(m);
  bottle.matrixWorldNeedsUpdate = true;

  // surface tilt in world: slosh angle about z → gradient along world x; convert into bottle-local
  const s = sloshAt(t);
  const tiltWorld = Math.tan(s + a); // relative to bottle axis: surface angle minus bottle angle
  // local gradient vector = world x-direction rotated by -spin
  surf.gx = -tiltWorld * Math.cos(-spin);
  surf.gz = tiltWorld * Math.sin(-spin);
  surf.e = t < LAND ? 0 : 1.2 * Math.exp(-1.4 * (t - LAND)) + 0.15;
  surf.t = t;
  contact.scale.setScalar(1 + 0.6 * drop);
  contact.material.opacity = 1 - 0.45 * drop;
}

function poseCamera(t) {
  const k = ease(t / DURATION);
  const az = THREE.MathUtils.lerp(-0.42, 0.06, k);
  const dist = THREE.MathUtils.lerp(44, 36, k);
  const h = THREE.MathUtils.lerp(17, 14.5, k);
  camera.position.set(Math.sin(az) * dist, h, Math.cos(az) * dist);
  camera.lookAt(0, THREE.MathUtils.lerp(6.6, 6.5, k), 0);
}

// ---------- post: tone map + subtle vignette & grain ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const composer = new EffectComposer(renderer, rt);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new OutputPass());
const finish = new ShaderPass({
  uniforms: { tDiffuse: { value: null }, uTime: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float uTime; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233))) * 43758.5453); }
    void main(){
      vec4 c = texture2D(tDiffuse, vUv);
      vec2 d = (vUv - 0.5) * vec2(1.0, 1.4);
      c.rgb *= mix(0.84, 1.0, smoothstep(0.85, 0.25, length(d)));
      c.rgb += (hash(vUv * 1000.0 + uTime) - 0.5) * 0.022;
      gl_FragColor = c;
    }`,
});
composer.addPass(finish);

function renderAt(t) {
  poseBottle(t);
  poseCamera(t);
  updateMilk();
  updateBubbles(t);
  finish.uniforms.uTime.value = t * 13.1;
  composer.render();
  return renderer.domElement.toDataURL('image/jpeg', 0.95).split(',')[1];
}

window.DURATION = DURATION;
window.renderAt = renderAt;
document.fonts.ready.then(() => {
  renderAt(0);
  window.READY = true;
  if (!location.search.includes('render')) { // live preview loop
    const start = performance.now();
    const loop = () => { renderAt(((performance.now() - start) / 1000) % DURATION); requestAnimationFrame(loop); };
    loop();
  }
});
