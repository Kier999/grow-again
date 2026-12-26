// A walking guardian, a floating companion and two optional errands.
const hero = new T.Group(),
  guideSpirit = new T.Group(),
  pip = new T.Group();
scene.add(hero, guideSpirit, pip);
const mint = 0x58ffe2,
  honey = 0xffce79,
  ink = 0x161939;
const legs = [],
  arms = [];
for (const side of [-1, 1]) {
  const leg = new T.Group(),
    arm = new T.Group();
  hero.add(leg, arm);
  legs.push(leg);
  arms.push(arm);
  leg.position.set(side * 0.135, 0.52, 0);
  arm.position.set(side * 0.29, 1, 0);
  shape(leg, pillar(.88), ink, 0, -0.2, 0, 0.103, 0.42, 0.103);
  shape(leg, rock, 0x613956, 0, -0.4, -0.04, 0.135, 0.14, 0.19);
  shape(arm, pillar(0.86), 0x288791, 0, -0.17, 0, 0.115, 0.39, 0.115);
  shape(arm, rock, honey, 0, -0.39, 0, 0.1);
}
shape(hero, pillar(0.66), 0x199b98, 0, 0.78, 0, 0.36, 0.62, 0.3);
const softHood=new T.IcosahedronGeometry(1,2);
shape(hero, softHood, 0x355eb6, 0, 1.37, 0, 0.445, 0.45, 0.43);
shape(hero, softHood, ink, 0, 1.36, -0.22, 0.35, 0.32, 0.27);
shape(hero, pillar(1), 0xff8456, 0, 1.08, 0, 0.365, 0.14, 0.36);
shape(hero, box, 0xff8456, -0.12, 0.85, 0.32, 0.17, 0.55, 0.07).rotation.x =
  -0.32;
shape(hero, gem, honey, 0, 0.82, 0.38, 0.075, 0.12, 0.04);
function spirit(group, color) {
  shape(group, rock, color, 0, 0, 0, 0.37, 0.34, 0.34);
  shape(group, rock, ink, 0, 0, 0.19, 0.29, 0.235, 0.21);
  for (const sign of [-1, 1]) {
    shape(group, gem, color, sign * 0.2, 0.31, 0, 0.13, 0.27, 0.11).rotation.z =
      -sign * 0.45;
    shape(group, rock, mint, sign * 0.105, 0.02, 0.39, 0.038, 0.065, 0.028);
  }
}
spirit(guideSpirit, honey);
spirit(pip, mint);
guideSpirit.position.set(1.6, 1, 6);
pip.scale.setScalar(0.62);
pip.position.set(-0.8, 1.5, 6);
for (const s of [-1, 1])
  shape(hero, rock, mint, s * 0.115, 1.37, -0.48, 0.045, 0.075, 0.03);
