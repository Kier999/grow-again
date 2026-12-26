// Island-specific offline soundtrack
const tracks = ["grove", "amber", "frost", "ember", "moon"];
let track = 0;
function soundtrack() {
  const i = state.book.styleId >= 0 ? state.book.styleId : biome();
  if (i !== track) {
    track = i;
    music.src = tracks[i] + ".mp3";
    if (started && !muted && state.book.volume) music.play().catch(() => {});
  }
}
// Embroidered cloak, travel satchel, boots and alternate guardian
const alternate = new T.Group();
hero.add(alternate);
shape(alternate, pillar(0.58, 10), 0xb24592, 0, 0.68, 0, 0.42, 0.44, 0.37);
shape(alternate, rock, 0x502260, 0, 1.57, 0.38, 0.28);
shape(hero, pillar(1), 0x513046, 0, 0.68, 0, 0.335, 0.105, 0.31);
shape(hero, box, honey, 0, 0.69, -0.31, 0.14, 0.11, 0.045);
shape(hero, box, 0x84403b, 0.29, 0.68, 0.16, 0.23, 0.24, 0.17);
for (const s of [-1, 1]) {
  const idx = s === 1 ? 1 : 0;
  shape(legs[idx], pillar(1), honey, 0, -0.31, 0, 0.115, 0.06, 0.115);
  shape(arms[idx], pillar(1), honey, 0, -0.28, 0, 0.118, 0.06, 0.118);
  shape(hero, gem, honey, s * 0.245, 0.89, -0.2, 0.042, 0.116, 0.04);
  shape(alternate, rock, 0x52285e, s * 0.301, 1.3, -0.24, 0.1, 0.29, 0.1);
  for (let j = 0; j < 4; j++)
    shape(
      alternate,
      rock,
      j === 3 ? honey : 0x512364,
      s * (0.16 + j * 0.035),
      1.46 - j * 0.16,
      0.41,
      0.13 - j * 0.015,
    );
  for (let j = 0; j < 4; j++)
    shape(
      alternate,
      rock,
      0xff94c2,
      0.34 + s * 0.055,
      1.56 + j * 0.035,
      -0.24,
      0.058,
    );
}
const cloak = shape(
  hero,
  pillar(0.55, 8),
  0x224983,
  0,
  0.8,
  0.195,
  0.365,
  0.61,
  0.2,
);
const hood = hero.children.find((o) => o.material === materials[0x355eb6]);
const purple = hood.material.clone();
purple.color.setHex(0x982e93);
function outfit() {
  alternate.visible = !!state.book.female;
  hood.material = alternate.visible ? purple : materials[0x355eb6];
  cloak.material = hood.material;
}
// Ease turns over the shortest arc and let the scarf trail behind the stride.
const eyes=hero.children.filter(m=>m.material===materials[mint] && m.position.z<-.45);
const scarfTail=hero.children.find(m=>m.material===materials[0xff8456] && m.position.z>0);
for(const side of [-1,1]){
  shape(hero,rock,0xfb9996,side*.207,1.285,-.427,.058,.024,.027);
  shape(hero,rock,0xffe8bd,side*.38,1.42,0,.098,.13,.105);
}
function animateGuardian(time,dt) {
  outfit();
  const diff=facing-hero.rotation.y;
  hero.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-16*dt));
  const breath=Math.sin(time*2.4), step=Math.sin(stride);
  const blink=Math.pow(Math.max(0,Math.cos(time*1.7)),220);
  for(const eye of eyes)eye.scale.y=.078*(1-.92*blink);
  hero.position.y=.075*gait*Math.abs(step);
  hero.scale.y=1+.018*breath*(1-gait)+.012*gait*Math.cos(2*stride);
  hero.rotation.z=.052*step*gait+.018*Math.sin(time*1.6)*(1-gait);
  hero.rotation.x=-.1*gait;
  cloak.rotation.x=-.23-.29*gait+.065*Math.sin(stride*2)*gait+.03*breath;
  scarfTail.rotation.x=-.35-.65*gait+.12*Math.sin(time*4);
  scarfTail.rotation.z=.14*Math.sin(time*3)+.23*gait*step;
  alternate.rotation.z=.045*Math.sin(time*3);
  arms.forEach((arm,i)=>arm.rotation.z=(i?1:-1)*(.13+.04*breath+.08*gait));
}
kittens.forEach(({ cat }, i) => {
  const accent = [0x9f4527, 0xcc8d54, 0x563190,0x237562,0x9189ff][i];
  shape(
    cat,
    pillar(1),
    [0x24ad99, 0xed5e49, 0x53369c,0xffba49,0x85efec][i],
    0,
    0.334,
    0.18,
    0.239,
    0.065,
    0.2,
  );
  for (const s of [-1, 1]) {
    shape(cat, rock, 0xff9e99, s * 0.175, 0.523, 0.459, 0.049, 0.023, 0.03);
    for (let j = 0; j < 2; j++)
      branch(
        cat,
        [s * 0.12, 0.49, 0.51],
        [s * 0.365, 0.52 - j * 0.075, 0.53],
        0.008,
        0xfff4d7,
      );
    shape(cat, gem, accent, s * 0.077, 0.746, 0.411, 0.032, 0.08, 0.039);
    shape(cat, rock, accent, s * 0.22, 0.35, -0.03, 0.06, 0.122, 0.1);
  }
  shape(cat, gem, accent, 0, 0.77, 0.412, 0.032, 0.094, 0.043);
  if (i === 2) shape(cat, gem, honey, 0, 0.7, 0.501, 0.04);
});
// A separate scene lets the collection and settings show real rotating models.
const studio = new T.Scene(),
  lens = new T.PerspectiveCamera(30, 1, 0.05, 20);
