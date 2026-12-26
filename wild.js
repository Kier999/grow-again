// Two bridge-linked gardens expand the walkable area.
const sides = [-1, 1],
  neighbors = sides.map((side, i) => {
    const land = new T.Group();
    scene.add(land);
    shape(land, pillar(1.7), 0x584271, side * 13, -1.1, 0, 1.6, 2, 1.6);
    shape(
      land,
      pillar(1),
      i ? 0xdf9457 : 0x489e9a,
      side * 13,
      -0.12,
      0,
      2.8,
      0.24,
      2.8,
    );
    for (let n = 0; n < 7; n++)
      shape(land, box, wood, side * (9.25 + n * 0.26), 0.02, 0, 0.24, 0.12, 2);
    for (const z of [-1.7, 1.7])
      shape(
        land,
        pillar(0.04),
        i ? 0xff9359 : 0x37dbc2,
        side * 13,
        1,
        z,
        0.55,
        2,
        0.55,
      );
    const npc = new T.Group();
    land.add(npc);
    spirit(npc, i ? 0xff8559 : 0x9b97ff);
    npc.position.set(side * 13, 1, 0);
    shape(npc, gem, honey, 0, 0.86, 0, 0.12, 0.26, 0.12);
    return { land, npc };
  });
function walkable(x, z) {
  return (
    Math.hypot(x, z) < 9.7 ||
    sides.some(
      (s, i) =>
        state.round >= 2 + i &&
        ((s * x >= 9.3 && s * x <= 11 && Math.abs(z) < 0.88) ||
          Math.hypot(x - s * 13, z) < 2.57),
    )
  );
}
function visit(i) {
  const job = state.jobs[i],
    name = i ? "Sol" : "Lumi",
    done = i ? state.sun >= 24 : state.levels[0] >= 2;
  const task = i
    ? "Bring 24 sunlight to warm the orchard. Earn Harmony vow for ×1.25 balanced growth forever."
    : "Build a level 2 Dew well for my grove. Earn Dawn keeper for ×1.5 sunlight yield forever.";
  popup(
    `<small>BRIDGE GARDENS</small><h2>${name}</h2><p>${job === 2 ? "The grove is thriving. Your blessing is permanent." : task}</p>${job === 0 || (job === 1 && done) ? '<button class="gold" id="take">' + (job ? "Complete quest" : "Accept quest") + "</button>" : ""}<button onclick="modal.close()">Leave</button>`,
  );
  if ($("take")) {
    $("take").onclick = () => {
      if (job) {
        if (i) state.sun -= 24;
        claimBlessing(i + 2);
      }
      state.jobs[i]++;
      state.tracked = job ? 0 : i + 1;
      modal.close();
      refresh();
    };
    $("take").focus();
  }
}
// Crown, leaf mantle, and a luminous clasp.
for (const sign of sides) {
  shape(hero, gem, honey, 0.25 * sign, 1.76, 0, 0.09, 0.22, 0.09).rotation.z =
    -sign * 0.45;
  shape(hero, rock, 0x286283, 0.29 * sign, 0.99, 0, 0.19, 0.13, 0.22);
  shape(
    hero,
    gem,
    mint,
    0.11 * sign,
    0.76,
    0.32,
    0.12,
    0.33,
    0.055,
  ).rotation.z = sign * 0.32;
}
shape(hero, pillar(1), honey, 0, 1.61, 0, 0.38, 0.07, 0.38);
shape(hero, gem, mint, 0, 1.66, -0.36, 0.085, 0.14, 0.075);
const animals = Array.from({ length: 12 }, (_, i) => {
  const body = new T.Group();
  scene.add(body);
  const kind = i % 3,
    color = [0xffedd7, 0xff88bd, 0x90ccff][kind];
  shape(
    body,
    rock,
    kind === 1 ? ink : color,
    0,
    0,
    0,
    kind === 1 ? 0.04 : 0.18,
    0.15,
    0.25,
  );
  const wings = [];
  for (const s of sides) {
    if (!kind) {
      shape(body, rock, color, s * 0.08, 0.27, 0.16, 0.055, 0.21, 0.065);
      shape(body, gem, ink, s * 0.09, 0.12, 0.295, 0.025);
    } else {
      const wing = new T.Group();
      body.add(wing);
      wings.push(wing);
      shape(wing, gem, color, s * 0.19, 0, 0, 0.23, 0.05, 0.16);
    }
  }
  if (!kind) shape(body, rock, color, 0, 0.1, 0.18, 0.16);
  if (kind === 2) shape(body, gem, honey, 0, 0, 0.28, 0.08, 0.07, 0.13);
  return { body, kind, wings };
});
let eventTime = 0,
  eventType = 0;
const shower = new T.InstancedMesh(
  gem,
  new T.MeshBasicMaterial({ color: 0xffffff }),
  100,
);
shower.frustumCulled = false;
scene.add(shower);
const spark = new T.Object3D();
function surprise(type = Math.floor(Math.random() * 3)) {
  eventType = type;
  eventTime = 8;
  shower.material.color.setHex([0xffb26b, 0x63deff, 0xfff589][type]);
}
function wild(dt) {
  neighbors.forEach(({ land, npc }, i) => {
    land.visible = state.round >= i + 2;
    npc.lookAt(camera.position.x, 1, camera.position.z);
  });
  animals.forEach(({ body, kind, wings }, i) => {
    const t = clockTime * (kind === 2 ? 0.42 : 0.25) + i * 3.7;
    const a = kind
      ? t
      : i + Math.floor(t) * 0.4 + 0.4 * Math.min(1, (t % 1) * 2);
    const r = [7.7, 3.4, 11][kind] + 0.37 * Math.cos(t * 3);
    body.position.set(
      r * Math.sin(a),
      kind === 2
        ? 6 + Math.sin(t)
        : kind
          ? 1.4 + 0.6 * Math.sin(3 * t)
          : 0.16 +
            0.36 * Math.abs(Math.sin(Math.min(1, (t % 1) * 2) * Math.PI * 3)),
      r * Math.cos(a),
    );
    body.rotation.y = a + Math.PI / 2;
    wings.forEach(
      (wing, j) =>
        (wing.rotation.z =
          (j ? 1 : -1) * Math.sin(clockTime * (kind === 1 ? 13 : 6)) * 0.8),
    );
  });
  const wasActive = eventTime > 0;
  eventTime = Math.max(0, eventTime - dt);
  if (wasActive && !eventTime && started) refresh();
  if (eventTime > 0)
    $("event").textContent =
      [
        "Meteor shower · ×2 growth",
        "Magic rain · ×2 water",
        "Grove blessing · ×2 sun",
      ][eventType] +
      " · " +
      Math.ceil(eventTime) +
      "s";
  shower.visible = eventTime > 0;
  $("event").hidden = !shower.visible;
  if (!shower.visible) return;
  for (let i = 0; i < 100; i++) {
    const y = (eventTime * (eventType === 0 ? 9 : 5) + i * 7.23) % 14;
    spark.position.set(
      Math.sin(i * 34) * 9 + (eventType === 0 ? y * 0.8 - 5 : 0),
      eventType === 2 ? 14 - y : y,
      Math.sin(i * 71) * 9,
    );
    spark.rotation.z = eventType === 0 ? -0.68 : 0;
    spark.scale.set(0.045, [1, 0.34, 0.09][eventType], 0.045);
    spark.updateMatrix();
    shower.setMatrixAt(i, spark.matrix);
  }
  shower.instanceMatrix.needsUpdate = true;
}
