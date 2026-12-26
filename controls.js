const modal = $("menu"),
  hud = $("hud"),
  canvas = $("view");
let started = false,
  third = false,
  walking = false,
  angle = 0,
  elevation = 0.73,
  distance = 27,
  yaw = 0,
  pitch = 0;
const player = new T.Vector3(0, 1.62, 7),
  keys = new Set();
let muted = false,
  audioContext;
function toggleSound() {
  state.book.silent = !muted;
  soundtrack();
  preferences();
  save();
  $("sound").textContent = muted ? "Sound off" : "Sound on";
  tone(450);
}
function tone(hz) {
  if (muted || !window.AudioContext) return;
  audioContext ??= new AudioContext();
  let a = audioContext,
    o = a.createOscillator(),
    g = a.createGain();
  o.frequency.value = hz;
  g.gain.setValueAtTime(0.04, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + 0.19);
  o.connect(g).connect(a.destination);
  o.start();
  o.stop(a.currentTime + 0.2);
}
let timeout;
function say(message) {
  $("notice").textContent = message;
  clearTimeout(timeout);
  timeout = setTimeout(() => ($("notice").textContent = ""), 2500);
}
function popup(content, intro = false) {
  keys.clear();
  modal.className = intro ? "intro" : "";
  modal.innerHTML = content;
  if (!modal.open) modal.showModal();
}
function menu() {
  popup(
    `<h1 aria-label="Grow Again">Gr<span class="bud">o</span>w <em>Again</em></h1>
 <button class="gold start" onclick="play()">${started ? "Resume" : saved ? "Continue" : "Begin journey"}</button><div class="choices"><button onclick="help()">How to play</button><button onclick="settings()">Settings</button><button onclick="stats()">Records</button><button onclick="credits()">Credits</button>${state.book.campaignClear ? '<button onclick="finale(true)">Campaign ending</button>' : ""}</div>${saved || started ? '<button onclick="restart()">Retry run</button>' : ""}`,
    true,
  );
}
function play() {
  started = true;
  soundtrack();
  preferences();
  lesson();
  modal.close();
  hud.hidden = false;
  refresh();
  if (state.ended) finish();
}
function restart() {
  popup(
    '<h2>Start over?</h2><p>Restart this run with your permanent gifts and quest blessings intact.</p><button onclick="menu()">Cancel</button><button onclick="resetGame()">Start over</button>',
  );
}
function resetGame(next = fresh(state.round, state.perks), erase = false) {
  next.book = erase ? ledger() : state.book;
  state = next;
  migrate();
  resetWildlife();
  eventTime = 0;
  elapsed = 0;
  say("");
  $("reward").hidden=true; facing=hero.rotation.y=0; gait=0;
  third = false;
  walking = false;
  angle = yaw = pitch = 0;
  elevation = 0.73;
  distance = 27;
  player.set(0, 1.62, 7);
  rebuild();
  play();
}
function help(tab = 0) {
  const titles = [
    "Start here",
    "Controls",
    "Crystals",
    "Weather",
    "Rebirth",
    "Quests",
  ];
  const pages = [
    `<h2>Grow your island</h2><p>Press <b>1</b> for water and <b>2</b> for sunlight. Collect as often as you like up to your storage limit.</p><p>Press <b>B</b> to build a Dew well and Sun sail. Both produce supplies every 3 seconds.</p><p>Press <b>Space</b> to spend 3 of each. Balanced supplies (gap ≤ ${tolerance()}) give ×4 base growth. A near balance (gap ≤ ${tolerance()+6}) gives ×2. Larger gaps give ×1. Each feed costs the same. Quest blessings, pets, events and Roots gifts improve those yields. Press F to convert excess supply at a 2:1 rate. Unlock the automatic Root garden at 36 growth.</p>`,
    `<h2>Move and build</h2><p><b>C</b> switches views. Drag or use arrows to look around. Scroll to zoom overhead. Walk with <b>W A S D</b> in all views. J opens spirit and mastery quests. M lists multiplier calculations. P opens cats and island styles.</p><p><b>B</b> opens all buildings in any view. <b>3</b> changes production priority. <b>F</b> equalizes supplies by exchanging two excess units for one missing unit. <b>Shift + 1</b> discards three water. <b>Shift + 2</b> discards three sun.</p><p><b>G</b> opens this guide. Esc closes it during play.</p>`,
    `<h2>Three crystal trials</h2><p>Growth pauses at each quarter. Walk with WASD, follow the arrow and press <b>E</b> within two metres of the gold crystal.</p><p><b>Rain</b> needs ${fee()} water and at least 6 more water than sun. <b>Dawn</b> needs ${fee()} sun and at least 6 more sun than water.</p><p><b>Mirror</b> needs ${fee()} of both with a gap of 2 or less. Follow the live hint on the left.</p>`,
    `<h2>Manage production</h2><p>Every 3 seconds the well and sail normally produce 2 per level. Press <b>3</b> to cycle through even, water or sun priority. The favored building makes 3 per level and the other makes 1.</p><p>Rain drains sunlight. Heat drains water. The left panel shows the loss. Pause the garden to save supplies.</p><p>Dunes intensify heat, frost intensifies rain and Ember Ridge intensifies both. Night changes the lighting only.</p>`,
    `<h2>Charge the Seed arch</h2><p>Pass three trials, upgrade the well, sail and garden to level ${Math.min(3, state.round)}, build the arch and reach ${target()} growth.</p><p>Maintain at least <b>${reserve()} of each</b> with a gap of at most <b>${tolerance()}</b> for ${holdGoal()} successful cycles. A missed cycle removes one point. Then release seeds.</p><p>Your gifts give +${state.perks[0]} per pickup, +${10 * state.perks[1]} storage and +${state.perks[2]} balanced growth. Pick another gift after each run.</p>`,
    `<h2>Meet Tala</h2><p>Press C for third person, again for first person and again for overhead. Pip follows you. Use WASD and follow the gold directions at the right.</p><p>Press E near Tala or a marked lantern. Enter accepts a quest or collects its reward. Four spirit quests and three mastery challenges grant permanent blessings once each. Spirit quests give: ×1.25 growth, ×1.5 water, ×1.5 sun and ×1.25 balanced growth. Press J to view your blessings and track quests. Claimed blessings carry through Rebirth and Retry run. Bonuses multiply and yields round to whole numbers. Pip’s flat gain stays unchanged.</p><p>U opens buildings. Use arrows to choose, U to inspect and U again to buy. The Root garden spends 3 water and 3 sun per automatic feed. Each level adds another feed’s worth of growth at the same cost.</p>`,
  ];
  popup(
    `<div class="guidebar"><small>GROW AGAIN　 /　 GUIDE</small><button onclick="started?play():menu()">Close guide</button></div><nav>${titles.map((t, i) => '<button class="' + (i === tab ? "gold" : "") + '" onclick="help(' + i + ')">' + t + "</button>").join("")}</nav><article>${pages[tab]}</article>`,
  );
  modal.className = "guide";
  modal.scrollTop = 0;
}
modal.oncancel = (e) => {
  e.preventDefault();
  if (started && !state.ended) play();
  else menu();
};
function buildings() {
  if (!started || modal.open) return;
  popup(`<small>GROW AGAIN</small><h2>Buildings</h2>
 <p>↑ ↓ select · U or Enter to view and confirm</p><p>Water ${state.water}　 Sun ${state.sun}</p>
 ${names.map((name, i) => `<button class="choice" style="display:block;width:100%;text-align:left" onclick="inspect(${i})">${name} · ${state.levels[i] ? "Level " + state.levels[i] : "Empty plot"}</button>`).join("")}
 <button onclick="modal.close()">Close</button>`);
  modal.querySelector(".choice").focus();
}
function inspect(i) {
  if (!started) return;
  const price = cost(i),
    block = reason(i);
  popup(
    "<small>BUILDING　 /　 " +
      (state.levels[i] ? "LEVEL " + state.levels[i] : "EMPTY PLOT") +
      "</small><h2>" +
      names[i] +
      "</h2><p>" +
      effects[i] +
      "</p><p>" +
      (block === "Fully built"
        ? block
        : "Cost　 " +
          price +
          " water + " +
          price +
          " sunlight<br>U or Enter to confirm<br>" +
          block) +
      "</p>" +
      (block
        ? ""
        : '<button class="gold" data-buy onclick="build(' +
          i +
          ');modal.close()">' +
          (state.levels[i] ? "Upgrade" : "Build") +
          "</button>") +
      '<button onclick="modal.close()">Back</button>',
  );
}
function finish() {
  if (!unlocked()) return;
  state.ended = true;
  state.book.completed = Math.max(state.book.completed || 0, state.round);
  if (state.round >= 10) state.book.campaignClear = true;
  record();
  save();
  if (state.round === 10 && !state.book.endless) return finale();
  save();
  popup(`<small>RUN ${state.round}　 /　 ISLAND RESTORED</small><h2>${ending()}</h2>
 <p>Choose one permanent gift to start run ${state.round + 1}. Your tree and buildings reset. Your gifts stack. Next target · ${target() + 120} growth.</p>
 <button onclick="rebirth(0)">Harvest · +1 per collection</button>
 <button onclick="rebirth(1)">Reservoir · +10 storage each</button>
 <button onclick="rebirth(2)">Roots · +1 balanced growth</button>
 <button onclick="state.ended=false;modal.close();save()">Keep exploring</button>`);
}
function rebirth(i) {
  if (!state.ended || !unlocked()) return;
  const perks = state.perks.slice();
  perks[i]++;
  resetGame(fresh(state.round + 1, perks));
  say(gifts[i] + " gained · Run " + state.round);
}
function offer() {
  const i = current();
  if (i < 0 || state.life < limit()) return;
  const [x, z] = crystals[i];
  if (Math.hypot(player.x - x, player.z - z) > 2)
    return say("Move closer to the gold crystal");
  if (!ready()) return say(task());
  if (i !== 1) state.water -= fee();
  if (i !== 0) state.sun -= fee();
  state.found[i] = true;
  rebuild();
  refresh();
  tone(930);
  say(trials[i] + " restored · Growth resumed");
}
const violetCrystal = jewels[0].children[0].material,
  goldCrystal = violetCrystal.clone();
