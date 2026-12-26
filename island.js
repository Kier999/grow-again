// Three.js scene. The ground is the XZ plane, Y points up.
const $ = (id) => document.getElementById(id),
  T = THREE;
const renderer = new T.WebGLRenderer({
  canvas: $("view"),
  antialias: true,
  alpha: true,
});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(48, 1, 0.08, 170);
scene.fog = new T.FogExp2(0xffdfd1, 0.015);
scene.add(new T.HemisphereLight(0xfff4e0, 0xb8abf5, 1.65));
const light = new T.DirectionalLight(0xffebc8, 2.15);
light.position.set(-12, 19, 7);
scene.add(light);
renderer.shadowMap.enabled = true;
light.castShadow = true;
light.shadow.mapSize.set(1024, 1024);
Object.assign(light.shadow.camera, {
  left: -12,
  right: 12,
  top: 12,
  bottom: -12,
});
light.shadow.normalBias = 0.04;
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
onresize = resize;
resize();
const world = new T.Group(),
  tree = new T.Group(),
  village = new T.Group();
scene.add(world, tree, village);
let seed = 78;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const rock = new T.DodecahedronGeometry(1),
  gem = new T.OctahedronGeometry(1),
  box = new T.BoxGeometry();
const materials = {},
  forms = {};
function pillar(top = 1, segments = 8) {
  let key = top + "-" + segments;
  return (forms[key] ??= new T.CylinderGeometry(top, 1, 1, segments));
}
function shape(group, geometry, color, x, y, z, w, h = w, d = w) {
  let mat = (materials[color] ??= new T.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: 0.9,
  }));
  let m = new T.Mesh(geometry, mat);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  group.add(m);
  m.castShadow = group !== world;
  return m;
}
function branch(group, a, b, r, color) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b);
  const mid = start.clone().lerp(end, 0.5);
  const m = shape(
    group,
    pillar(0.66, 7),
    color,
    ...mid.toArray(),
    r,
    start.distanceTo(end),
    r,
  );
  m.quaternion.setFromUnitVectors(
    new T.Vector3(0, 1, 0),
    end.sub(start).normalize(),
  );
}
const gold = 0xffbd54,
  wood = 0x773e37,
  teal = 0x167b78,
  stone = 0xf8d4a2;
const ground = shape(world, pillar(1, 48), 0xd89362, 0, -0.21, 0, 10, 0.4, 10);
shape(world, pillar(2, 16), 0x855168, 0, -2.6, 0, 4.9, 4.6, 4.9);
for (let i = 0; i < 48; i++) {
  const a = (i * Math.PI) / 24,
    x = Math.sin(a),
    z = Math.cos(a);
  shape(
    world,
    rock,
    [0x634763, 0x985c62, 0xab7060][i % 3],
    8.45 * x,
    -2.1,
    8.45 * z,
    1.65,
    1.4 + random() * 0.85,
    1.65,
  );
  if (i % 3 === 0 && Math.abs(z)>.1)
    shape(
      world,
      rock,
      0x965f56,
      9.3 * x,
      0.13,
      9.3 * z,
      0.42,
      0.17 + random() * 0.58,
      0.5,
    );
}
// Distant floating hills and banks of cloud
for (let i = 0; i < 38; i++) {
  let a = i * 2.4,
    r = 29 + random() * 46,
    x = r * Math.sin(a),
    z = r * Math.cos(a),
    y = random() * 12 - 11,
    s = random() * 3 + 1;
  shape(world, pillar(3, 7), 0x71648c, x, y - s, z, s * 0.52, s * 2, s * 0.52);
  shape(world, rock, 0x489883, x, y, z, s * 1.64, s * 0.45, s * 1.64);
  for (let j = 0; j < 3; j++)
    shape(
      world,
      pillar(0, 6),
      0x24696b,
      x + random() * s,
      y + s * 0.6,
      z + random(),
      s * 0.35,
      s * (1 + random()),
      s * 0.35,
    );
  for (let j = 0; j < 4; j++)
    shape(world, rock, 0xfff4e9, x + j * 3, y - 5, z, 5, 1 + random() * 2, 3);
}
const plots = [
    [-5, 3],
    [5, 3],
    [-5, -4],
    [5, -4],
  ],
  crystals = [
    [-8, -1],
    [1, -8],
    [7, 5],
  ];
const jewels = crystals.map(([x, z]) => {
  let group = new T.Group();
  world.add(group);
  group.position.set(x, 1, z);
  shape(group, gem, 0xb462ff, 0, 0, 0, 0.42, 0.87, 0.42);
  shape(group, gem, 0xffd5ff, 0.28, 0.27, 0.2, 0.13, 0.32, 0.13);
  return group;
});
for (let i = 0; i < 4; i++) {
  let [x, z] = plots[i];
  shape(world, pillar(0.94, 12), 0xb27f60, x, 0.09, z, 1.55, 0.2, 1.55);
  shape(world, pillar(1, 12), stone, x, 0.21, z, 1.33, 0.1, 1.33);
  for (let j = 1; j < 5; j++)
    shape(
      world,
      pillar(1, 7),
      0xf2c98d,
      (x * j) / 5,
      0.016,
      (z * j) / 5,
      0.48,
      0.06,
      0.37,
    ).rotation.y = j;
}
const leaves = [],
  plants = [];
