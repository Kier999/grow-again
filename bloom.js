// The canopy uses shared meshes so hundreds of blossoms take few draw calls.
const bloomLayers = [];
const budTransform = new T.Object3D();
function stamp(mesh, index, x, y, z, w, h, d, angle = 0, tilt = 0) {
  budTransform.position.set(x, y, z);
  budTransform.scale.set(w, h, d);
  budTransform.rotation.set(tilt, angle, 0, "YXZ");
  budTransform.updateMatrix();
  mesh.setMatrixAt(index, budTransform.matrix);
}
const pearl = new T.MeshStandardMaterial({
  color: 0xffefcd,
  emissive: 0xffbc79,
  emissiveIntensity: 0.55,
});
const silk = new T.MeshStandardMaterial({
  color: 0xffc7df,
  emissive: 0xe35992,
  emissiveIntensity: 0.25,
});
for (let layer = 0; layer < 4; layer++) {
  const group = new T.Group();
  tree.add(group);
  bloomLayers.push(group);
  const tufts = new T.InstancedMesh(rock, foliage[(layer + 2) % 4], 64);
  const petals = new T.InstancedMesh(gem, silk, 160);
  const pollen = new T.InstancedMesh(rock, pearl, 32);
  const threads = new T.InstancedMesh(pillar(1, 4), materials[gold], 8);
  const drops = new T.InstancedMesh(gem, pearl, 8);
  group.add(tufts, petals, pollen, threads, drops);
  group.children.forEach((mesh) => (mesh.raycast = () => {}));
  for (let j = 0; j < 8; j++) {
    const leaf = leaves[(layer + 4 * j) % leaves.length],
      { x, y, z } = leaf.position;
    const spread = leaf.scale.x;
    for (let k = 0; k < 8; k++) {
      const a = k * 2.4 + j;
      const r = spread * (0.55 + random() * 0.36);
      const size = 0.32 + random() * 0.42;
      const X = x + r * Math.cos(a),
        Z = z + r * Math.sin(a),
        Y = y + 0.16 + random() * 0.44;
      stamp(tufts, j * 8 + k, X, Y, Z, size, size * 0.71, size * 0.9, a);
      if (k >= 4) continue;
      const n = j * 4 + k,
        fy = Y + size * 0.69;
      stamp(pollen, n, X, fy + 0.035, Z, 0.074, 0.067, 0.074);
      for (let p = 0; p < 5; p++) {
        const theta = (p * 2 * Math.PI) / 5 + a;
        stamp(
          petals,
          n * 5 + p,
          X + 0.115 * Math.sin(theta),
          fy,
          Z + 0.115 * Math.cos(theta),
          0.087,
          0.047,
          0.145,
          theta,
          -0.18,
        );
      }
    }
    const len = 1.1 + random() * 1.15;
    const tx = x * 1.24,
      tz = z * 1.24;
    stamp(threads, j, tx, y - len / 2, tz, 0.012, len, 0.012);
    stamp(drops, j, tx, y - len, tz, 0.092, 0.2, 0.092);
  }
}
const drift = new T.InstancedMesh(gem, silk, 54);
drift.frustumCulled = false;
drift.raycast = () => {};
tree.add(drift);
let lastStage = -1;
function animateBloom(t) {
  frameGrove();
  const level = stage();
  if (level !== lastStage) {
    bloomLayers.forEach((layer, i) => (layer.visible = i <= level));
    lastStage = level;
  }
  drift.count = (state.book.low ? 4 : 10) * (level + 1);
  for (let i = 0; i < drift.count; i++) {
    const f = (i * 0.618 + t * (0.083 + 0.01 * (i % 4))) % 1;
    const a = i * 2.4 + f * 0.85,
      r = 1.5 + (i % 9) * 0.25 + f;
    const w = 0.095 * Math.sin(Math.PI * f);
    stamp(
      drift,
      i,
      Math.cos(a) * r,
      4.8 * (1 - f) + 0.12,
      Math.sin(a) * r,
      w,
      0.28 * w,
      1.5 * w,
      a + t,
      t * 2 + i,
    );
  }
  drift.instanceMatrix.needsUpdate = true;
  silk.emissiveIntensity = 0.4 + 0.18 * Math.sin(t * 1.6);
  pearl.emissiveIntensity = 0.85 + 0.35 * Math.sin(t * 2);
}
// Short-lived feedback anchored to the relevant building, tree or HUD.
function floatGain(label, kind) {
  if (!started || modal.open || film) return;
  const el = document.createElement("div");
  el.className = "gain " + kind;
  el.textContent = label;
  const target = kind === "growth" ? tree : $("stats");
  let x, y;
  if (target === tree) {
    const p = new T.Vector3(0, 3.6, 0).project(camera);
    x = p.z > 1 || p.z < -1 ? innerWidth / 2 : ((p.x + 1) * innerWidth) / 2;
    y = ((1 - p.y) * innerHeight) / 2;
  } else {
    const rect =
      target.children[kind === "water" ? 0 : 1].getBoundingClientRect();
    x = rect.left + rect.width / 2;
    y = rect.bottom + 48;
  }
  el.style.left = clamp(x, 70, innerWidth - 70) + "px";
  el.style.top = clamp(y, 100, innerHeight - 56) + "px";
  hud.append(el);
  setTimeout(() => el.remove(), 1100);
}
function celebrate(message) {
  const toast = $("reward");
  toast.textContent = "✦  " + message;
  toast.hidden = false;
  toast.getAnimations().forEach((a) => a.cancel());
  toast.animate(
    [
      { opacity: 0, transform: "translate(-50%,12px)" },
      { opacity: 1, offset: 0.12 },
      { opacity: 1, offset: 0.86 },
      { opacity: 0 },
    ],
    { duration: 3300 },
  );
  clearTimeout(celebrate.timer);
  celebrate.timer = setTimeout(() => (toast.hidden = true), 3300);
}
function buildBurst(i) {
  const plot = pins[i].getBoundingClientRect();
  const visible = plot.width > 0;
  const x = visible ? plot.left + plot.width / 2 : innerWidth / 2,
    y = visible ? plot.bottom + 24 : innerHeight / 2;
  for (let k = 0; k < (state.book.low ? 6 : 14); k++) {
    const spark = document.createElement("span");
    spark.className = "build-star";
    spark.textContent = "✦";
    spark.style.left = x + "px";
    spark.style.top = y + "px";
    hud.append(spark);
    const a = k * 2.4,
      r = 40 + k * 4;
    spark.animate(
      [
        { opacity: 1 },
        {
          transform:
            "translate(" +
            Math.cos(a) * r +
            "px," +
            (Math.sin(a) * r - 40) +
            "px) scale(.3)",
          opacity: 0,
        },
      ],
      { duration: 850 },
    );
    setTimeout(() => spark.remove(), 900);
  }
  say(names[i] + " · Level " + state.levels[i]);
}

