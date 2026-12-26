// Only validated data fields are read from a backup. Never render file contents.
function exportSave() {
  const url=URL.createObjectURL(new Blob([JSON.stringify({game:"Grow Again",version:9,state})],{type:"application/json"}));
  const link=document.createElement("a");
  link.href=url;
  link.download="Grow-Again-run-"+state.round+".json";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
}
function validateSave(data) {
  const check=ok=>{if(!ok) throw Error("Invalid save");};
  const num=(v,max=1e9)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
  const bool=v=>typeof v==="boolean";
  const flags=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(bool);
  check(data.game==="Grow Again" && data.version===9);
  const s=data.state,b=s.book,m=b.mastery;
  check(num(s.round,1e6)&&s.round>0&&num(s.life,360+120*(s.round-1))&&num(s.ticks)&&num(s.hold,8));
  check(Array.isArray(s.perks)&&s.perks.length===3&&s.perks.every(x=>num(x,1e6)));
  check([s.water,s.sun].every(x=>num(x,60+10*s.perks[1])));
  check(Array.isArray(s.levels)&&s.levels.length===4&&s.levels.every((x,i)=>num(x,i===3?1:3)));
  check(flags(s.found,3)&&s.life<=Math.round((360+120*(s.round-1))*(1+s.found.filter(Boolean).length)/4));
  check(!s.ended||(s.levels[3] && s.life===360+120*(s.round-1)&&s.hold>=Math.min(8,s.round+3)));
  check(num(s.quest,4)&&num(s.sparks,3)&&num(s.focus,2)&&num(s.tracked,2)&&bool(s.paused)&&bool(s.ended));
  check(Array.isArray(s.jobs)&&s.jobs.length===2&&s.jobs.every(x=>num(x,2)));
  check(flags(b.blessings,4)&&flags(m.visited,3)&&flags(m.events,3)&&flags(m.claimed,3)&&num(m.storms,8));
  check(Array.isArray(b.badges)&&b.badges.every(x=>num(x,6))&&num(b.pip,3)&&num(b.tutorial,5)&&num(b.volume,100));
  check(Number.isFinite(b.time)&&b.time>=0&&num(b.completed??0)&&[b.low,b.silent,b.endless].every(bool));
  check(b.cat===undefined||b.cat===-1||num(b.cat,Math.min(4,s.round-1)));
  check(b.styleId===undefined||b.styleId===-1||num(b.styleId,4));
  return s;
}
async function importSave(file) {
  if(!file)return;
  try {
    if(file.size>65536)throw Error();
    const next=validateSave(JSON.parse(await file.text()));
    if(!confirm("Replace this browser’s progress with Run "+next.round+" ("+next.life+" growth)? Export first if you need your current save."))return;
    localStorage.setItem(saveKey,JSON.stringify(next));
    started=false;
    location.reload();
  } catch {
    alert("Could not load backup. Choose a valid Grow Again v9 JSON file and allow browser storage.");
  }
}
