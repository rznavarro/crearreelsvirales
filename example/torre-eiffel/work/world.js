// ---------- world: Paris 1925 ----------
const DECK = 0; // ground level (cards get a contact blob near it)
const world = new THREE.Group(); scene.add(world);
const STATION_X = -300, SALON_X = 300;
const flat = (c) => toon({ color: c });
const cobble = texM(P.stone(21, 28, 9, 60, 64, 48), 160, 160);
const floorM = texM(P.planks(5), 8, 8, '#d8b08a');
const ground = add(new THREE.PlaneGeometry(1600, 1600), cobble, 0, -0.01, 0, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
const W_ = {
  cream: texM(P.plaster(31, 42), 1, 1), cream2: texM(P.plaster(32, 34), 1, 1), cream3: texM(P.plaster(33, 48), 1, 1),
  slate: flat('#55647c'), iron: flat('#7a5c44'), ironD: flat('#5c4434'), dark: flat('#2b2a33'), glass: flat('#4a5d7a'),
  white: flat('#f1ead8'), wine: flat('#8c2f3c'), green: flat('#3f6b4a'), gold: flat('#d9a845'), wood: flat('#7a4f30'), woodD: flat('#553420'),
  black: flat('#26242c'), red: flat('#b8322f'), stone: texM(P.stone(8, 34, 16, 70), 1, 1),
};

// strut between two points
const UP = new THREE.Vector3(0, 1, 0);
const strut = (a, b, t, mat, parent) => {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const m = add(box(t, L, t), mat, 0, 0, 0, parent); m.position.copy(A).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(UP, d.normalize()); return m;
};

// ---- Eiffel tower (lattice of struts) ----
const tower = (x, z) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); world.add(g);
  const P_ = [[0, 14], [5, 11], [10, 8.6], [15, 6.8], [20, 5.5], [26, 4.2], [32, 3.2], [39, 2.4], [46, 1.7], [53, 1.15], [60, 0.75]];
  const C = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
  for (let i = 0; i < P_.length - 1; i++) {
    const [h0, w0] = P_[i], [h1, w1] = P_[i + 1], t = Math.max(0.28, 1.5 - h0 / 38);
    for (let k = 0; k < 4; k++) {
      const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4];
      strut([ax * w0, h0, az * w0], [ax * w1, h1, az * w1], t, W_.iron, g);
      strut([ax * w0, h0, az * w0], [bx * w1, h1, bz * w1], t * 0.36, W_.ironD, g);
      strut([bx * w0, h0, bz * w0], [ax * w1, h1, az * w1], t * 0.36, W_.ironD, g);
      strut([ax * w1, h1, az * w1], [bx * w1, h1, bz * w1], t * 0.5, W_.iron, g);
    }
  }
  for (const [h, w] of [[10, 8.6], [26, 4.2], [53, 1.15]]) { add(box(w * 2 + 2, 0.9, w * 2 + 2), W_.iron, 0, h, 0, g); add(box(w * 2 + 2.6, 0.35, w * 2 + 2.6), W_.gold, 0, h + 0.6, 0, g); }
  for (let k = 0; k < 4; k++) { // decorative arches between the feet
    const arch = add(new THREE.TorusGeometry(8.4, 0.55, 8, 40, Math.PI), W_.iron, 0, 0.4, 0, g); arch.rotation.y = k * Math.PI / 2;
    arch.position.set(Math.sin(k * Math.PI / 2) * 11.5, 0.4, Math.cos(k * Math.PI / 2) * 11.5); arch.scale.y = 0.95;
  }
  add(box(2, 2.4, 2), W_.iron, 0, 61.2, 0, g); add(new THREE.ConeGeometry(1.3, 2, 8), W_.ironD, 0, 63.4, 0, g);
  strut([0, 64, 0], [0, 71, 0], 0.22, W_.ironD, g);
  return g;
};
tower(0, -78);

