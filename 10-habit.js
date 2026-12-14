// ===== Executive Planner — Habit & Mood Tracker =====

const MOOD_HEARTS=["❤️","🧡","💛","💚","💙","💜","🖤","🤍"];
let habMonth=new Date().getMonth(), habYear=new Date().getFullYear();

function habitRender(c){
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>Habit & Mood Tracker</b><div class="q-nav"><button class="btn-icon" onclick="habNav(-1)">◀</button><b>${MTHFULL[habMonth]} ${habYear+543}</b><button class="btn-icon" onclick="habNav(1)">▶</button></div></div>`;
  let body=execs.map(ex=>habExSection(ex)).join("");
  c.innerHTML=toolbar+body;
}
function habNav(d){
  habMonth+=d;
  if(habMonth<0){habMonth=11;habYear--;}
  if(habMonth>11){habMonth=0;habYear++;}
  habitRender(el("main"));
}

function habExSection(ex){
  const dim=dimOf(habYear,habMonth);
  // Mood row
  const moodData=habGetMoods(ex.id);
  let moodRow=`<div class="hab-mood-row"><span class="hab-label">Mood</span><div class="hab-cells">`;
  for(let d=1;d<=dim;d++){
    const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    const m=moodData[iso];
    const emoji=m?MOODS.find(x=>x.k===m)?.emoji||"":"";
    moodRow+=`<div class="hab-cell mood-cell" onclick="habMoodClick('${ex.id}','${iso}')" title="${d} ${MTH[habMonth]}">${emoji||"·"}</div>`;
  }
  moodRow+=`<div class="hab-done"></div></div></div>`;

  // Mood summary
  const moodSummary=habMoodSummary(ex.id);

  // Habits
  const habits=secs.filter(r=>r.t==="habit"&&r.ex===ex.id&&r.habType==="def");
  let habitRows=habits.map(h=>{
    const checks=habGetChecks(h._id);
    let done=0;
    let cells="";
    for(let d=1;d<=dim;d++){
      const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
      const checked=checks[iso];
      if(checked)done++;
      cells+=`<div class="hab-cell ${checked?"hab-checked":""}" onclick="habToggle('${h._id}','${iso}')">${checked?"✓":"·"}</div>`;
    }
    return `<div class="hab-habit-row"><span class="hab-label" title="${esc(h.title||"")}">${h.icon||"📌"} ${esc(h.title||"").slice(0,16)}</span><div class="hab-cells">${cells}<div class="hab-done">${done}</div></div></div>`;
  }).join("");

  return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>Habit & Mood</small></div><div class="hab-container">`+
    // Day numbers header
    `<div class="hab-header"><span class="hab-label"></span><div class="hab-cells">${Array.from({length:dim},(_, i)=>`<div class="hab-cell hab-day">${i+1}</div>`).join("")}<div class="hab-done">DONE</div></div></div>`+
    moodRow+habitRows+
    `<div class="hab-actions">${canEdit()?`<button class="btn-sec btn-sm" onclick="habAddHabit('${ex.id}')">+ เพิ่มพฤติกรรม</button>`:""}</div>`+
    moodSummary+
    `</div></div>`;
}

// ===== Mood data =====
function habGetMoods(exId){
  const out={};
  secs.filter(r=>r.t==="daily"&&r.ex===exId&&r.mood).forEach(r=>{if(r.date)out[r.date]=r.mood;});
  return out;
}
function habMoodClick(exId,iso){
  if(!canEdit())return;
  const opts=MOODS.map(m=>`<button class="mood-btn-lg" onclick="habSetMood('${exId}','${iso}','${m.k}')">${m.emoji} ${m.label}</button>`).join("");
  openModal(`อารมณ์วันที่ ${fmtDate(iso)}`,`<div class="mood-picker">${opts}</div>`);
}
async function habSetMood(exId,iso,mood){
  const dp=secs.find(r=>r.t==="daily"&&r.date===iso&&r.ex===exId);
  if(dp){dp.mood=mood;dp.at=new Date().toISOString();await putRec(dp);}
  else{const n={_id:uuid(),t:"daily",date:iso,ex:exId,mood,things:["","",""],moodNote:"",reflection:{smile:"",sad:"",stressed:""},tomorrow:"",at:new Date().toISOString()};secs.push(n);await putRec(n);}
  closeModal();habitRender(el("main"));
}

