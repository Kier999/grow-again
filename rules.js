// Keep v1 intact. Import its progress once when no Grow Again save exists.
const saveKey = "grow.again.v2";
function fresh(round = 1, perks = [0, 0, 0]) {
  return {
    round,
    perks,
    water: 8,
    sun: 8,
    life: 0,
    levels: [0, 0, 0, 0],
    found: [false, false, false],
    ended: false,
    ticks: 0,
    quest: 0,
    sparks: 0,
    focus: 0,
    hold: 0,
    paused: false,
  };
}
let state = fresh(),
  saved = false;
try {
  const data = JSON.parse(
    localStorage.getItem(saveKey) ||
      localStorage.getItem("island.restoration.v1"),
  );
  if (data?.levels?.length === 4 && data.found?.length === 3) {
    state = { ...fresh(), ...data };
    delete state.charges;
    saved = true;
    if (!data.round && data.life >= 240 && data.levels[3])
      state.life = target();
    if (data.hold === undefined && state.life >= target() && state.levels[3])
      state.hold = holdGoal();
  }
} catch {}
function save() {
  try {
    localStorage.setItem(saveKey, JSON.stringify(state));
    saved = true;
    return true;
  } catch {
    say("Saving unavailable. Keep this tab open.");
  }
}
const names = ["Dew well", "Sun sail", "Root garden", "Seed arch"];
const effects = [
  "Produces 2 water per level each cycle.",
  "Produces 2 sunlight per level each cycle.",
  "Spends 3 of each supply per cycle. Growth scales with garden level. Pause it to save supplies.",
  "Sends seeds to a new island. Finish growing to release them.",
];
const stages = [
  "Ember soil",
  "First leaves",
  "Wild bloom",
  "Cloud forest",
  "New dawn",
];
const gifts = ["Harvest", "Reservoir", "Roots"];
function target() {
  return 360 + 120 * (state.round - 1);
}
const capacity = () => 60 + 10 * state.perks[1];
const tolerance = () => Math.max(2, 6 - state.round);
const gap = () => Math.abs(state.sun - state.water);
const balanced = () => gap() <= tolerance();
// A small imbalance is still productive; exact harmony is best.
const balanceFactor = () => balanced() ? 4 : gap() <= tolerance() + 6 ? 2 : 1;
function blessingFactor(kind) {
  const b = state.book.blessings;
  if (kind === 0) return (b[1] ? 1.5 : 1) * (masteryClaimed(0) ? 1.1 : 1);
  if (kind === 1) return (b[2] ? 1.5 : 1) * (masteryClaimed(0) ? 1.1 : 1);
  return (b[0] ? 1.25 : 1) * (b[3] && balanced() ? 1.25 : 1) *
    (masteryClaimed(1) && balanced() ? 1.15 : 1);
}
function growthYield(auto = false) {
  return Math.round(
    (balanceFactor() + (balanced() ? state.perks[2] : 0)) *
    (auto ? state.levels[2] : 1) * multiplier(2) * blessingFactor(2)
  );
}
// Convert excess supply at a lossy 2:1 exchange. No resources are created.
function equalize() {
  const n = Math.floor(gap() / 3);
  if (!n) return say("Supplies are already close to equal.");
  const high = state.water > state.sun ? "water" : "sun";
  const low = high === "water" ? "sun" : "water";
  state[high] -= 2 * n;
  state[low] += n;
  refresh();
  say("Balanced · −" + (2 * n) + " " + high + ", +" + n + " " + low);
  tone(620);
}
const stage = () =>
  [0.1, 0.35, 0.7, 1].filter((f) => state.life >= Math.round(target() * f))
    .length;