// Mature border trees share the guardian tree's branches and seasonal colors.
// Batch repeated shapes so the decorative grove remains inexpensive to draw.
const outerGrove = [
  -155, -131, -105, -66, -43, -21, 16, 52, 75, 111, 137, 159,
].map((degrees, i) => {
  const angle = (degrees * Math.PI) / 180;
  const g = new T.Group();
  // Main island radius 10, bridge gardens extend to 15.8.
  const radius = 21 + (i % 3) * 1.25;
  g.position.set(
    radius * Math.cos(angle),
    -1.6 + Math.sin(i * 2.4) * 1.2,
    radius * Math.sin(angle),
  );
  shape(g, pillar(4, 9), 0x69517f, 0, -2.55, 0, 0.96, 4.5, 0.96);
  shape(g, pillar(1.05, 9), 0x479e87, 0, -0.25, 0, 3.86, 0.55, 3.86);
  for (let j = 0; j < 5; j++) {
    const a = j * 2.4;
    shape(
      g,
      rock,
      0x74c49d,
      Math.sin(a) * 2.8,
      0.12,
      Math.cos(a) * 2.8,
      0.5,
      0.32,
      0.52,
    );
  }
  g.scale.setScalar([0.68, 0.79, 0.64, 0.74, 0.62][i % 5]);
  g.rotation.y = i * 2.4;
  const batches = new Map();
  for (const m of tree.children) {
    if (!m.isMesh || m.isInstancedMesh || m === halo) continue;
    const key = m.geometry.uuid + m.material.uuid;
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(m);
  }
  for (const parts of batches.values()) {
    const mesh = new T.InstancedMesh(
      parts[0].geometry,
      parts[0].material,
      parts.length,
    );
    parts.forEach((part, j) => {
      part.updateMatrix();
      mesh.setMatrixAt(j, part.matrix);
    });
    g.add(mesh);
  }
  const flowers = new T.InstancedMesh(rock, pearl, 60);
  const bells = new T.InstancedMesh(gem, pearl, 10);
  const strings = new T.InstancedMesh(pillar(1, 4), materials[gold], 10);
  for (let j = 0; j < 30; j++) {
    const { x, y, z } = leaves[j].position;
    for (let k = 0; k < 2; k++) {
      const a = j * 2.4 + k * 0.45;
      stamp(
        flowers,
        j * 2 + k,
        x + 0.74 * Math.cos(a),
        y + 0.71,
        z + 0.74 * Math.sin(a),
        0.112,
        0.08,
        0.112,
      );
    }
    if (j % 3 === 0) {
      const length = 1.25 + 0.55 * Math.sin(j + i);
      stamp(
        strings,
        j / 3,
        x * 1.24,
        y - length / 2,
        z * 1.24,
        0.018,
        length,
        0.018,
      );
      stamp(bells, j / 3, x * 1.24, y - length, z * 1.24, 0.12, 0.23, 0.12);
    }
  }
  g.add(flowers, bells, strings);
  scene.add(g);
  return g;
});
function frameGrove() {
  for (const g of outerGrove) {
    const { x, z } = g.position;
    const dx = camera.position.x - x,
      dz = camera.position.z - z;
    const nearViewer = Math.hypot(dx, dz) < 2.15 && camera.position.y < 4;
    const foreground =
      !walking && x * camera.position.x + z * camera.position.z > 0;
    const inFront =
      third &&
      (x - player.x) * dx + (z - player.z) * dz > 0 &&
      Math.abs((x - player.x) * dz - (z - player.z) * dx) <
        1.9 *
          Math.hypot(
            camera.position.x - player.x,
            camera.position.z - player.z,
          );
    g.visible = !(
      nearViewer ||
      inFront ||
      (foreground && camera.position.y < 10) ||
      (walking && near(x, z) < 1.1)
    );
  }
}
