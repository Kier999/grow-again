// Equip one rescue cat. The others wander near the tree.
const cats = ["Mochi", "Sunny", "Luna", "Fern", "Nova"],
  skills = ["water collection", "sun collection", "tree growth", "water and sun yields", "growth during any event"];
function chosen() {
  return state.book.cat ?? -1;
}
const petFactor = kind => chosen() === 3 && kind < 2 ? 1.5 : chosen() === 4 && kind === 2 && eventTime > 0 ? 3 : chosen() === kind ? 2 : 1;
const eventFactor = kind => eventTime > 0 && [2,0,1][eventType] === kind ?
  (masteryClaimed(2) ? 2.5 : 2) : 1;
function multiplier(kind) { return petFactor(kind) * eventFactor(kind); }
function collection(i = chosen() < 0 ? 0 : chosen()) {
  const b = state.book,
    locked = state.round < i + 1;
  popup(`<section><small>PETS · DRAG TO ROTATE</small><h2>${cats[i]}</h2><div id="display"></div><p>×${[2,2,2,1.5,3][i]} ${skills[i]}</p>
 <button class="gold" ${locked ? "disabled" : ""} onclick="state.book.cat=${i === chosen() ? -1 : i};refresh();collection(${i})">${locked ? "Unlocks on Run " + (i + 1) : chosen() === i ? "Unequip" : "Equip " + cats[i]}</button></section>
 <section><h2>Companions</h2>${cats.map((n, j) => `<button class="${i === j ? "gold" : ""}" onclick="collection(${j})">${n}${chosen() === j ? " ✓" : ""}</button>`).join("")}
 <p>One cat can join Pip. A matching event stacks with your cat. Mastery rewards can boost events further.</p>
 <b>Island style</b><p>${b.styles ? "Music follows your style. Weather follows " + biomes[biome()] + "." : "Reach full growth to unlock styles."}</p>
 ${b.styles ? ["Automatic", ...biomes].map((n, j) => `<button class="${(b.styleId ?? -1) === j - 1 ? "gold" : ""}" onclick="state.book.styleId=${j - 1};refresh();collection(${i})">${n}</button>`).join("") : ""}
 <p><button onclick="modal.close()">Close</button></p></section>`);
  modal.className = "studio";
  preview(kittens[i].cat);
}
const kittens = [0xffb66c, 0xffedce, 0x9785db, 0x58bc94, 0x334484].map((fur, i) => {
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
  if (i===3) {
    for (const side of [-1,1]) shape(cat,gem,0xb7ef75,side*.07,.94,.22,.07,.16,.04).rotation.z=-side*.65;
  }
  if (i===4) {
    for (let n=0;n<5;n++) shape(cat,gem,honey,.3*Math.cos(n*1.257),1.07,.24*Math.sin(n*1.257),.04,.085,.04);
    shape(cat,gem,0xffce79,0,.72,.46,.07,.10,.04);
  }
  cat.position.set(3 + i, 0, 0);
  return { cat, tail, paws };
});
function roam(dt) {
  kittens.forEach((kit, i) => {
    const {cat,tail,paws}=kit;
    const t = clockTime * 0.34 + i * 2.1,
      friend = i === chosen();
    cat.visible = state.round > i;
    if (!cat.visible) return;
    let x=cat.position.x,z=cat.position.z;
    if (!friend) {
      if (kit.followed || !kit.goal || Math.hypot(x,z)>9) {
        kit.goal=wildlifeSpot(0);
        cat.position.set(kit.goal.x,0,kit.goal.z);
        kit.wait=1+Math.random()*4;
      }
      if (Math.hypot(kit.goal.x-cat.position.x,kit.goal.z-cat.position.z)<.06 && (kit.wait-=dt)<=0) {
        kit.goal=wildlifeSpot(0,cat.position);
        kit.wait=1+Math.random()*5;
      }
      ({x,z}=kit.goal);
    } else {
      x = player.x + Math.cos(walking ? yaw : angle);
      z = player.z - Math.sin(walking ? yaw : angle);
      if (!walkable(x, z)) {
        x = player.x;
        z = player.z + 0.45;
      }
    }
    kit.followed=friend;
    const dx = x - cat.position.x,
      dz = z - cat.position.z;
    if (Math.hypot(dx, dz) > 0.04) {
      cat.rotation.y = Math.atan2(dx, dz);
      const fraction=friend?1-Math.exp(-7*dt):Math.min(1,dt*1.25/Math.hypot(dx,dz));
      cat.position.x += dx * fraction;
      cat.position.z += dz * fraction;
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
  picker = new T.Raycaster(),
  groundPlane = new T.Plane(new T.Vector3(0, 1, 0), 0),
  groundPoint = new T.Vector3();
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
  if (modal.open || !started || film) {
    halos.forEach(r => r.visible = false);
    return;
  }
  picker.setFromCamera(cursor, camera);
  const floor = picker.ray.intersectPlane(groundPlane, groundPoint);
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
    ring.position.set(x, 0.1, z);
    ring.scale.setScalar(r * (1 + 0.035 * Math.sin(clockTime * 4)));
    if (pin) pin.classList.toggle("shine", ring.visible);
  });
}