for (let i = 0; i < 150; i++) {
  let a = random() * 6.28,
    r = 2 + random() * 7.4,
    x = r * Math.sin(a),
    z = r * Math.cos(a);
  if (plots.some(([u, v]) => Math.hypot(x - u, z - v) < 1.8)) continue;
  if (i % 4 === 0) shape(world, rock, 0xc78560, x, 0.04, z, 0.24, 0.12, 0.2);
  let p = new T.Group();
  p.position.set(x, 0, z);
  world.add(p);
  plants.push(p);
  shape(p, rock, 0x419763, 0, 0.09, 0, 0.29, 0.22, 0.25);
  shape(p, gem, i % 2 ? 0xffcd60 : 0xff87ab, 0.1, 0.31, 0, 0.1, 0.16, 0.1);
  if (i % 5 === 0 && r > 8.3) {
    shape(p, pillar(0.6), wood, 0, 0.7, 0, 0.15, 1.4, 0.15);
    shape(p, pillar(0), teal, 0, 1.8, 0, 0.75, 2, 0.75);
  }
}
// Sculpt the tree with tapered segments, spreading roots and blossoms.
branch(tree, [0, 0, 0], [-0.38, 1.8, 0.1], 0.85, wood);
branch(tree, [-0.38, 1.8, 0.1], [0.28, 3.5, 0], 0.55, wood);
branch(tree, [0.28, 3.5, 0], [-0.18, 5.25, 0], 0.38, wood);
for (let i = 0; i < 10; i++) {
  let a = i * 2.4,
    x = Math.cos(a),
    z = Math.sin(a),
    h = 3.6 + random() * 1.6,
    r = 1.3 + random() * 1.6;
  branch(tree, [0, 0.52, 0], [x * 1.85, 0, z * 1.85], 0.34, wood);
  branch(
    tree,
    [0, 2.25 + i * 0.16, 0],
    [x * r * 0.72, h - 0.95, z * r * 0.72],
    0.24,
    wood,
  );
  branch(
    tree,
    [x * r * 0.72, h - 0.95, z * r * 0.72],
    [x * r, h, z * r],
    0.17,
    wood,
  );
  for (let j = 0; j < 3; j++)
    leaves.push(
      shape(
        tree,
        rock,
        [0xe75277, 0xff8390, 0xffad9e][j],
        x * r + random() - 0.5,
        h + j * 0.39,
        z * r + random() - 0.5,
        1.34,
        0.88,
        1.24,
      ),
    );
}
leaves.push(shape(tree, rock, 0xff9a9f, 0, 5.6, 0, 1.9, 1.2, 1.9));
shape(tree, gem, gold, 0, 1.52, 0.58, 0.32, 0.7, 0.25);
const halo = shape(
  tree,
  new T.TorusGeometry(1, 0.018, 5, 64),
  gold,
  0,
  3,
  -0.35,
  3.25,
);
function rebuild() {
  village.clear();
  ground.material.color.setHex(
    [0xcc9264, 0xb6b858, 0x8fc85a, 0x59bd74, 0x42bd88][stage()],
  );
  tree.scale.setScalar(0.58 + 0.105 * stage());
  leaves.forEach((m, i) => (m.visible = i % 4 <= stage()));
  plants.forEach((m, i) => (m.visible = i % 5 < stage()));
  jewels.forEach((g, i) => (g.visible = !state.found[i]));
  plots.forEach(([x, z], i) => {
    let level = state.levels[i];
    if (!level) return;
    let g = new T.Group();
    village.add(g);
    if(typeof details==="function")details(g,i,level)
    g.position.set(x, 0.26, z);
    g.scale.setScalar(0.82 + 0.12 * level);
    for (let side of [-1, 1])
      shape(g, pillar(0.85), wood, side * 0.79, 1, 0, 0.11, 2, 0.11);
    if (i === 0) {
      shape(g, pillar(1, 10), 0x69869c, 0, 0.44, 0, 1, 0.88, 1);
      shape(g, pillar(1, 10), 0x35c7ff, 0, 0.9, 0, 0.85, 0.08, 0.85);
      shape(g, pillar(0.09), teal, 0, 2.25, 0, 1.52, 1, 1.52);
    } else if (i === 1) {
      shape(g, gem, gold, 0, 1.8, 0, 0.72, 1.13, 0.72);
      shape(g, halo.geometry, gold, 0, 1.75, 0, 1.22);
    } else if (i === 2) {
      shape(g, box, teal, 0, 0.35, 0, 1.8, 0.7, 1.42);
      for (let j = -1; j <= 1; j++)
        shape(g, rock, 0xfb7489, j * 0.54, 1, 0, 0.48, 0.5, 0.56);
    } else {
      shape(g, halo.geometry, gold, 0, 1.5, 0, 1.38);
      shape(g, gem, 0xb985ff, 0, 1.6, 0, 0.45, 1, 0.45);
    }
    for (let j = 0; j < level; j++)
      shape(g, gem, gold, (j - (level - 1) / 2) * 0.38, 0.32, 1, 0.14);
  });
}
const dust = [];
for (let i = 0; i < 75; i++)
  dust.push(
    shape(
      world,
      gem,
      0xffef97,
      random() * 16 - 8,
      random() * 6,
      random() * 16 - 8,
      0.038,
    ),
  );
rebuild();
ground.receiveShadow = true;