goldCrystal.color.setHex(0xffcc16);
goldCrystal.emissive.setHex(0x996000);
const pins = plots.map((_, i) => {
  const b = document.createElement("button");
  b.className = "pin";
  b.onclick = () => inspect(i);
  $("markers").append(b);
  return b;
});
const launch = document.createElement("button");
launch.className = "gold";
launch.textContent = "Release seeds";
launch.onclick = release;
$("sound").before(launch);
function refresh() {
  soundtrack();
  if (state.life >= target() || state.round > 1) state.book.styles = true;
  hud.classList.toggle("middle", !!state.book.mid);
  const compact=innerWidth<=760;
  const folded=compact ? (state.book.mobileFold ?? true) : !!state.book.fold;
  hud.classList.toggle("fold", folded);
  record();
  lesson();
  let s = state,
    found = s.found.filter(Boolean).length;
  $("progress").innerHTML =
    `<small>RUN ${s.round} · ${biomes[biome()].toUpperCase()}</small><br>Growth <b>${s.life} / ${target()}</b><meter min="0" max="${target()}" value="${s.life}"></meter><button onclick="state.book.mid=!state.book.mid;refresh()">${state.book.mid ? "Move left" : "Center"}</button><button class="bonus-button" onclick="bonusPanel()">M · Bonuses</button>`;

  $("compass").hidden = true;
  $("stats").innerHTML =
    "<span>Water <strong>" +
    s.water +
    "</strong></span><span>Sun <strong>" +
    s.sun +
    "</strong></span><span>Crystals <strong>" +
    found +
    "/3</strong></span>";
  $("swap").textContent = third
    ? "C　First person"
    : walking
      ? "C　Overhead"
      : "C　Third person";
  launch.hidden = !unlocked();
  const active = current() >= 0 && s.life >= limit();
  const required = Math.min(3, s.round);
  const goal =
    finalPhase() && !unlocked()
      ? `<b>Arch ${s.hold}/${holdGoal()}</b> · Keep ${reserve()}+ each, gap ≤ ${tolerance()}.`
      : active
        ? `<b>${trials[current()]} trial</b><br>${task()}<br><b>${trialHint()}</b><br>${walking ? "E at gold crystal. Shift + 1 or 2 drains 3." : "Walk to gold · E to offer"}`
        : count() < 3
          ? `${trials[current()]} trial at ${limit()} growth`
          : !s.levels[3]
            ? `Level ${required} buildings required. Build the Seed arch.`
            : s.life < target()
              ? "Finish growing the tree."
              : "Release seeds when ready.";
  const drain = lossRate();
  $("status").innerHTML =
    `<button id="fold" onclick="state.book.${compact?"mobileFold":"fold"}=${!folded};refresh()">${folded ? "▸ Show quests" : "▾ Hide quests"}</button><div id="details"><div class="balance-card"><b class="balance-${balanceFactor()}">${balanced() ? "Balanced ×4" : balanceFactor() === 2 ? "Near balance ×2" : "Low " + (s.water < s.sun ? "water" : "sun") + " ×1"}</b><br><small>Gap ${gap()} · Aim ≤ ${tolerance()}</small><br><strong>${s.life >= limit() ? "Growth paused" : Math.min(s.water,s.sun) < 3 ? "Need 3 of each" : "+" + Math.min(limit()-s.life,growthYield()) + " growth / feed"}</strong>${s.levels[2] && s.life<limit() ? '<br><small>Garden · ' + (s.paused ? "paused" : Math.min(limit()-s.life,growthYield(true)) + " potential growth / cycle") + '</small>' : ""}<br><button ${gap() < 3 ? "disabled" : ""} onclick="equalize()" title="Exchange 2 excess supply for 1 of the other">F · Equalize</button><small class="balance-tip">2 excess → 1 missing</small></div>
 <p>${goal}</p><hr style="opacity:.2">
 ${skies[weather()]} · ${(6 - (s.ticks % 6)) * 3}s<br>${["No drain", "−" + drain + " sun per cycle", "−" + drain + " water per cycle"][weather()]}
 <p><button onclick="buildings()">B · Buildings</button></p> <p><button onclick="focusNext()">3 · ${["Even", "Water", "Sun"][s.focus]} priority</button></p>
 ${s.levels[2] ? '<button onclick="state.paused=!state.paused;refresh()">' + (s.paused ? "Resume garden" : "Pause garden") + "</button>" : ""}</div>`;
  jewels.forEach((j, i) => {
    j.children[0].material =
      active && i === current() ? goldCrystal : violetCrystal;
  });
  pins.forEach(
    (b, i) =>
      (b.textContent = names[i] + (s.levels[i] ? " · " + s.levels[i] : " ＋")),
  );
  save();
}
function swap() {
  if (!walking) {
    walking = true;
    third = true;
    pitch = 0;
  } else if (third) {
    third = false;
    pitch = 0;
  } else walking = false;
  refresh();
}
$("swap").onclick = swap;
onkeydown = (e) => {
  if (film) {
    if (e.code === "Escape") endFilm();
    return;
  }
  if (modal.open) {
    if (e.repeat) return;
    if (e.code === "KeyM" && modal.classList.contains("bonus-dialog")) return modal.close();
    if (e.code === "KeyU" && modal.querySelector("button.gold[data-buy]"))
      modal.querySelector("[data-buy]").click();
    else if (modal.querySelector(".choice")) {
      const choices = [...modal.querySelectorAll(".choice")];
      let index = choices.indexOf(document.activeElement);
      if (["ArrowDown", "ArrowUp"].includes(e.code)) {
        e.preventDefault();
        choices[(index + (e.code === "ArrowDown" ? 1 : 3)) % 4].focus();
      }
      if (e.code === "KeyU" && index >= 0) choices[index].click();
      if (/^Digit[1-4]$/.test(e.code)) choices[Number(e.key) - 1]?.click();
    }
    return;
  }
  if (!started) return;
  if (
    ["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(
      e.code,
    )
  )
    e.preventDefault();
  keys.add(e.code);
  if (e.repeat) return;
  if (e.code === "KeyJ") {
    lesson("journal");
    journal();
  }
  if (e.code === "KeyP") collection();
  if (e.code === "KeyM") bonusPanel();
  if (e.code === "KeyG") help();
  if (e.code === "Digit3") focusNext();
  if (e.code === "KeyB") buildings();
  if (e.code === "KeyE") interact();
  if (e.code === "KeyU") buildings();
  if (e.code === "KeyC") swap();
  if (e.code === "KeyF") equalize();
  if (e.code === "Space") grow();
  if (e.shiftKey && ["Digit1", "Digit2"].includes(e.code)) {
    const key = e.code === "Digit1" ? "water" : "sun";
    state[key] = Math.max(0, state[key] - 3);
    refresh();
    return;
  }
  if (e.code === "Digit1") gather("water");
  if (e.code === "Digit2") gather("sun");
  if (e.code === "Escape") menu();
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => keys.clear();
const clamp = T.MathUtils.clamp;
function turn(dx, dy) {
  if (walking) {
    yaw -= dx * 0.005;
    pitch = clamp(pitch - dy * 0.005, -1.3, 1.3);
  } else {
    angle -= dx * 0.006;
    elevation = clamp(elevation + dy * 0.005, 0.23, 1.48);
  }
}
canvas.onpointerdown = (e) => canvas.setPointerCapture(e.pointerId);
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) turn(e.movementX, e.movementY);
};
canvas.onwheel = (e) => {
  if (!walking) distance = clamp(distance + e.deltaY * 0.015, 13, 36);
};
function move(dt) {
  const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  turn(
    axis("ArrowRight", "ArrowLeft") * dt * 270,
    axis("ArrowDown", "ArrowUp") * dt * 220,
  );
  if (!walking) {
    const r = distance * Math.cos(elevation);
    camera.position.set(
      Math.sin(angle) * r,
      distance * Math.sin(elevation) + 1.3,
      Math.cos(angle) * r,
    );
    camera.lookAt(0, 1.3, 0);
  }
  let step = new T.Vector3(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
    .normalize()
    .multiplyScalar(4 * dt);
  step.applyAxisAngle(new T.Vector3(0, 1, 0), walking ? yaw : angle);
  const next = player.clone().add(step),
    { x, z } = next;
  if (
    walkable(x, z) &&
    Math.hypot(x, z) > 0.95 &&
    !plots.some(([a, b], i) => Math.hypot(x - a, z - b) < 1.25)
  ) {
    player.copy(next);
    if (step.lengthSq()) facing = Math.atan2(-step.x, -step.z);
  } else step.set(0, 0, 0);
  if (step.lengthSq()) { lesson("walk"); masteryWalk(); }
  if (third || !walking) walkCamera(dt, step);
  else {
    camera.position.copy(player);
    camera.rotation.set(pitch, yaw, 0, "YXZ");
  }
  const i = current();
  if (i >= 0 && state.life >= limit()) {
    const dx = crystals[i][0] - player.x,
      dz = crystals[i][1] - player.z;
    const a = Math.atan2(dx, -dz) + (walking ? yaw : angle),
      dist = Math.hypot(dx, dz);
    const direction = ["↑", "↗", "→", "↘", "↓", "↙", "←", "↖"][
      ((Math.round((a * 4) / Math.PI) % 8) + 8) % 8
    ];
    $("compass").hidden = false;
    $("compass").textContent =
      dist <= 2
        ? ready()
          ? "E · Make offering"
          : "Adjust supplies"
        : direction + "  " + trials[i] + " · " + dist.toFixed(1) + " m";
  }
}
// Attach clickable labels to the screen projection of each 3D plot.
function project() {
  camera.updateMatrixWorld();
  plots.forEach(([x, z], i) => {
    const p = new T.Vector3(x, state.levels[i] ? 3.25 : 0.55, z).project(
      camera,
    );
    let b = pins[i];
    b.hidden =
      p.z > 1 || p.z < -1 || Math.abs(p.x) > 0.91 || Math.abs(p.y) > 0.78;
    b.style.left = (p.x + 1) * 50 + "%";
    b.style.top = (1 - p.y) * 50 + "%";
  });
}
let last = 0,
  elapsed = 0, lastRender = 0;
function frame(ms) {
  if (document.hidden) { last = ms; requestAnimationFrame(frame); return; }
  const dt = Math.min(0.1, (ms - last) / 1000);
  const previous = last;
  last = ms;
  const title = modal.open && modal.classList.contains("intro");
  if (film) cinema(ms);
  else if (!started || title) {
    const a = 0.3 + Math.sin(ms * 0.00022) * 0.52;
    camera.position.set(
      13 * Math.sin(a),
      5.3 + Math.sin(ms * 0.0004) * 0.6,
      13 * Math.cos(a),
    );
    camera.lookAt(-3, 1.65, 1);
  } else if (!modal.open) {
    if (!document.hidden)
      state.book.time += Math.min(0.75, (ms - previous) / 1000);
    elapsed += dt;
    if (elapsed >= 3) {
      elapsed -= 3;
      cycle();
    }
    move(dt);
    project();
  }
  jewels.forEach((j, i) => {
    j.rotation.y = ms * 0.001;
    j.position.y = 1.1 + 0.2 * Math.sin(ms * 0.002 + i);
  });
  halo.rotation.y = ms * 0.00035;
  dust.forEach((m, i) => {
    m.position.y = (m.position.y + dt * (0.22 + (i % 4) * 0.08)) % 6;
  });
  sky(modal.open ? 0 : dt);
  animateBloom(clockTime);
  friends(dt);
  animateGuardian(clockTime,modal.open || film ? 0 : dt);
  drawPreview(ms / 1000);
  if (!film) wild(modal.open ? 0 : dt);
  roam(modal.open || film ? 0 : dt);
  highlight();
  // Low graphics reduces background redraws; previews stay responsive.
  if (!state.book.low || ms - lastRender >= 32 || film) {
    renderer.render(scene, camera);
    lastRender = ms;
  }
  requestAnimationFrame(frame);
}
preferences();
menu();
requestAnimationFrame(frame);

matchMedia("(max-width:760px)").addEventListener("change",()=>{if(started)refresh()});