studio.add(new T.HemisphereLight(0xfff8ec, 0xd3bdff, 2));
const keyLight = new T.DirectionalLight(0xffedd9, 2.3);
keyLight.position.set(3, 5, 4);
studio.add(keyLight);
let booth,
  model,
  dragAngle = 0,
  baseAngle = 0;
function preview(source, isHero = false) {
  outfit();
  booth ??= new T.WebGLRenderer({ alpha: true, antialias: true });
  booth.setSize(480, 300, false);
  $("display").append(booth.domElement);
  if (model) studio.remove(model);
  model = source.clone();
  model.visible = true;
  model.scale.setScalar(1);
  model.position.set(0, isHero ? -1 : -0.48, 0);
  studio.add(model);
  lens.aspect = 1.6;
  lens.position.z = isHero ? 4.6 : 2.35;
  lens.updateProjectionMatrix();
  baseAngle = isHero ? Math.PI : 0;
  dragAngle = 0;
  booth.domElement.onpointerdown = (e) =>
    booth.domElement.setPointerCapture(e.pointerId);
  booth.domElement.onpointermove = (e) => {
    if (e.buttons) dragAngle += e.movementX * 0.02;
  };
}
function drawPreview(t) {
  if (!modal.open || !$("display") || !model) return;
  model.rotation.y = baseAngle + dragAngle + Math.sin(t * 1.1) * 0.55;
  booth.render(studio, lens);
}
function details(g, i, level) {
  for (let j = 0; j < 10; j++) {
    const a = (j * Math.PI) / 5;
    shape(
      g,
      box,
      j % 2 ? 0xe6b887 : stone,
      1.13 * Math.sin(a),
      0.08,
      1.13 * Math.cos(a),
      0.67,
      0.15,
      0.26,
    ).rotation.y = a;
  }
  if (i === 0) {
    for (let j = 0; j < 3; j++)
      shape(
        g,
        pillar(0.1),
        j === 1 ? gold : teal,
        0,
        2.18 + 0.27 * j,
        0,
        1.45 - 0.34 * j,
        0.78,
        1.45 - 0.34 * j,
      );
    shape(g, box, wood, 0, 1.7, 0, 1.9, 0.12, 0.14);
    shape(g, pillar(1), gold, 0, 1.45, 0.42, 0.024, 0.64, 0.024);
    shape(g, pillar(1.2), wood, 0, 1.14, 0.42, 0.19, 0.32, 0.19);
  } else if (i === 1) {
    for (let j = 0; j < level; j++)
      shape(g, halo.geometry, mint, 0, 1.8, 0, 1.1 + j * 0.1).rotation.set(
        0.7,
        j * 1.1,
        0.3,
      );
  } else if (i === 2) {
    for (let j = 0; j < level * 4; j++) {
      let a = j * 2.4;
      shape(
        g,
        gem,
        mint,
        0.75 * Math.sin(a),
        1.25,
        0.55 * Math.cos(a),
        0.12,
        0.42,
        0.12,
      ).rotation.z = 0.65 * Math.sin(a);
    }
  } else {
    for (let j = 0; j < 13; j++) {
      let a = (j * Math.PI) / 12;
      shape(
        g,
        box,
        j === 6 ? honey : stone,
        1.38 * Math.cos(a),
        1.5 + 1.38 * Math.sin(a),
        0,
        0.36,
        0.33,
        0.48,
      ).rotation.z = a;
    }
  }
}
// The Rebirth camera orbits once through a rising spiral of seeds.
let film = 0;
const seeds = new T.InstancedMesh(
  gem,
  new T.MeshBasicMaterial({ color: 0xffe798 }),
  110,
);
seeds.visible = false;
seeds.frustumCulled = false;
scene.add(seeds);
function release() {
  if (!unlocked() || film) return;
  keys.clear();
  film = performance.now();
  hud.hidden = true;
  seeds.visible = true;
  $("film").hidden = false;
  const final = state.round === 10 && !state.book.endless;
  $("film").querySelector("strong").textContent = final ? "The sky takes root" : "Rebirth";
  seeds.material.color.setHex(final ? 0xa6ffe4 : 0xffe798);
  tone(620);
}
function endFilm() {
  film = 0;
  seeds.visible = false;
  $("film").hidden = true;
  hud.hidden = false;
  finish();
}
function cinema(ms) {
  const final = state.round === 10 && !state.book.endless;
  const f = Math.min(1, Math.max(0, (ms - film) / (final ? 8500 : 5200))),
    a = f * 3.6,
    r = 9 + f * f * 12;
  camera.position.set(Math.sin(a) * r, 3 + f * 10, Math.cos(a) * r);
  camera.lookAt(0, 2 + f, 0);
  seeds.count = state.book.low ? 60 : 110;
  for (let i = 0; i < seeds.count; i++) {
    const h = (i * 0.177 + f * (final ? 2.6 : 1.6)) % 1,
      b = i * 2.4 + f * 6,
      d = 1 + h * 5;
    spark.position.set(d * Math.sin(b), h * 12, d * Math.cos(b));
    spark.rotation.set(0, b, 0.4);
    spark.scale.set(0.05, 0.17, 0.05);
    spark.updateMatrix();
    seeds.setMatrixAt(i, spark.matrix);
  }
  seeds.instanceMatrix.needsUpdate = true;
  if (f >= 1) endFilm();
}
rebuild();
