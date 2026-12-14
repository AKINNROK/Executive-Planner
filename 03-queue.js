// ===== Executive Planner — Queue Views (Day / Week / Month) + Forms =====

// ===== Sub-views =====
let qView="day"; // day|week|month

function queueRender(c){
  if(!ST.day)ST.day=today();
  const toolbar=`<div class="q-toolbar"><div class="q-views"><button class="chip ${qView==="day"?"active":""}" onclick="qSwitch('day')">วัน</button><button class="chip ${qView==="week"?"active":""}" onclick="qSwitch('week')">สัปดาห์</button><button class="chip ${qView==="month"?"active":""}" onclick="qSwitch('month')">เดือน</button></div><div class="q-nav"><button class="btn-icon" onclick="qNav(-1)">◀</button><b class="q-date" onclick="qToday()">${qDateLabel()}</b><button class="btn-icon" onclick="qNav(1)">▶</button></div><div class="q-actions">${canEdit()?`<button class="btn-pri btn-sm" onclick="apptNew()">+ นัดหมาย</button>`:""}<button class="btn-icon" title="พิมพ์" onclick="printDay()">${svg(ICON.print,18)}</button><button class="btn-icon" title="คัดลอก" onclick="copyDay()">${svg(ICON.copy,18)}</button><button class="btn-icon" title="ส่ง LINE" onclick="exportLine()">${svg(ICON.export,18)}</button></div></div>`;
  let body="";
  switch(qView){
    case "day":   body=dayView(); break;
    case "week":  body=weekView(); break;
    case "month": body=monthView(); break;
  }
  c.innerHTML=toolbar+body;
}
function qSwitch(v){qView=v;renderMain();}
function qNav(d){
  if(qView==="day")ST.day=addDays(ST.day,d);
  else if(qView==="week")ST.day=addDays(ST.day,d*7);
  else{const dt=new Date(ST.day+"T00:00:00");dt.setMonth(dt.getMonth()+d);ST.day=isoOf(dt);}
  renderMain();
}
function qToday(){ST.day=today();renderMain();}
function qDateLabel(){
  const d=new Date(ST.day+"T00:00:00");
  if(qView==="day")return DOWFULL[d.getDay()]+"ที่ "+d.getDate()+" "+MTH[d.getMonth()]+" "+(d.getFullYear()+543);
  if(qView==="week"){const s=weekStart(ST.day),e=addDays(s,6);return fmtDate(s)+" – "+fmtDate(e);}
  return MTHFULL[d.getMonth()]+" "+(d.getFullYear()+543);
}