const weather = () => Math.floor(state.ticks / 6) % 3;
const skies = ["Clear", "Rain", "Heat"];
const supply = () => 4 + state.perks[0];
const fee = () => Math.min(45, 12 + 3 * (state.round - 1) + Math.min(4, Math.max(0,state.round-4)));
const count = () => state.found.filter(Boolean).length;
const trials = ["Rain", "Dawn", "Mirror"];
// Each run changes the order. A locked crystal stops production of growth only.
function current() {
  for (let j = 0; j < 3; j++) {
    const i = (state.round - 1 + j) % 3;
    if (!state.found[i]) return i;
  }
  return -1;
}
const limit = () => Math.round((target() * (count() + 1)) / 4);
function task() {
  const n = fee();
  return [
    "Offer " + n + " water. Water must exceed sun by 6 or more.",
    "Offer " + n + " sun. Sun must exceed water by 6 or more.",
    "Offer " + n + " of each. Keep the gap at 2 or less.",
  ][current()];
}
function ready() {
  const { water: w, sun: s } = state;
  return [
    w >= fee() && w - s >= 6,
    s >= fee() && s - w >= 6,
    Math.min(w, s) >= fee() && Math.abs(w - s) <= 2,
  ][current()];
}
// Shared by the simulation and the multiplier inspector.
function pickupYield(kind) {
  return Math.round(supply() * multiplier(kind) * blessingFactor(kind));
}
function priorityYield(kind) {
  return state.focus === 0 ? 2 : state.focus === kind + 1 ? 3 : 1;
}
function productionYield(kind) {
  return Math.round(state.levels[kind] * priorityYield(kind) *
    multiplier(kind) * blessingFactor(kind));
}
function gather(key) {
  let amount = Math.min(
    capacity() - state[key],
    pickupYield(key === "water" ? 0 : 1),
  );
  state[key] += amount;
  if (amount > 0) masteryEvent(key === "water" ? 0 : 1);
  lesson(key);
  if(amount) floatGain("+"+amount+" "+key,key); else say("Storage full");
  tone(key === "sun" ? 660 : 440);
  refresh();
}
function grow(auto = false) {
  if (state.life >= limit()) {
    if (!auto)
      say(
        current() < 0
          ? "Tree fully grown"
          : "Complete the " + trials[current()] + " trial first",
      );
    return;
  }
  if (Math.min(state.water, state.sun) < 3) {
    if (!auto) say("Collect at least 3 water and 3 sunlight.");
    return;
  }
  const before = stage(),
    gain = Math.min(
      limit() - state.life,
      growthYield(auto),
    );
  state.water -= 3;
  state.sun -= 3;
  state.life += gain;
  floatGain("+"+gain+" growth","growth");
  if (!auto && gain > 0) masteryEvent(2);
  lesson("feed");
  if (stage() > before) rebuild();
  if (state.life === limit() && current() >= 0)
    say("Growth paused · " + trials[current()] + " crystal awake");

  if (!auto) { tone(520 + state.life); refresh(); }
}
function cycle() {
  state.ticks++;
  if (state.ticks % 12 === 0) surprise();
  for (let i = 0; i < 2; i++) {
    const key = i ? "sun" : "water";
    const loss = weather() === 2 - i ? lossRate() : 0;
    state[key] = Math.max(
      0,
      Math.min(
        capacity(),
        state[key] +
          state.book.pip +
          productionYield(i) -
          loss,
      ),
    );
  }
  masteryWeather();
  if (finalPhase() && !unlocked()) {
    const stable = balanced() && Math.min(state.water, state.sun) >= reserve();
    state.hold = stable ? state.hold + 1 : Math.max(0, state.hold - 1);
    if (unlocked()) say("Arch charged · Release seeds");
  }
  if (!state.paused && state.levels[2] && state.life < limit()) grow(true);
  refresh();
}
function cost(i) {
  return (
    (i === 3 ? 24 : 8 + state.levels[i] * 7) +
    Math.min(24, 2 * (state.round - 1))
  );
}
function reason(i) {
  if (state.levels[i] >= (i === 3 ? 1 : 3)) return "Fully built";
  if (i === 2 && state.life < 36) return "Reach 36 growth";
  if (i === 3 && count() < 3) return "Complete all three trials";
  if (
    i === 3 &&
    state.levels.slice(0, 3).some((v) => v < Math.min(3, state.round))
  )
    return "Raise all three buildings to level " + Math.min(3, state.round);
  if (Math.min(state.water, state.sun) < cost(i))
    return "Gather more water and sunlight";
  return "";
}
function build(i) {
  if (reason(i)) return;
  state.water -= cost(i);
  state.sun -= cost(i);
  state.levels[i]++;
  rebuild();
  refresh();
  buildBurst(i);
  tone(840);
}
function ending() {
  return !balanced()
    ? "Fragile rebirth"
    : state.levels.slice(0, 3).every((n) => n === 3)
      ? "Eternal guardian"
      : "Perfect rebirth";
}

// The arch needs a sustained reserve before it opens.
const biomes = [
  "Petal Grove",
  "Amber Dunes",
  "Frost Reach",
  "Ember Ridge",
  "Moon Garden",
];
function biome() {
  return (state.round - 1) % 5;
}
function lossRate() {
  return (
    Math.min(8, state.round + 2) +
    Number(
      (biome() === 1 && weather() === 2) ||
        (biome() === 2 && weather() === 1) ||
        biome() === 3,
    )
  );
}
function holdGoal() {
  return Math.min(8, state.round + 3);
}
function reserve() {
  return Math.min(42, 16 + state.round * 2);
}
function finalPhase() {
  return state.levels[3] && state.life >= target();
}
function unlocked() {
  return finalPhase() && state.hold >= holdGoal();
}
function focusNext() {
  state.focus = (state.focus + 1) % 3;
  refresh();
}
function trialHint() {
  if (ready()) return "Offering ready";
  const w = state.water,
    s = state.sun,
    i = current();
  if (i === 2) {
    if (Math.min(w, s) < fee())
      return w <= s ? "Collect water · 1" : "Collect sun · 2";
    return "Equalize · F (or reduce excess with Shift)";
  }
  const high = i === 0 ? w : s;
  if (high === capacity())
    return i === 0 ? "Reduce sun · Shift + 2" : "Reduce water · Shift + 1";
  return i === 0 ? "Collect water · 1" : "Collect sun · 2";
}
