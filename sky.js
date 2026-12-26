// Blend the entire scene between warm day and violet night.
const ambient = scene.children.find((o) => o.isHemisphereLight);
const skyColors = [0x86c6ff, 0xffbb7e, 0xc8faff, 0xff8765, 0xffa4dd];
const nightColors = [0x8754ff, 0xed728a, 0x47cfff, 0xff545f, 0xbf6cff];
const soil = [0x267f77, 0xbc7950, 0x649db9, 0x644567, 0x385289];
const foliage = [...new Set(leaves.map((o) => o.material))];
const sparks = new T.BufferGeometry();
sparks.setAttribute(
  "position",
  new T.Float32BufferAttribute(
    Array.from({ length: 1650 }, () => random() * 110 - 55),
    3,
  ),
);
const stars = new T.Points(
  sparks,
  new T.PointsMaterial({
    color: 0xffedff,
    size: 0.16,
    transparent: true,
    fog: false,
    depthWrite: false,
  }),
);
scene.add(stars);
const rim = new T.Group();
scene.add(rim);
let lastBiome = -1;
function decorate(i) {
  rim.clear();
  for (let j = 0; j < 18; j++) {
    const a = (j * 6.283) / 18,
      x = Math.sin(a) * 9.65,
      z = Math.cos(a) * 9.65;
    const h = 0.4 + (j % 4) * 0.22;
    if (i === 0 || i === 4) {
      shape(rim, pillar(0.7), wood, x, h * 0.5, z, 0.07, h, 0.07);
      shape(
        rim,
        i === 4 ? gem : rock,
        i === 4 ? 0x77ffdd : 0xff95ae,
        x,
        h,
        z,
        0.31,
        0.4,
        0.31,
      );
    } else if (i === 1) {
      shape(rim, pillar(0.9), 0x348e71, x, h / 2, z, 0.18, h, 0.18);
      shape(rim, rock, 0xffc65f, x, h, z, 0.15);
    } else {
      const spike = shape(
        rim,
        i === 2 ? gem : pillar(0.15),
        i === 2 ? 0x8aefff : 0x412641,
        x,
        0.25,
        z,
        0.32,
        h,
        0.32,
      );
      spike.rotation.z = 0.24;
      if (i === 3) shape(rim, gem, 0xff6430, x, h * 0.55, z, 0.14, 0.31, 0.14);
    }
  }
  lastBiome = i;
}
const glow = new T.PointLight(0xb466ff, 9, 9);
glow.position.set(0, 2, 0);
scene.add(glow);
const temp = new T.Color();
let clockTime = 0;
function sky(dt) {
  clockTime += dt;
  const i = state.book.styleId >= 0 ? state.book.styleId : biome();
  if (i !== lastBiome) decorate(i);
  const night = T.MathUtils.smoothstep(
    Math.cos((clockTime * Math.PI) / 48),
    -0.78,
    0.24,
  );
  stars.material.opacity = night * 0.95;
  stars.rotation.y = clockTime * 0.004;
  const top = temp
    .setHex(skyColors[i])
    .lerp(new T.Color(0x100c38), night)
    .getHexString();
  const bottom = temp
    .setHex(weather() === 1 ? 0x95b6e5 : weather() === 2 ? 0xffbb87 : 0xffd6c4)
    .lerp(new T.Color(0x58369f), night)
    .getHexString();
  document.body.style.background =
    "linear-gradient(#" + top + ",#" + bottom + ")";
  scene.fog.color.set("#" + bottom);
  light.color.setHex(0xffe1bd).lerp(temp.setHex(0xabb4ff), night);
  light.intensity = 2.25 - night * 1.05;
  ambient.color.setHex(0xfff4e0).lerp(temp.setHex(0xa49cff), night);
  ambient.intensity = 1.6 - night * 0.65;
  glow.intensity = night * 11;
  ground.material.color
    .setHex([0xc98763, 0xaba751, 0x84be64, 0x61b668, 0x52cb8c][stage()])
    .lerp(temp.setHex(soil[i]), 0.28 + 0.5 * night);
  foliage.forEach((m, j) => {
    m.color
      .setHex([0xe75277, 0xff7998, 0xffad9e, 0xff99ce][j])
      .lerp(temp.setHex(nightColors[i]), night);
    m.emissive.setHex(nightColors[i]);
    m.emissiveIntensity = night * (0.15 + j * 0.1);
  });
  for (const color of [
    gold,
    0xffef97,
    0xb462ff,
    0x8aefff,
    0x77ffdd,
    0xff6430,
    0xb985ff,
    0x35c7ff,
  ]) {
    const m = materials[color];
    if (m) {
      m.emissive.setHex(color);
      m.emissiveIntensity = night * 0.85;
    }
  }
}
