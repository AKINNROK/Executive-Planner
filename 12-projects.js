// ===== Executive Planner — Projects (20) + Notepaper (8 styles) =====

const NOTE_STYLES=[
  {k:"blank",   label:"Blank",         bg:""},
  {k:"line",    label:"Line",          bg:"repeating-linear-gradient(transparent,transparent 27px,var(--line) 27px,var(--line) 28px)"},
  {k:"col2",    label:"2 Column Line", bg:"linear-gradient(90deg,transparent 49.5%,var(--line) 49.5%,var(--line) 50.5%,transparent 50.5%),repeating-linear-gradient(transparent,transparent 27px,var(--line) 27px,var(--line) 28px)"},
  {k:"grid",    label:"Grid",          bg:"repeating-linear-gradient(transparent,transparent 27px,var(--line) 27px,var(--line) 28px),repeating-linear-gradient(90deg,transparent,transparent 27px,var(--line) 27px,var(--line) 28px)"},
  {k:"dot",     label:"Dot",           bg:"radial-gradient(circle,var(--ink-3) 1px,transparent 1px)"},
  {k:"cornell1",label:"Cornell 01",    bg:""},
  {k:"cornell2",label:"Cornell 02",    bg:""},
  {k:"cornell3",label:"Cornell 03",    bg:""}
];

// ===== Projects =====
let projView="list"; // list | detail
let projId=null;

function projectsRender(c){
  const execs=filteredExecs();
  if(projView==="detail"&&projId){projDetailRender(c);return;}
  const projects=secs.filter(r=>r.t==="project"&&(ST.ex==="all"||r.ex===ST.ex)).sort((a,b)=>(a.num||0)-(b.num||0));
  const toolbar=`<div class="q-toolbar"><b>Projects</b>${canEdit()?`<button class="btn-pri btn-sm" onclick="projNew()">+ โปรเจค</button>`:""}</div>`;
  // Grid layout (2 columns, 10 each like reference)
  let grid=`<div class="proj-grid">`;
  for(let i=0;i<20;i++){
    const p=projects[i];
    if(p){
      grid+=`<div class="proj-card" onclick="projOpen('${p._id}')"><span class="proj-num">${String(i+1).padStart(2,"0")}</span><span class="proj-name">${esc(p.title||"ไม่มีชื่อ")}</span></div>`;
    }else{
      grid+=`<div class="proj-card proj-empty" ${canEdit()?`onclick="projNewAt(${i+1})"`:""}><span class="proj-num">${String(i+1).padStart(2,"0")}</span><span class="proj-name muted">— ว่าง —</span></div>`;
    }
  }
  grid+="</div>";
  c.innerHTML=toolbar+grid;
}

function projOpen(id){projId=id;projView="detail";projectsRender(el("main"));}
function projBack(){projId=null;projView="list";projectsRender(el("main"));}

function projDetailRender(c){
  const p=secs.find(r=>r._id===projId);
  if(!p){projBack();return;}
  const tasks=secs.filter(r=>r.t==="ptask"&&r.projId===projId).sort((a,b)=>(a.order||0)-(b.order||0));
  const notes=secs.filter(r=>r.t==="pnote"&&r.projId===projId).sort((a,b)=>(b.at||"").localeCompare(a.at||""));

  let tasksHtml=`<div class="card-box"><h4>📋 Tasks</h4><table class="bud-table"><tr><th>✓</th><th>Task</th><th>Deadline</th>${canEdit()?'<th></th>':''}</tr>`;
  tasks.forEach(t=>{
    tasksHtml+=`<tr class="${t.done?"pt-done":""}"><td><input type="checkbox" ${t.done?"checked":""} onchange="ptToggle('${t._id}',this.checked)" ${!canEdit()?"disabled":""}></td><td>${esc(t.title||"")}</td><td>${t.deadline?fmtDate(t.deadline):""}</td>${canEdit()?`<td><button class="btn-icon" onclick="ptDel('${t._id}')">🗑</button></td>`:''}</tr>`;
  });
  tasksHtml+=`</table>${canEdit()?`<button class="btn-sec btn-sm" onclick="ptAdd()">+ Task</button>`:''}
  </div>`;

  let notesHtml=`<div class="card-box"><h4>📝 Notes</h4>${notes.map(n=>`<div class="pnote-item" onclick="noteOpen('${n._id}')"><small>${fmtDate(n.at)} · ${(NOTE_STYLES.find(s=>s.k===n.style)||{}).label||"Blank"}</small><p>${esc((n.content||"").slice(0,80))}${(n.content||"").length>80?"...":""}</p></div>`).join("")||"<p class='muted'>ยังไม่มี note</p>"}${canEdit()?`<button class="btn-sec btn-sm" onclick="noteNew()">+ Note</button>`:''}
  </div>`;

  c.innerHTML=`<div class="proj-detail"><div class="q-toolbar"><button class="btn-icon" onclick="projBack()">◀</button><b>Projects : ${esc(p.title||"")}</b>${canEdit()?`<button class="btn-icon" onclick="projEdit()">✏</button><button class="btn-danger btn-sm" onclick="projDel()">ลบ</button>`:""}</div><div class="proj-meta"><div class="card-box"><p><b>Start Date:</b> ${fmtDate(p.startDate)||"—"} <b>Due Date:</b> ${fmtDate(p.dueDate)||"—"}</p><p><b>Overview:</b></p><div class="proj-overview">${esc(p.overview||"").replace(/\n/g,"<br>")}</div></div></div><div class="proj-content">${tasksHtml}${notesHtml}</div></div>`;
}