function habMoodSummary(exId){
  const dim=dimOf(habYear,habMonth);
  const moods=habGetMoods(exId);
  let counts={great:0,good:0,okay:0,bad:0,terrible:0};
  for(let d=1;d<=dim;d++){
    const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    if(moods[iso])counts[moods[iso]]=(counts[moods[iso]]||0)+1;
  }
  // Monthly reflection
  const ref=secs.find(r=>r.t==="habit"&&r.ex===exId&&r.habType==="mref"&&r.year===habYear&&r.month===habMonth);
  return `<div class="hab-summary card-box"><div class="hab-mood-counts">${MOODS.map(m=>`<span>${m.emoji} ${counts[m.k]||0}</span>`).join("")}</div><div class="hab-ref-grid"><div class="hab-ref-box"><b>Overall, this month felt...</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','overall',this.value)">${esc(ref?.overall||"")}</textarea>`:`<p>${esc(ref?.overall||"")}</p>`}</div><div class="hab-ref-box"><b>My happiest moments</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','happy',this.value)">${esc(ref?.happy||"")}</textarea>`:`<p>${esc(ref?.happy||"")}</p>`}</div><div class="hab-ref-box"><b>A habit that made me feel good</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','goodHabit',this.value)">${esc(ref?.goodHabit||"")}</textarea>`:`<p>${esc(ref?.goodHabit||"")}</p>`}</div></div></div>`;
}

async function habSaveRef(exId,key,val){
  let ref=secs.find(r=>r.t==="habit"&&r.ex===exId&&r.habType==="mref"&&r.year===habYear&&r.month===habMonth);
  if(!ref){ref={_id:uuid(),t:"habit",ex:exId,habType:"mref",year:habYear,month:habMonth,at:new Date().toISOString()};secs.push(ref);}
  ref[key]=val;ref.at=new Date().toISOString();
  await putRec(ref);
}

// ===== Habit definitions =====
function habAddHabit(exId){
  openModal("เพิ่มพฤติกรรม",`<div class="form-grid"><label>ชื่อ<input id="habTitle" placeholder="ดื่มน้ำ 2 ลิตร"></label><label>ไอคอน<input id="habIcon" value="📌" maxlength="2"></label></div><button class="btn-pri" onclick="habSaveHabit('${exId}')">เพิ่ม</button>`);
}
async function habSaveHabit(exId){
  const obj={_id:uuid(),t:"habit",ex:exId,habType:"def",title:(el("habTitle")||{}).value||"",icon:(el("habIcon")||{}).value||"📌",at:new Date().toISOString()};
  if(!obj.title.trim()){notify("ใส่ชื่อ","warn");return;}
  secs.push(obj);
  if(await putRec(obj)){closeModal();habitRender(el("main"));notify("เพิ่มแล้ว","ok");}
}

// ===== Habit checks =====
function habGetChecks(habId){
  const out={};
  secs.filter(r=>r.t==="habit"&&r.habType==="check"&&r.habId===habId).forEach(r=>{if(r.date)out[r.date]=true;});
  return out;
}
async function habToggle(habId,iso){
  if(!canEdit())return;
  const existing=secs.find(r=>r.t==="habit"&&r.habType==="check"&&r.habId===habId&&r.date===iso);
  if(existing){
    secs=secs.filter(x=>x._id!==existing._id);
    await DB.collection("sec").doc(existing._id).delete();
  }else{
    const obj={_id:uuid(),t:"habit",habType:"check",habId,date:iso,at:new Date().toISOString()};
    secs.push(obj);
    await putRec(obj);
  }
  habitRender(el("main"));
}