// ---- Haussmann buildings, lamps, trees ----
const rr = P.rng(57);
const building = (x, z, w, d, h, rot, mat) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; world.add(g);
  add(tbox(w, h, d, 3), mat, 0, h / 2, 0, g);
  add(box(w + 0.3, 0.22, d + 0.3), W_.white, 0, 3.1, 0, g); add(box(w + 0.4, 0.3, d + 0.4), W_.white, 0, h, 0, g);
  const roof = add(new THREE.CylinderGeometry(0.55, 0.72, 2.2, 4), W_.slate, 0, h + 1.25, 0, g); roof.rotation.y = Math.PI / 4; roof.scale.set(w * 0.98, 1, d * 0.98);
  for (let i = 0; i < 3; i++) add(box(0.45, 1.1, 0.45), W_.wine, -w * 0.3 + i * w * 0.3, h + 2.7, -d * 0.15, g);
  const cols = Math.max(2, Math.floor(w / 1.7)), rows = Math.max(1, Math.floor((h - 3.4) / 2.1));
  for (let c = 0; c < cols; c++) {
    const wx = -w / 2 + (c + 0.5) * w / cols;
    for (let r = 0; r < rows; r++) {
      const wy = 4.3 + r * 2.1;
      add(box(0.85, 1.35, 0.08), W_.white, wx, wy, d / 2 + 0.02, g, { cast: false }); add(box(0.65, 1.15, 0.1), W_.glass, wx, wy, d / 2 + 0.04, g, { cast: false });
      add(box(1.05, 0.08, 0.3), W_.dark, wx, wy - 0.7, d / 2 + 0.14, g);
    }
    add(box(1.1, 2.2, 0.1), c % 2 ? W_.green : W_.wine, wx, 1.15, d / 2 + 0.03, g, { cast: false });
    add(box(1.4, 0.45, 0.7), c % 2 ? W_.white : W_.red, wx, 2.55, d / 2 + 0.3, g).rotation.x = 0.35;
  }
};
for (let i = 0; i < 6; i++) {
  const z = -2 - i * 9.5;
  building(-12.5, z, 8.6, 5, 7.5 + rr() * 2.5, Math.PI / 2, [W_.cream, W_.cream2, W_.cream3][i % 3]);
  building(12.5, z, 8.6, 5, 7.5 + rr() * 2.5, -Math.PI / 2, [W_.cream2, W_.cream3, W_.cream][i % 3]);
}
for (let i = 0; i < 2; i++) { building(-12.5, 7.5 + i * 9.5, 8.6, 5, 8.5, Math.PI / 2, W_.cream2); building(12.5, 7.5 + i * 9.5, 8.6, 5, 8, -Math.PI / 2, W_.cream); }
const lamp = (x, z) => {
  add(new THREE.CylinderGeometry(0.07, 0.11, 3.4, 8), W_.dark, x, 1.7, z, world);
  add(new THREE.SphereGeometry(0.24, 12, 8), W_.gold, x, 3.6, z, world); add(new THREE.ConeGeometry(0.3, 0.25, 8), W_.dark, x, 3.9, z, world);
};
for (let i = 0; i < 6; i++) { lamp(-6, -1 - i * 9); lamp(6, -5 - i * 9); }
const tree = (x, z) => { add(new THREE.CylinderGeometry(0.14, 0.2, 2.2, 7), M.trunk, x, 1.1, z, world); add(new THREE.SphereGeometry(1.15, 14, 10), M.bush, x, 3.0, z, world); add(new THREE.SphereGeometry(0.8, 12, 8), M.pine, x + 0.5, 3.7, z + 0.2, world); };
for (let i = 0; i < 5; i++) { tree(-8, -6 - i * 9.5); tree(8, -10 - i * 9.5); }
for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1; building(s * (24 + rr() * 90), -30 - rr() * 100, 7 + rr() * 4, 6, 6 + rr() * 4, rr() * 0.6 - 0.3, i % 3 ? W_.cream : W_.cream3); }