// ===== Day View =====
function dayView(){
  const execs=filteredExecs();
  if(!execs.length)return "<p class='muted'>ยังไม่มีรายชื่อผู้บริหาร — เพิ่มในตั้งค่า</p>";
  return execs.map(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id).sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    const rows=appts.length?appts.map(r=>apptRow(r)).join(""):"<div class='empty-slot'>— ว่าง —</div>";
    const free=freeSlots(ex.id,ST.day);
    const freeHtml=free.length?`<div class="free-slots">${free.map(s=>`<span class="free-chip">${toHM(s[0])}–${toHM(s[1])}</span>`).join("")}</div>`:"";
    return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>${appts.length} รายการ</small></div>${rows}${freeHtml}</div>`;
  }).join("");
}

function apptRow(r){
  const st=r.st?fmtTime(r.st):"";
  const en=r.en?fmtTime(r.en):"";
  const time=st?(en?st+"–"+en:st):"ทั้งวัน";
  const [stLabel,stCls]=APST[r.status]||["",""];
  const icon=apptTypeIcon(r.apptType||"");
  const conf=conflicts(r);
  const warn=conf.length?`<span class="conflict-warn" title="ชนกับ ${conf.map(x=>esc(x.title||"")).join(", ")}">⚠</span>`:"";
  const rep=r.rep?`<small class="rep-badge" title="${esc(repTxt(r))}">🔄</small>`:"";
  const prv=r.apptType==="personal"&&userRole==="viewer";
  const title=prv?"(ส่วนตัว)":esc(r.title||"ไม่มีหัวข้อ");
  const sub=prv?"":(r.loc?`<small>📍 ${esc(r.loc)}</small>`:"")+(r.link?`<small>🔗 ลิงก์</small>`:"")+(r.buf?`<small>+${r.buf}นาที เผื่อเดินทาง</small>`:"");
  return `<div class="appt-row s-${stCls}" onclick="apptDetail('${r._id}')">${warn}<div class="appt-time">${time}</div><div class="appt-info"><span class="appt-title">${icon} ${title} ${rep}</span>${sub?`<div class="appt-sub">${sub}</div>`:""}</div><span class="badge ${stCls}">${stLabel}</span></div>`;
}

// ===== Week View =====
function weekStart(iso){
  const d=new Date(iso+"T00:00:00"), w=d.getDay();
  d.setDate(d.getDate()-(w===0?6:w-1)); // Mon start
  return isoOf(d);
}
function weekView(){
  const start=weekStart(ST.day);
  const execs=filteredExecs();
  if(!execs.length)return "<p class='muted'>เพิ่มผู้บริหารก่อน</p>";
  const days=[];for(let i=0;i<7;i++)days.push(addDays(start,i));
  const isT=today();
  return `<div class="week-grid"><div class="week-header"><div class="week-corner"></div>${days.map(d=>`<div class="week-col-head ${d===isT?"today":""}">${DOW[dowOf(d)]}<br>${new Date(d+"T00:00:00").getDate()}</div>`).join("")}</div>${execs.map(ex=>`<div class="week-row"><div class="week-ex">${exChip(ex.id)}</div>${days.map(d=>{const a=apptsOn(d).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((x,y)=>(toMin(x.st)||0)-(toMin(y.st)||0));return`<div class="week-cell ${d===isT?"today":""}" onclick="ST.day='${d}';qSwitch('day')">${a.slice(0,3).map(r=>`<div class="week-appt" style="--c:${ex.color||"#6b7a89"}" title="${esc(r.title||"")}">${r.st||""} ${esc((r.title||"").slice(0,12))}</div>`).join("")}${a.length>3?`<small>+${a.length-3}</small>`:""}</div>`;}).join("")}</div>`).join("")}</div>`;
}

// ===== Month View =====
function monthView(){
  const d=new Date(ST.day+"T00:00:00"), y=d.getFullYear(), m=d.getMonth();
  const dim=dimOf(y,m), first=new Date(y,m,1).getDay();
  const off=first===0?6:first-1; // Mon-start offset
  const isT=today();
  const execs=filteredExecs();
  let cells="";
  for(let i=0;i<off;i++)cells+="<div class='m-cell empty'></div>";
  for(let dd=1;dd<=dim;dd++){
    const iso=`${y}-${String(m+1).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
    const cnt=execs.reduce((s,ex)=>s+apptsOn(iso).filter(r=>r.ex===ex.id&&r.status!=="cancelled").length,0);
    cells+=`<div class="m-cell ${iso===isT?"today":""}" onclick="ST.day='${iso}';qSwitch('day')"><span class="m-day">${dd}</span>${cnt?`<span class="m-cnt">${cnt}</span>`:""}</div>`;
  }
  return `<div class="month-grid"><div class="m-header">${["จ","อ","พ","พฤ","ศ","ส","อา"].map(x=>`<div class="m-hd">${x}</div>`).join("")}</div><div class="m-body">${cells}</div></div>`;
}

// ===== Filtered execs =====
function filteredExecs(){return ST.ex==="all"?secEx:secEx.filter(e=>e.id===ST.ex);}

// ===== Appointment Form =====
function apptNew(){
  const r=newRec("appt",{date:ST.day,st:"09:00",en:"10:00",status:"pending",apptType:"meet_online"});
  apptForm(r,true);
}
function apptDetail(id){
  const r=secs.find(x=>x._id===id);
  if(!r)return;
  if(canEdit())apptForm(r,false);
  else apptView(r);
}
function apptView(r){
  const h=`<div class="detail-view"><p><b>${apptTypeIcon(r.apptType)} ${esc(r.title||"")}</b></p><p>${fmtDate(r.date)} ${fmtTime(r.st)}–${fmtTime(r.en)}</p><p>ผู้บริหาร: ${exName(r.ex)}</p><p>สถานะ: ${(APST[r.status]||[""])[0]}</p>${r.loc?`<p>📍 ${esc(r.loc)}</p>`:""}${r.link?`<p>🔗 <a href="${esc(r.link)}" target="_blank">ลิงก์ประชุม</a></p>`:""}${r.note?`<p>${esc(r.note)}</p>`:""}${r.rep?`<p>🔄 ${esc(repTxt(r))}</p>`:""}</div>`;
  openModal("รายละเอียดนัดหมาย",h);
}

function apptForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  const typeOpt=APPT_TYPES.map(t=>`<option value="${t.k}" ${r.apptType===t.k?"selected":""}>${t.icon} ${t.label}</option>`).join("");
  const stOpt=Object.entries(APST).map(([k,v])=>`<option value="${k}" ${r.status===k?"selected":""}>${v[0]}</option>`).join("");
  const repOpt=SEC_REP.map(([k,v])=>`<option value="${k}" ${(r.rep||"")===k?"selected":""}>${v}</option>`).join("");
  const h=`<div class="form-grid"><label>ผู้บริหาร<select id="fEx">${exOpt}</select></label><label>ประเภท<select id="fType">${typeOpt}</select></label><label>หัวข้อ<input id="fTitle" value="${esc(r.title||"")}" placeholder="ประชุม..."></label><label>วันที่<input type="date" id="fDate" value="${r.date||ST.day}"></label><label>เวลาเริ่ม<input type="time" id="fSt" value="${r.st||""}"></label><label>เวลาสิ้นสุด<input type="time" id="fEn" value="${r.en||""}"></label><label>สถานที่<input id="fLoc" value="${esc(r.loc||"")}"></label><label>ลิงก์ Zoom/Teams<input id="fLink" value="${esc(r.link||"")}" placeholder="https://..."></label><label>เผื่อเวลาเดินทาง (นาที)<input type="number" id="fBuf" value="${r.buf||0}" min="0" step="15"></label><label>สถานะ<select id="fSt2">${stOpt}</select></label><label>ผู้เข้าร่วม<input id="fPart" value="${esc(r.participants||"")}" placeholder="คั่นด้วย ,"></label><label>ซ้ำ<select id="fRep">${repOpt}</select></label><label>ซ้ำทุก N<input type="number" id="fRepN" value="${r.repn||1}" min="1"></label><label>สิ้นสุดซ้ำ<input type="date" id="fRepEnd" value="${r.repend||""}"></label><label>หมายเหตุ<textarea id="fNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="apptSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="apptDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div><div id="fConflict"></div>`;
  openModal(isNew?"สร้างนัดหมาย":"แก้ไขนัดหมาย",h,{wide:true});
  // Live conflict check
  ["fEx","fDate","fSt","fEn","fBuf"].forEach(id=>{const e=el(id);if(e)e.addEventListener("change",()=>liveConflict(r._id));});
}

function liveConflict(skip){
  const test={ex:(el("fEx")||{}).value,date:(el("fDate")||{}).value,st:(el("fSt")||{}).value,en:(el("fEn")||{}).value,buf:+(el("fBuf")||{}).value||0,_id:skip,status:"confirmed"};
  const conf=conflicts(test);
  const box=el("fConflict");
  if(box)box.innerHTML=conf.length?`<div class="warn">⚠ ชนกับ: ${conf.map(c=>esc(c.title||"")).join(", ")}</div>`:"";
}

async function apptSave(id,isNew){
  const obj={
    _id:id, t:"appt",
    ex:(el("fEx")||{}).value||"",
    apptType:(el("fType")||{}).value||"meet_online",
    title:(el("fTitle")||{}).value||"",
    date:(el("fDate")||{}).value||"",
    st:(el("fSt")||{}).value||"",
    en:(el("fEn")||{}).value||"",
    loc:(el("fLoc")||{}).value||"",
    link:(el("fLink")||{}).value||"",
    buf:+(el("fBuf")||{}).value||0,
    status:(el("fSt2")||{}).value||"pending",
    participants:(el("fPart")||{}).value||"",
    rep:(el("fRep")||{}).value||"",
    repn:+(el("fRepN")||{}).value||1,
    repend:(el("fRepEnd")||{}).value||"",
    note:(el("fNote")||{}).value||"",
    at:new Date().toISOString()
  };
  if(!obj.title.trim()){notify("ใส่หัวข้อ","warn");return;}
  if(!obj.date){notify("ใส่วันที่","warn");return;}
  if(isNew)secs.push(obj);
  else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify(isNew?"สร้างแล้ว":"บันทึกแล้ว","ok");}
}
async function apptDel(id){
  const r=secs.find(x=>x._id===id);
  if(r&&await delRec(r)){
    secs=secs.filter(x=>x._id!==id);
    closeModal();renderMain();
  }
}
