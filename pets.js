// Equip one rescue cat. The others wander near the tree.
const cats = ["Mochi", "Sunny", "Luna"],
  skills = ["water collection", "sun collection", "tree growth"];
function chosen() {
  return state.book.cat ?? -1;
}
function multiplier(kind) {
  const event = [2, 0, 1][eventType];
  return (
    (chosen() === kind ? 2 : 1) * (eventTime > 0 && event === kind ? 2 : 1)
  );
}
function collection(i = chosen() < 0 ? 0 : chosen()) {
  const b = state.book,
    locked = state.round < i + 1;
  popup(`<section><small>PETS · DRAG TO ROTATE</small><h2>${cats[i]}</h2><div id="display"></div><p>×2 ${skills[i]}</p>
 <button class="gold" ${locked ? "disabled" : ""} onclick="state.book.cat=${i === chosen() ? -1 : i};refresh();collection(${i})">${locked ? "Unlocks on Run " + (i + 1) : chosen() === i ? "Unequip" : "Equip " + cats[i]}</button></section>
 <section><h2>Companions</h2>${cats.map((n, j) => `<button class="${i === j ? "gold" : ""}" onclick="collection(${j})">${n}${chosen() === j ? " ✓" : ""}</button>`).join("")}
 <p>One cat can join Pip. Matching events multiply its bonus to ×4.</p>
 <b>Island style</b><p>${b.styles ? "Music follows your style. Weather follows " + biomes[biome()] + "." : "Reach full growth to unlock styles."}</p>
 ${b.styles ? ["Automatic", ...biomes].map((n, j) => `<button class="${(b.styleId ?? -1) === j - 1 ? "gold" : ""}" onclick="state.book.styleId=${j - 1};refresh();collection(${i})">${n}</button>`).join("") : ""}
 <p><button onclick="modal.close()">Close</button></p></section>`);
  modal.className = "studio";
  preview(kittens[i].cat);
}
const kittens = [0xffb66c, 0xffedce, 0x9785db].map((fur, i) => {
  const cat = new T.Group();
  scene.add(cat);
  shape(cat, rock, fur, 0, 0.3, 0, 0.265, 0.23, 0.37);
  shape(cat, rock, fur, 0, 0.55, 0.26, 0.325, 0.29, 0.28);
  const tail = shape(
    cat,
    pillar(0.78),
    fur,
    0,
    0.49,
    -0.37,
    0.065,
    0.55,
    0.065,
  );
  tail.rotation.x = -0.35;
  const paws = [];
  for (const s of [-1, 1]) {
    shape(cat, pillar(0, 4), fur, s * 0.19, 0.83, 0.24, 0.15, 0.29, 0.14);
    shape(cat, gem, 0xff8d9e, s * 0.185, 0.816, 0.32, 0.062, 0.09, 0.035);
    shape(cat, rock, ink, s * 0.116, 0.58, 0.507, 0.046, 0.065, 0.036);
    shape(cat, rock, 0xffffff, s * 0.115, 0.6, 0.534, 0.014);
    shape(cat, rock, 0xffefe3, s * 0.051, 0.48, 0.504, 0.078, 0.06, 0.052);
    for (const z of [-0.17, 0.17])
      paws.push(
        shape(cat, rock, 0xffefe3, s * 0.14, 0.105, z, 0.087, 0.115, 0.104),
      );
  }
  shape(cat, gem, 0xff6788, 0, 0.51, 0.56, 0.036);
  shape(cat, gem, mint, 0, 0.33, 0.39, 0.065, 0.084, 0.045);
  cat.position.set(3 + i, 0, 0);
  return { cat, tail, paws };
});
function roam() {
  kittens.forEach(({ cat, tail, paws }, i) => {
    const t = clockTime * 0.34 + i * 2.1,
      friend = i === chosen();
    cat.visible = state.round > i;
    if (!cat.visible) return;
    let x = (3 + i * 0.42) * Math.sin(t),
      z = (3 + i * 0.42) * Math.cos(t);
    if (friend) {
      x = player.x + Math.cos(walking ? yaw : angle);
      z = player.z - Math.sin(walking ? yaw : angle);
      if (!walkable(x, z)) {
        x = player.x;
        z = player.z + 0.45;
      }
    }
    const dx = x - cat.position.x,
      dz = z - cat.position.z;
    if (Math.hypot(dx, dz) > 0.04) {
      cat.rotation.y = Math.atan2(dx, dz);
      cat.position.x += dx * 0.095;
      cat.position.z += dz * 0.095;
      paws.forEach(
        (p, j) =>
          (p.position.y =
            0.12 +
            0.052 *
              Math.sin(clockTime * 10 + (j === 1 || j === 2 ? Math.PI : 0))),
      );
    }
    tail.rotation.z = 0.48 * Math.sin(clockTime * 3 + i);
    cat.scale.setScalar(friend ? 1.22 : 1);
  });
}
// Project a ring onto each nearby or hovered interaction.
const cursor = new T.Vector2(8, 8),
  picker = new T.Raycaster();
window.addEventListener("pointermove", (e) =>
  cursor.set(
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  ),
);
const halos = Array.from({ length: 13 }, () => {
  const ring = new T.Mesh(
    new T.RingGeometry(0.93, 1, 48),
    new T.MeshBasicMaterial({
      color: 0x68ffe3,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.88,
      depthTest: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.renderOrder = 8;
  scene.add(ring);
  return ring;
});
function highlight() {
  picker.setFromCamera(cursor, camera);
  const targets = [
    ...plots.map(([x, z], i) => [x, z, 1.5, pins[i], null]),
    [1.6, 6, 0.68, null, guideSpirit],
    ...sides.map((s, i) => [
      13 * s,
      0,
      0.72,
      null,
      neighbors[i].npc,
      state.round < i + 2,
    ]),
    ...crystals.map(([x, z], i) => [
      x,
      z,
      0.62,
      null,
      jewels[i],
      current() !== i || state.life < limit(),
    ]),
    ...sites.map(([x, z], i) => [
      x,
      z,
      0.5,
      null,
      lanterns[i],
      state.quest !== 1 || state.sparks !== i,
    ]),
  ];
  targets.forEach(([x, z, r, pin, obj, off], i) => {
    const ring = halos[i];
    ring.visible = false;
    if (off || modal.open || !started) return;
    const center = new T.Vector3(x, 0.1, z);
    const floor = picker.ray.intersectPlane(
      new T.Plane(new T.Vector3(0, 1, 0), 0),
      new T.Vector3(),
    );
    const hover =
      pin?.matches(":hover") ||
      (floor && Math.hypot(floor.x - x, floor.z - z) < r) ||
      (obj && picker.intersectObject(obj, true).length) ||
      (pin &&
        village.children.some(
          (g) =>
            g.position.x === x &&
            g.position.z === z &&
            picker.intersectObject(g, true).length,
        ));
    ring.visible = !!hover || near(x, z) <= 2;
    ring.material.color.setHex(hover ? 0xffe38a : 0x65ffe1);
    ring.position.copy(center);
    ring.scale.setScalar(r * (1 + 0.035 * Math.sin(clockTime * 4)));
    if (pin) pin.classList.toggle("shine", ring.visible);
  });
}