// ---- hotel salon ----
const salon = new THREE.Group(); salon.position.set(SALON_X, 0, 0); world.add(salon);
const floor = add(new THREE.PlaneGeometry(16, 14), floorM, 0, 0.005, 0, salon, { cast: false }); floor.rotation.x = -Math.PI / 2;
const wallC = flat('#c9566a'), wallS = flat('#a9435a');
add(box(16, 8, 0.2), wallC, 0, 4, -4.2, salon, { cast: false });
for (const s of [-1, 1]) add(box(0.2, 8, 14), wallS, s * 6.5, 4, 2.6, salon, { cast: false });
for (let i = -7; i <= 7; i++) add(box(0.09, 6.6, 0.03), flat('#d97384'), i * 0.85, 4.4, -4.08, salon, { cast: false });
add(box(16, 1.1, 0.12), W_.woodD, 0, 0.55, -4.05, salon); add(box(16, 0.12, 0.2), W_.gold, 0, 1.15, -4.02, salon);
for (const x of [-2.6, 2.6]) { // tall windows with a view of the sky
  add(box(1.5, 3.1, 0.06), W_.gold, x, 3.1, -4.06, salon, { cast: false }); add(box(1.3, 2.9, 0.08), flat('#a9cdf0'), x, 3.1, -4.04, salon, { cast: false });
  add(box(0.06, 2.9, 0.1), W_.white, x, 3.1, -4.02, salon, { cast: false }); add(box(1.3, 0.06, 0.1), W_.white, x, 3.2, -4.02, salon, { cast: false });
  for (const s of [-1, 1]) add(box(0.42, 3.4, 0.14), W_.gold, x + s * 0.95, 3.0, -3.95, salon);
}
const chand = new THREE.Group(); chand.position.set(0, 3.55, -1.6); salon.add(chand);
add(new THREE.TorusGeometry(0.65, 0.05, 8, 32), W_.gold, 0, 0, 0, chand).rotation.x = Math.PI / 2;
for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(new THREE.SphereGeometry(0.08, 8, 6), flat('#fff3c4'), Math.cos(a) * 0.65, 0.12, Math.sin(a) * 0.65, chand); }
strut([0, 0, 0], [0, 2.5, 0], 0.04, W_.gold, chand);
add(box(3.6, 0.09, 1.1), W_.woodD, 0, 0.8, -0.6, salon); add(box(3.66, 0.34, 1.14), W_.green, 0, 0.6, -0.6, salon);
for (const x of [-1.6, 1.6]) for (const z of [-1.0, -0.2]) add(box(0.12, 0.62, 0.12), W_.woodD, x, 0.31, z, salon);
for (const x of [-1.1, 0, 1.1]) { add(box(0.34, 0.015, 0.24), W_.white, x, 0.855, -0.35, salon); add(new THREE.CylinderGeometry(0.05, 0.04, 0.12, 10), W_.gold, x + 0.32, 0.91, -0.45, salon); }

// easel with the tower plan (gets crossed out on "desmontarla")
const planTex = (crossed) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 720; const g = c.getContext('2d');
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 512, 720); g.strokeStyle = '#2f4a6e'; g.lineWidth = 9; g.strokeRect(18, 18, 476, 684);
  const L = (a, b, w = 8) => { g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); };
  for (const s of [-1, 1]) { g.lineWidth = 13; g.beginPath(); g.moveTo(256 + s * 170, 620); g.quadraticCurveTo(256 + s * 45, 420, 256 + s * 14, 110); g.stroke(); }
  L([150, 475], [362, 475], 14); L([200, 335], [312, 335], 12); g.beginPath(); g.arc(256, 640, 105, Math.PI, 0); g.stroke();
  for (let i = 0; i < 5; i++) { const y = 140 + i * 70, w = 16 + i * 14; L([256 - w, y], [256 + w + 12, y + 70], 4); L([256 + w, y], [256 - w - 12, y + 70], 4); }
  L([256, 110], [256, 60], 6);
  if (crossed) { g.strokeStyle = '#c0302c'; L([70, 110], [442, 640], 30); L([442, 110], [70, 640], 30); }
  return P.tex(c);
};
const planA = new THREE.MeshBasicMaterial({ map: planTex(false) }), planB = new THREE.MeshBasicMaterial({ map: planTex(true) });
const plan = add(new THREE.PlaneGeometry(1.05, 1.48), planA, 1.0, 1.85, -2.2, salon);
add(box(1.16, 1.6, 0.05), W_.wood, 1.0, 1.85, -2.24, salon);
for (const s of [-1, 1]) strut([1.0 + s * 0.55, 0, -2.2], [1.0 + s * 0.3, 2.7, -2.3], 0.07, W_.woodD, salon);

