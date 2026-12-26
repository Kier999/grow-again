// Persistent records travel with the island save. Earlier saves have no timer.
const ledger = () => ({
  time: 0,
  badges: [],
  pip: 0,
  tutorial: 0,
  endless: false,
  volume: 24,
  low: false,
  silent: false,
  quests: 0,
});
function migrate() {
  state.book ??= {
    ...ledger(),
    tutorial: saved ? 5 : 0,
    endless: state.round > 10,
  };
  state.book.mastery ??= { visited: [false,false,false], storms: 0, events: [false,false,false], claimed: [false,false,false] };
  state.book.campaignClear ??= state.round > 10 || (state.book.completed || 0) >= 10 || (state.round === 10 && state.ended);
  state.jobs ??= [0, 0];
  state.tracked ??= 0;
  // v7 only saved the current run's quest stages, not earlier claims.
  state.book.blessings ??= [
    state.quest >= 2, state.quest >= 4,
    state.jobs[0] === 2, state.jobs[1] === 2,
  ];
  const b = state.book.blessings;
  if (b[1]) b[0] = true;
  if (b[0]) { state.quest = Math.max(2, state.quest); state.sparks = 3; }
  if (b[1]) state.quest = 4;
  for (let i = 0; i < 2; i++) if (b[i + 2]) state.jobs[i] = 2;
  if (state.tracked && state.jobs[state.tracked - 1] === 2) state.tracked = 0;
}
const blessings = [
  "Lantern heart · ×1.25 all growth",
  "Living spring · ×1.5 water yield",
  "Dawn keeper · ×1.5 sun yield",
  "Harmony vow · ×1.25 balanced growth",
];
function claimBlessing(i) {
  if (state.book.blessings[i]) return;
  state.book.blessings[i] = true;
  celebrate("Permanent blessing · " + blessings[i]);
}
migrate();
const music = new Audio("grove.mp3");
music.loop = true;
function preferences() {
  const m = state.book;
  muted = m.silent;
  $("sound").textContent = muted ? "Sound off" : "Sound on";
  music.volume = m.volume / 100;
  if (muted || !m.volume) music.pause();
  else if (started) music.play().catch(() => {});
  renderer.shadowMap.enabled = !m.low;
  renderer.setPixelRatio(m.low ? 0.8 : Math.min(devicePixelRatio, 1.6));
  stars.visible = !m.low;
}
function full() {
  (document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => say("Try F11 for fullscreen"));
}
function settings() {
  const m = state.book;
  popup(`<section><h2>Guardian</h2><div id="display"></div><button class="${!m.female ? "gold" : ""}" onclick="state.book.female=false;save();settings()">Male</button><button class="${m.female ? "gold" : ""}" onclick="state.book.female=true;save();settings()">Female</button></section><section><h2>Settings</h2><p><label>Music volume <input type="range" min="0" max="100" value="${m.volume}" oninput="state.book.volume=+this.value;music.volume=this.value/100" onchange="preferences();save()"></label></p>
 <button onclick="toggleSound();settings()">Sound · ${muted ? "Off" : "On"}</button>
 <button onclick="state.book.low=!state.book.low;preferences();save();settings()">Graphics · ${m.low ? "Low" : "High"}</button>
 <button onclick="full()">Fullscreen</button>
 <p><button onclick="if(save())this.textContent='Saved ✓';else this.textContent='Storage unavailable'">Save now</button>
 <button onclick="exportSave()">Export save</button>
 <button onclick="$('backupFile').click()">Import save</button>
 <input hidden id="backupFile" type="file" accept=".json" onchange="importSave(this.files[0]);this.value=''">
 <button onclick="confirmReset()">Reset all</button></p>
 <button onclick="state.book.tutorial=0;play()">Replay tutorial</button>
 <button onclick="menu()">Back</button></section>`);
  modal.className = "studio";
  preview(hero, true);
}
function confirmReset() {
  popup(
    '<h2>Erase this journey?</h2><p>This replaces your local island, gifts, blessings, achievements and records with a fresh Run 1.</p><button onclick="settings()">Cancel</button><button onclick="resetGame(fresh(),true)">Erase and restart</button>',
  );
}
const milestones = [
  "First harvest",
  "Village builder",
  "Crystal keeper",
  "Helping hand",
  "Pip’s partner",
  "Beyond the bridge",
  "Ten skies",
];
function record() {
  const m = state.book;
  [
    state.life > 0,
    state.levels.slice(0, 3).every(Boolean),
    count() === 3,
    state.quest >= 2 || state.jobs.includes(2),
    m.pip > 0,
    state.round >= 2,
    (state.round >= 10 && state.ended) || state.round > 10,
  ].forEach((won, i) => {
    if (won && !m.badges.includes(i)) {
      m.badges.push(i);
      celebrate("Achievement · " + milestones[i]);
    }
  });
}
function stats() {
  const m = state.book;
  popup(`<small>RECORDS</small><h2>${Math.max(state.book.completed || 0, state.round - 1 + Number(state.ended))} Rebirths</h2>
 <p>${Math.floor(m.time / 60)} min ${Math.floor(m.time % 60)} sec played since v5 · Pip level ${m.pip}</p>
 <b>Achievements · ${m.badges.length}/7</b>
 <p>${milestones.map((n, i) => (m.badges.includes(i) ? "✓ " : "○ ") + n + " — " + ["grow the tree", "build three producers", "pass three trials", "help a spirit", "train Pip", "reach Run 2", "complete Run 10"][i]).join("<br>")}</p><button onclick="menu()">Back</button>`);
}
function credits() {
  popup(
    '<small>GROW AGAIN · V10</small><h2>Kier Villacura</h2><p>ITE 18 · Individual project<br>Game direction and playtesting</p><p>Code, design and documentation assistance · ChatGPT<br>Music · OpenAI Sound<br>3D rendering · Three.js r160 (MIT)</p><button onclick="menu()">Back</button>',
  );
}
function finale(replay = false) {
  const b = state.book;
  const pending = state.round === 10 && state.ended && unlocked();
  popup(`<div class="ending-art"><div class="ending-crown">✧</div><small>GROW AGAIN · CAMPAIGN COMPLETE</small><h2>The sky takes root</h2><p>From one seed, ten forests now shine above the clouds.</p></div>
    <p>Tala lights the final lantern. Lumi and Sol tend the gardens, and Pip watches the first flock fly home. Your guardian has become a keeper of the skies.</p>
    <div class="ending-stats"><div><strong>10/10</strong>Rebirths</div><div><strong>${b.blessings.filter(Boolean).length + b.mastery.claimed.filter(Boolean).length}/7</strong>Blessings</div><div><strong>${b.badges.length}/7</strong>Achievements</div></div>
    <p>Journey time: ${Math.floor(b.time / 60)} min ${Math.floor(b.time % 60)} sec recorded. Your progress is saved.</p>
    <button onclick="menu()">Return to menu</button>
    ${pending ? '<button class="gold" onclick="state.book.endless=true;finish()">Enter endless mode</button>' : '<button class="gold" onclick="play()">Continue journey</button>'}`);
  modal.className = "epilogue";
}
function train() {
  const m = state.book,
    n = 20 + m.pip * 12;
  if (m.pip < 3 && Math.min(state.water, state.sun) >= n) {
    state.water -= n;
    state.sun -= n;
    m.pip++;
    refresh();
  }
  journal();
}
function journal() {
  const m = state.book,
    n = 20 + m.pip * 12;
  const rows = [
    "Tala · Light the way",
    "Tala · Deliver 15 water",
    "Lumi · Restore a level 2 well",
    "Sol · Bring 24 sunlight",
  ];
  const done = m.blessings;
  popup(`<small>JOURNAL · ${done.filter(Boolean).length + m.mastery.claimed.filter(Boolean).length}/7 BLESSINGS</small><h2>Permanent blessings</h2><nav class="quest-tabs"><button class="gold" onclick="journal()">Spirit quests</button><button onclick="masteryJournal()">Mastery · ${m.mastery.claimed.filter(Boolean).length}/3</button><button onclick="bonusPanel()">Multipliers</button></nav><p>Complete each quest once. Rewards stack with pets, events and Rebirth gifts and stay with you on every island.</p>
 ${rows.map((name, i) => `<p>${name}<br><span style="color:#a6ffe1">${blessings[i]}</span><br><b>${done[i] ? "✓ Claimed forever" : i === 0 && state.quest === 1 ? state.sparks + "/3 lit" : i === 1 && state.quest < 2 ? "Help Tala first" : i > 1 && state.round < i ? "Run " + i : i > 1 && state.jobs[i - 2] === 1 ? (i === 2 ? Math.min(2, state.levels[0]) + "/2 levels" : Math.min(24, state.sun) + "/24 sun") : "Speak with spirit"}</b> ${!done[i] && state.round >= i ? '<button onclick="state.tracked=' + Math.max(0, i - 1) + ';modal.close();save()">Track</button>' : ""}</p>`).join("")}
 <b>Pip · Level ${m.pip}/3</b><p>+1 of each supply every 3 seconds per level. Permanent.</p>
 ${m.pip < 3 ? "<button " + (Math.min(state.water, state.sun) < n ? "disabled" : "") + ' onclick="train()">Train · ' + n + " of each</button>" : ""}
 <button onclick="modal.close()">Close</button>`);
}
function lesson(action) {
  const m = state.book;
  if (
    action &&
    ["water", "sun", "feed", "walk", "journal"][m.tutorial] === action
  )
    m.tutorial++;
  $("lesson").hidden = !started || m.tutorial >= 5;
  if (!$("lesson").hidden)
    $("tip").textContent =
      m.tutorial +
      1 +
      "/5 · " +
      [
        "Press 1 to gather water",
        "Press 2 to catch sunlight",
        "Press Space to feed the tree",
        "Move with WASD",
        "Press J for quests and Pip",
      ][m.tutorial];
}
addEventListener("pagehide", () => {
  if (started) save();
});