// ===== Project CRUD =====
function projNew(){projNewAt(secs.filter(r=>r.t==="project"&&(ST.ex==="all"||r.ex===ST.ex)).length+1);}
function projNewAt(num){
  const ex=ST.ex!=="all"?ST.ex:(secEx[0]?.id||"");
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal("สร้างโปรเจค",`<div class="form-grid"><label>ผู้บริหาร<select id="pjEx">${exOpt}</select></label><label>ชื่อโปรเจค<input id="pjTitle"></label><label>วันเริ่ม<input type="date" id="pjStart"></label><label>กำหนดเสร็จ<input type="date" id="pjDue"></label><label>รายละเอียด<textarea id="pjOverview" rows="4"></textarea></label></div><button class="btn-pri" onclick="projSave('',${num})">สร้าง</button>`,{wide:true});
}
function projEdit(){
  const p=secs.find(r=>r._id===projId);if(!p)return;
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${p.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal("แก้ไขโปรเจค",`<div class="form-grid"><label>ผู้บริหาร<select id="pjEx">${exOpt}</select></label><label>ชื่อ<input id="pjTitle" value="${esc(p.title||"")}"></label><label>วันเริ่ม<input type="date" id="pjStart" value="${p.startDate||""}"></label><label>กำหนดเสร็จ<input type="date" id="pjDue" value="${p.dueDate||""}"></label><label>รายละเอียด<textarea id="pjOverview" rows="4">${esc(p.overview||"")}</textarea></label></div><button class="btn-pri" onclick="projSave('${p._id}',${p.num||0})">บันทึก</button>`,{wide:true});
}
async function projSave(id,num){
  const obj={_id:id||uuid(),t:"project",num,ex:(el("pjEx")||{}).value||"",title:(el("pjTitle")||{}).value||"",startDate:(el("pjStart")||{}).value||"",dueDate:(el("pjDue")||{}).value||"",overview:(el("pjOverview")||{}).value||"",at:new Date().toISOString()};
  if(!id)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();if(id)projId=id;projView=id?"detail":"list";projectsRender(el("main"));notify("บันทึกแล้ว","ok");}
}
async function projDel(){
  const p=secs.find(r=>r._id===projId);
  if(p&&await delRec(p,"ลบโปรเจคนี้?")){
    // Also delete tasks and notes
    const related=secs.filter(r=>(r.t==="ptask"||r.t==="pnote")&&r.projId===projId);
    for(const r of related){try{await DB.collection("sec").doc(r._id).delete();}catch(e){}}
    secs=secs.filter(x=>x._id!==projId&&!(x.projId===projId&&(x.t==="ptask"||x.t==="pnote")));
    projBack();
  }
}