// ---- railway station ----
const station = new THREE.Group(); station.position.set(STATION_X, 0, 0); world.add(station);
const platform = add(new THREE.PlaneGeometry(80, 9), M.plank, 0, 0.004, 0.8, station, { cast: false }); platform.rotation.x = -Math.PI / 2;
for (const z of [-4.6, -6.0]) add(box(80, 0.1, 0.14), W_.dark, 0, 0.1, z, station);
for (let i = -30; i <= 30; i++) add(box(0.35, 0.08, 2.2), W_.woodD, i * 1.2, 0.04, -5.3, station);
for (let i = -5; i <= 5; i++) { add(box(0.22, 4.2, 0.22), W_.green, i * 4.2 + 1.2, 2.1, -3.2, station); add(box(0.6, 0.18, 0.6), W_.gold, i * 4.2 + 1.2, 4.2, -3.2, station); }
add(box(48, 0.35, 0.5), W_.green, 0, 4.45, -3.2, station);
add(tbox(80, 7, 1, 3), W_.cream2, 0, 3.5, -9.5, station);
for (let i = -12; i <= 12; i++) { add(box(1.5, 2.4, 0.1), W_.glass, i * 3, 3.2, -8.96, station, { cast: false }); add(new THREE.CircleGeometry(0.75, 20), W_.glass, i * 3, 4.4, -8.94, station, { cast: false }); }
const signTex = (txt) => { const c = document.createElement('canvas'); c.width = 768; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#1f3c66'; g.fillRect(0, 0, 768, 192); g.strokeStyle = '#f1ead8'; g.lineWidth = 10; g.strokeRect(14, 14, 740, 164); g.fillStyle = '#f1ead8'; g.font = '900 104px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 384, 102); return P.tex(c); };
add(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: signTex('VIENNE →') }), 0.5, 3.65, -2.9, station);
const train = new THREE.Group(); train.position.set(0, 0, -5.3); station.add(train);
const boiler = add(new THREE.CylinderGeometry(0.85, 0.85, 3.2, 24), W_.black, 2.2, 1.55, 0, train); boiler.rotation.z = Math.PI / 2;
add(new THREE.CylinderGeometry(0.9, 0.9, 0.2, 24), W_.red, 3.85, 1.55, 0, train).rotation.z = Math.PI / 2;
for (const x of [1.0, 2.2, 3.4]) add(new THREE.CylinderGeometry(0.89, 0.89, 0.09, 24), W_.gold, x, 1.55, 0, train).rotation.z = Math.PI / 2;
add(new THREE.CylinderGeometry(0.32, 0.22, 0.9, 16), W_.black, 3.3, 2.75, 0, train);
add(box(1.6, 2.4, 1.8), W_.green, -0.15, 1.85, 0, train); add(box(1.9, 0.2, 2.0), W_.black, -0.15, 3.12, 0, train); add(box(0.8, 0.8, 0.06), W_.glass, -0.15, 2.35, 0.93, train);
add(box(5.2, 0.3, 1.7), W_.red, 1.7, 0.75, 0, train);
for (let k = 0; k < 3; k++) { // carriages behind
  const x = -3.6 - k * 4.6; add(box(4.2, 2.1, 1.8), k % 2 ? W_.green : W_.wine, x, 1.75, 0, train); add(box(4.4, 0.2, 2.0), W_.black, x, 2.9, 0, train);
  for (let i = -2; i <= 2; i++) add(box(0.5, 0.7, 0.06), flat('#ffe9a8'), x + i * 0.75, 2.05, 0.93, train);
}
const wheels = [];
for (const x of [3.3, 2.1, 0.9, -0.3, -2.4, -4.8, -7.0, -9.4, -11.6, -14.0]) for (const z of [-0.8, 0.8]) {
  const wh = new THREE.Group(); wh.position.set(x, 0.55, z); train.add(wh); wheels.push(wh);
  add(new THREE.TorusGeometry(0.42, 0.1, 8, 24), W_.black, 0, 0, 0, wh); add(box(0.8, 0.09, 0.08), W_.gold, 0, 0, 0, wh); add(box(0.09, 0.8, 0.08), W_.gold, 0, 0, 0, wh);
}

// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 14; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 650 + r() * 250; m.position.set(Math.cos(a) * d, 120 + r() * 160, Math.sin(a) * d); m.scale.setScalar(160 + r() * 140);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }
const helmetState = () => {};
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color() }, shal: { value: new THREE.Color() }, glint: { value: new THREE.Color() } }; // no river here
function worldState(S, f) {
  plan.material = S.crossed ? planB : planA;
  train.position.x = S.train;
  for (const w of wheels) w.rotation.z = -S.train / 0.42;
}
