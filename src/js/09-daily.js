// ===== Executive Planner — Enhanced Daily Plan =====
// 3 Main Things + Today's Timeline + Mood + Reflection + Tomorrow's Note

const MOODS=[
  {k:"great",emoji:"😄",label:"ดีมาก"},
  {k:"good",emoji:"😊",label:"ดี"},
  {k:"okay",emoji:"😐",label:"เฉยๆ"},
  {k:"bad",emoji:"😟",label:"ไม่ดี"},
  {k:"terrible",emoji:"😢",label:"แย่"}
];

function dailyRender(c){
  if(!ST.day)ST.day=today();
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>แผนรายวัน</b><div class="q-nav"><button class="btn-icon" onclick="ST.day=addDays(ST.day,-1);dailyRender(el('main'))">◀</button><b class="q-date" onclick="ST.day=today();dailyRender(el('main'))">${fmtDateFull(ST.day)}</b><button class="btn-icon" onclick="ST.day=addDays(ST.day,1);dailyRender(el('main'))">▶</button></div></div>`;

  let body=execs.map(ex=>{
    const dp=secs.find(r=>r.t==="daily"&&r.date===ST.day&&r.ex===ex.id);
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>แผนรายวัน</small></div><div class="daily-layout">`+
      // 3 Main Things
      `<div class="daily-col daily-left"><div class="card-box"><h4>⭐ 3 สิ่งสำคัญวันนี้</h4>${daily3Things(dp,ex.id)}</div>`+
      // Timeline
      `<div class="card-box"><h4>📋 Today's Timeline</h4>${dailyTimeline(appts,dp)}</div></div>`+
      // Right column
      `<div class="daily-col daily-right">`+
      // Mood
      `<div class="card-box"><h4>💭 Today I Feel...</h4>${dailyMood(dp,ex.id)}</div>`+
      // Reflection
      `<div class="card-box"><h4>✨ What made me...</h4>${dailyReflection(dp,ex.id)}</div>`+
      // Tomorrow
      `<div class="card-box"><h4>📝 Tomorrow's Note</h4>${dailyTomorrow(dp,ex.id)}</div>`+
      `</div></div></div>`;
  }).join("");
  c.innerHTML=toolbar+body;
}

function daily3Things(dp,exId){
  const things=dp?.things||["","",""];
  if(!canEdit()){
    return things.filter(t=>t).map((t,i)=>`<div class="daily-thing"><span class="thing-num">${i+1}</span> ${esc(t)}</div>`).join("")||"<p class='muted'>ยังไม่ได้ตั้ง</p>";
  }
  return `<div class="daily-things">${[0,1,2].map(i=>`<div class="daily-thing-row"><span class="thing-num">${i+1}</span><input class="thing-input" value="${esc(things[i]||"")}" placeholder="สิ่งสำคัญที่ ${i+1}" onchange="dailySaveField('${exId}','things',${i},this.value)"></div>`).join("")}</div>`;
}

function dailyTimeline(appts,dp){
  const hours=[];
  for(let h=6;h<=23;h++)hours.push(h);
  const notes=dp?.timeline||{};
  return `<div class="timeline">${hours.map(h=>{
    const hStr=String(h).padStart(2,"0")+":00";
    const apt=appts.find(r=>r.st&&parseInt(r.st)===h);
    const note=notes[h]||"";
    const cls=apt?"tl-has":"";
    return `<div class="tl-row ${cls}"><span class="tl-time">${hStr}</span><span class="tl-content">${apt?`${apptTypeIcon(apt.apptType||"")} ${esc(apt.title||"")}`:(note?esc(note):"")}</span></div>`;
  }).join("")}</div>`;
}

function dailyMood(dp,exId){
  const mood=dp?.mood||"";
  const moodNote=dp?.moodNote||"";
  return `<div class="mood-row">${MOODS.map(m=>`<button class="mood-btn ${mood===m.k?"active":""}" onclick="dailySaveMood('${exId}','${m.k}')" title="${m.label}">${m.emoji}</button>`).join("")}</div>${canEdit()?`<textarea class="mood-note" rows="2" placeholder="วันนี้รู้สึก..." onchange="dailySaveField('${exId}','moodNote',null,this.value)">${esc(moodNote)}</textarea>`:`<p>${esc(moodNote)}</p>`}`;
}

function dailyReflection(dp,exId){
  const ref=dp?.reflection||{smile:"",sad:"",stressed:""};
  if(!canEdit()){
    return `<div class="ref-grid"><div class="ref-box"><b>😊 smile</b><p>${esc(ref.smile)}</p></div><div class="ref-box"><b>😢 sad</b><p>${esc(ref.sad)}</p></div><div class="ref-box"><b>😤 stressed</b><p>${esc(ref.stressed)}</p></div></div>`;
  }
  return `<div class="ref-grid"><div class="ref-box"><b>😊 smile</b><textarea rows="2" onchange="dailySaveRef('${exId}','smile',this.value)">${esc(ref.smile)}</textarea></div><div class="ref-box"><b>😢 sad</b><textarea rows="2" onchange="dailySaveRef('${exId}','sad',this.value)">${esc(ref.sad)}</textarea></div><div class="ref-box"><b>😤 stressed</b><textarea rows="2" onchange="dailySaveRef('${exId}','stressed',this.value)">${esc(ref.stressed)}</textarea></div></div>`;
}

function dailyTomorrow(dp,exId){
  const note=dp?.tomorrow||"";
  if(!canEdit())return `<p>${esc(note)||"<span class='muted'>—</span>"}</p>`;
  return `<textarea rows="2" placeholder="สิ่งที่ต้องเตรียมสำหรับพรุ่งนี้..." onchange="dailySaveField('${exId}','tomorrow',null,this.value)">${esc(note)}</textarea>`;
}

// ===== Auto-save helpers =====
function getDailyRec(exId){
  let dp=secs.find(r=>r.t==="daily"&&r.date===ST.day&&r.ex===exId);
  if(!dp){dp={_id:uuid(),t:"daily",date:ST.day,ex:exId,things:["","",""],mood:"",moodNote:"",reflection:{smile:"",sad:"",stressed:""},tomorrow:"",timeline:{},at:new Date().toISOString()};secs.push(dp);}
  return dp;
}
async function dailySaveField(exId,field,idx,val){
  const dp=getDailyRec(exId);
  if(idx!==null&&idx!==undefined){if(!dp[field])dp[field]=["","",""];dp[field][idx]=val;}
  else dp[field]=val;
  dp.at=new Date().toISOString();
  await putRec(dp);
}
async function dailySaveMood(exId,mood){
  const dp=getDailyRec(exId);
  dp.mood=mood; dp.at=new Date().toISOString();
  await putRec(dp);
  dailyRender(el("main"));
}
async function dailySaveRef(exId,key,val){
  const dp=getDailyRec(exId);
  if(!dp.reflection)dp.reflection={smile:"",sad:"",stressed:""};
  dp.reflection[key]=val; dp.at=new Date().toISOString();
  await putRec(dp);
}