materials[mint].emissive.setHex(0x24ab99);
materials[honey].emissive.setHex(0x93511f);
const signpost = shape(guideSpirit, gem, honey, 0, 0.95, 0, 0.12, 0.26, 0.12);
const sites = [
  [-5, 6],
  [-6, -2],
  [5, -1],
];
const lanterns = sites.map(([x, z]) => {
  const g = new T.Group();
  scene.add(g);
  g.position.set(x, 0, z);
  shape(g, pillar(0.7), wood, 0, 0.4, 0, 0.08, 0.8, 0.08);
  shape(g, pillar(0.1), teal, 0, 1.15, 0, 0.38, 0.29, 0.38);
  shape(g, gem, honey, 0, 0.89, 0, 0.22, 0.33, 0.22);
  return g;
});
const near = (x, z) => Math.hypot(player.x - x, player.z - z);
function questTarget() {
  if (state.tracked)
    return [
      state.tracked === 1 ? -13 : 13,
      0,
      state.tracked === 1 ? "Talk to Lumi" : "Talk to Sol",
    ];
  return talaTarget();
}
function talaTarget() {
  if (state.quest === 4) return null;
  if (state.quest === 1 && state.sparks < 3)
    return [...sites[state.sparks], "Light lantern " + (state.sparks + 1)];
  return [1.6, 6, "Talk to Tala"];
}
function talk() {
  const q = state.quest;
  const lines = [
    "Pip and I lost our way in the mist. Follow the markers and light three lanterns to earn a permanent ×1.25 growth blessing.",
    "The path is glowing again! Accept Lantern heart for ×1.25 growth on every island.",
    "My seedlings need 15 water. Bring some to earn ×1.5 water yield forever.",
    "Thank you! Accept Living spring for ×1.5 manual and building water yield.",
  ];
  if (q === 4) return say("Tala · The grove feels like home again.");
  if (q === 1 && state.sparks < 3) return say("Light all three lanterns first.");
  if (q === 3 && state.water < 15)
    return say("Tala needs 15 water. Press 1 to gather.");
  popup(
    `<small>TALA · ${q < 2 ? "LIGHT THE WAY" : "A DRINK FOR THE GROVE"}</small><h2>${q % 2 ? "You made it!" : "A little help?"}</h2><p>${lines[q]}</p><button class="gold" id="agree">${q % 2 ? "Complete quest" : "Accept quest"}</button><button onclick="modal.close()">Later</button>`,
  );
  $("agree").onclick = () => {
    if (q === 1) claimBlessing(0);
    if (q === 3) {
      state.water -= 15;
      claimBlessing(1);
    }
    state.quest++;
    if(q%2===0) celebrate(q===0?"Quest accepted · Light three lanterns":"Quest accepted · Bring Tala 15 water");
    modal.close();
    refresh();
    tone(810);
  };
  $("agree").focus();
}
function interact() {
  for (let n = 0; n < 2; n++)
    if (state.round >= n + 2 && near(sides[n] * 13, 0) <= 2) return visit(n);
  const i = current();
  if (i >= 0 && state.life >= limit() && near(...crystals[i]) <= 2)
    return offer();
  const t = talaTarget();
  if (t && near(t[0], t[1]) <= 2) {
    if (t[2] === "Talk to Tala") return talk();
    state.sparks++;
    refresh();
    tone(700);
    say("Lanterns lit · " + state.sparks + "/3");
    return;
  }
  if (near(1.6, 6) <= 2)
    return say(
      state.quest === 4 ? "Tala · Welcome back!" : "Follow the lantern marker",
    );
  say("Move closer to the marker");
}
let stride = 0, facing=0, gait=0;
function walkCamera(dt, step) {
  const moving = step.lengthSq() > 0;
  gait += (Number(moving)-gait)*(1-Math.exp(-12*dt));
  stride += dt * 10 * gait;
  legs.forEach((leg, i) => {
    leg.rotation.x = Math.sin(stride + i * Math.PI) * 0.59 * gait;
    arms[i].rotation.x = -leg.rotation.x * 0.72;
    leg.position.y=.52+.06*gait*Math.max(0,Math.cos(stride+i*Math.PI));
  });
  if (!walking) return;
  const back = new T.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const focus = player.clone();
  focus.y = 1.15;
  const dir = back.clone();
  dir.y = 0.44 - clamp(pitch, -0.58, 0.3);
  dir.normalize();
  scene.updateMatrixWorld();
  const ray = new T.Raycaster(focus, dir, 0, 4.7);
  const hit = ray
    .intersectObjects([tree, village], true)
    .find((h) => h.object.visible);
  const length = hit ? Math.max(1.1, hit.distance - 0.24) : 4.7;
  camera.position.copy(focus).addScaledVector(dir, length);
  camera.lookAt(focus);
}
function friends(dt) {
  // Cut away foreground rim decorations between the guardian and camera.
  for (const prop of rim.children) {
    if(Math.abs(prop.position.z)<1 && state.round>=(prop.position.x<0?2:3)){prop.visible=false;continue}
    const v = prop.position.clone().sub(player),
      back = camera.position.clone().sub(player);
    v.y = back.y = 0;
    prop.visible = !(
      third &&
      v.dot(back) > 0 &&
      v.dot(back) < back.lengthSq() + 2 &&
      Math.abs(v.x * back.z - v.z * back.x) < 2 * back.length()
    );
  }
  hero.visible = started && (third || !walking);
  hero.position.set(player.x, 0, player.z);
  guideSpirit.position.y = 1 + 0.09 * Math.sin(clockTime * 2);
  guideSpirit.lookAt(
    camera.position.x,
    guideSpirit.position.y,
    camera.position.z,
  );
  signpost.visible = state.quest !== 4;
  const side = walking ? yaw : 0;
  pip.position.lerp(
    new T.Vector3(
      player.x - 0.87 * Math.cos(side),
      1.45 + 0.2 * Math.sin(clockTime * 3),
      player.z + 0.87 * Math.sin(side),
    ),
    Math.min(1, dt * 6),
  );
  pip.lookAt(camera.position);
  lanterns.forEach((l, i) => {
    l.visible = state.quest >= 1;
    l.children[2].material =
      i < state.sparks ? materials[mint] : materials[honey];
  });
  const t = questTarget(),
    hint = $("errand");
  hint.hidden = !started || !t;
  if (!t) return;
  const d = near(t[0], t[1]),
    a = Math.atan2(t[0] - player.x, player.z - t[1]) + (walking ? yaw : angle);
  const arrow = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
    (Math.round((a * 4) / Math.PI) + 8) % 8
  ];
  hint.textContent =
    (d <= 2 ? "E · " : arrow + " " + d.toFixed(1) + " m · ") +
    (!state.tracked && state.quest === 3 ? "Bring Tala 15 water" : t[2]);
}
