// Mastery progress follows the save across islands.
const masteryClaimed = i => state.book.mastery.claimed[i];
function masteryWalk() {
  const m = state.book.mastery;
  if (m.claimed[0]) return;
  [[1.6,6],[-13,0],[13,0]].forEach(([x,z],i)=>{
    if (!m.visited[i] && state.round > i && near(x,z)<=2) {
      m.visited[i]=true;
      save();
      say("Bridge walker · "+m.visited.filter(Boolean).length+"/3 · J");
    }
  });
}
function masteryWeather() {
  const m=state.book.mastery;
  if (weather() && balanced() && Math.min(state.water,state.sun)>=15 && m.storms<8) {
    if (++m.storms===8) say("Storm keeper ready · J → Mastery");
  }
}
function masteryEvent(kind) {
  if (eventFactor(kind)>1) state.book.mastery.events[kind]=true;
}
function challenges() {
  const m=state.book.mastery;
  const marks=(arr,names)=>arr.map((v,i)=>(v?"✓ ":"○ ")+names[i]).join(" · ");
  return [
    ["Bridge walker","Walk within 2 m of each spirit. The bridges open on runs 2 and 3.",marks(m.visited,["Tala","Lumi","Sol"]),m.visited.filter(Boolean).length,3,"×1.1 water and sun yields"],
    ["Storm keeper","Finish 8 rain or heat cycles balanced with at least 15 of each supply after weather losses.","Progress carries across storms.",m.storms,8,"×1.15 balanced growth"],
    ["Sky chaser","Gather water during magic rain, catch sun during a grove blessing and manually feed during a meteor shower. Each action must produce a gain.",marks(m.events,["Water","Sun","Growth"]),m.events.filter(Boolean).length,3,"Events improve from ×2 to ×2.5"]
  ];
}
function claimMastery(i) {
  const row=challenges()[i];
  if (!row || masteryClaimed(i) || row[3]<row[4]) return;
  state.book.mastery.claimed[i]=true;
  refresh();
  modal.close();
  celebrate(row[0]+" · "+row[5]);
  tone(810);
}
function masteryJournal() {
  popup(`<small>JOURNAL · PERMANENT REWARDS</small><h2>Mastery</h2>
    <nav class="quest-tabs"><button onclick="journal()">Spirit quests</button><button class="gold">Mastery</button><button onclick="bonusPanel()">Multipliers</button></nav>
    ${challenges().map(([name,task,marks,n,max,reward],i)=>`<section class="mastery-row"><b>${name} · ${n}/${max}</b><p>${task}</p>${marks}<meter value="${n}" max="${max}"></meter><div class="reward">${reward}</div>${masteryClaimed(i)?"✓ Claimed":n===max?'<button class="gold" onclick="claimMastery('+i+')">Claim blessing</button>':""}</section>`).join("")}
    <button onclick="modal.close()">Close</button>`);
  modal.className="bonus-dialog";
  modal.scrollTop=0;
}
function bonusPanel() {
  const b=state.book, live=eventTime>0;
  const factors=i=>[
    petFactor(i)>1?cats[chosen()]+" ×"+petFactor(i):"",
    eventFactor(i)>1?"Event ×"+eventFactor(i):"",
    i===2 && b.blessings[0]?"Lantern heart ×1.25":"",
    i===2 && b.blessings[3] && balanced()?"Harmony vow ×1.25":"",
    i===2 && masteryClaimed(1) && balanced()?"Storm keeper ×1.15":"",
    i<2 && b.blessings[i+1]?(i?"Dawn keeper":"Living spring")+" ×1.5":"",
    i<2 && masteryClaimed(0)?"Bridge walker ×1.1":""
  ].filter(Boolean).join(" · ") || "No active multipliers";
  const room=Math.max(0,limit()-state.life);
  const feed= Math.min(state.water,state.sun)<3 ? 0 : Math.min(room,growthYield());
  popup(`<small>RUN ${state.round} · GAME PAUSED</small><h2>Active bonuses</h2>
    <p>${live?["Meteor shower","Magic rain","Grove blessing"][eventType]+" · "+Math.ceil(eventTime)+"s left":"No event active"} · ${chosen()<0?"No cat equipped":cats[chosen()]+" equipped"}</p>
    <section class="bonus-row"><h3>Tree growth <span class="yield">+${feed} next feed</span></h3>
    <p>Base ${balanceFactor()} + ${balanced()?state.perks[2]:0} Roots · Gap ${gap()} (target ≤ ${tolerance()})</p>
    <p>${factors(2)}</p><p>Manual +${growthYield()} before limits · Garden ×${state.levels[2]} gives +${growthYield(true)} at this balance ${state.paused?"(paused)":""}</p>
    ${!room?"Growth capped until trial or Rebirth":!feed?"Need 3 of each supply":""}</section>
    ${["Water","Sun"].map((name,i)=>`<section class="bonus-row"><h3>${name} <span class="yield">+${Math.min(pickupYield(i),capacity()-(i?state.sun:state.water))} next pickup</span></h3>
    <p>${factors(i)}</p><p>Pickup (4 + ${state.perks[0]} Harvest) → ${pickupYield(i)} before storage cap · Capacity ${capacity()}</p>
    <p>${names[i]} level ${state.levels[i]} × ${priorityYield(i)} base → ${productionYield(i)} per cycle · Pip +${b.pip} · Weather −${weather()===2-i?lossRate():0}</p></section>`).join("")}
    <p>Yields round once after multiplication. Weather, storage and growth limits apply. The garden feeds after production.</p>
    <button onclick="masteryJournal()">Mastery</button><button class="gold" onclick="modal.close()">Close</button>`);
  modal.className="bonus-dialog";
  modal.scrollTop=0;
}