// ===== Project Tasks =====
function ptAdd(){
  openModal("เพิ่ม Task",`<div class="form-grid"><label>Task<input id="ptTitle"></label><label>Deadline<input type="date" id="ptDL"></label></div><button class="btn-pri" onclick="ptSave()">เพิ่ม</button>`);
}
async function ptSave(){
  const obj={_id:uuid(),t:"ptask",projId,title:(el("ptTitle")||{}).value||"",deadline:(el("ptDL")||{}).value||"",done:false,order:secs.filter(r=>r.t==="ptask"&&r.projId===projId).length,at:new Date().toISOString()};
  secs.push(obj);
  if(await putRec(obj)){closeModal();projDetailRender(el("main"));notify("เพิ่มแล้ว","ok");}
}
async function ptToggle(id,checked){
  const t=secs.find(r=>r._id===id);if(!t)return;
  t.done=checked;t.at=new Date().toISOString();
  await putRec(t);projDetailRender(el("main"));
}
async function ptDel(id){
  const r=secs.find(x=>x._id===id);
  if(r){secs=secs.filter(x=>x._id!==id);await DB.collection("sec").doc(id).delete();projDetailRender(el("main"));}
}

// ===== Notepaper =====
function noteNew(){
  const styleOpts=NOTE_STYLES.map(s=>`<button class="note-style-btn" onclick="noteCreate('${s.k}')">${s.label}</button>`).join("");
  openModal("เลือกรูปแบบ Note",`<div class="note-style-picker">${styleOpts}</div>`);
}
async function noteCreate(style){
  const obj={_id:uuid(),t:"pnote",projId,style,content:"",at:new Date().toISOString()};
  secs.push(obj);
  if(await putRec(obj)){closeModal();noteOpen(obj._id);}
}
function noteOpen(id){
  const n=secs.find(r=>r._id===id);if(!n)return;
  const styleDef=NOTE_STYLES.find(s=>s.k===n.style)||NOTE_STYLES[0];
  const isCornell=n.style?.startsWith("cornell");
  let bodyHtml;
  if(isCornell){
    bodyHtml=`<div class="note-cornell"><div class="note-cornell-left"><label>Cues / Keywords</label><textarea class="note-area" id="ncCues" rows="10" ${!canEdit()?"disabled":""}>${esc(n.cues||"")}</textarea></div><div class="note-cornell-right"><label>Notes</label><textarea class="note-area" id="ncNotes" rows="10" style="${styleDef.bg?`background:${styleDef.bg};background-size:28px 28px`:""}" ${!canEdit()?"disabled":""}>${esc(n.content||"")}</textarea></div><div class="note-cornell-bottom"><label>Summary</label><textarea class="note-area" id="ncSummary" rows="3" ${!canEdit()?"disabled":""}>${esc(n.summary||"")}</textarea></div></div><button class="btn-pri" onclick="noteSaveCornell('${id}')">บันทึก</button>`;
  }else{
    bodyHtml=`<textarea class="note-area note-full" id="ncContent" rows="20" style="${styleDef.bg?`background:${styleDef.bg};background-size:28px 28px`:""}" ${!canEdit()?"disabled":""}>${esc(n.content||"")}</textarea><button class="btn-pri" onclick="noteSaveSimple('${id}')">บันทึก</button>${canEdit()?`<button class="btn-danger btn-sm" onclick="noteDel('${id}')">ลบ</button>`:""}`;
  }
  openModal(`📝 ${styleDef.label}`,bodyHtml,{wide:true});
}
async function noteSaveSimple(id){
  const n=secs.find(r=>r._id===id);if(!n)return;
  n.content=(el("ncContent")||{}).value||"";n.at=new Date().toISOString();
  if(await putRec(n)){closeModal();projDetailRender(el("main"));notify("บันทึกแล้ว","ok");}
}
async function noteSaveCornell(id){
  const n=secs.find(r=>r._id===id);if(!n)return;
  n.cues=(el("ncCues")||{}).value||"";n.content=(el("ncNotes")||{}).value||"";n.summary=(el("ncSummary")||{}).value||"";n.at=new Date().toISOString();
  if(await putRec(n)){closeModal();projDetailRender(el("main"));notify("บันทึกแล้ว","ok");}
}
async function noteDel(id){
  const r=secs.find(x=>x._id===id);
  if(r&&await delRec(r,"ลบ note นี้?")){secs=secs.filter(x=>x._id!==id);closeModal();projDetailRender(el("main"));}
}
