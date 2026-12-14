// ===== Executive Planner — Requests, Documents, Trips & Directives =====

// ===== Requests Tab =====
function reqRender(c){
  const execs=filteredExecs();
  const reqs=secs.filter(r=>r.t==="req"&&(ST.ex==="all"||r.ex===ST.ex)).sort((a,b)=>(b.at||"").localeCompare(a.at||""));
  const toolbar=`<div class="q-toolbar"><b>คำขอ / ประสานงาน</b>${canEdit()?`<button class="btn-pri btn-sm" onclick="reqNew()">+ คำขอใหม่</button>`:""}</div>`;
  const rows=reqs.length?reqs.map(r=>{
    const [stL,stC]=RQST[r.rstatus]||["",""];
    const [urgL,urgC]=URG[r.urg]||["",""];
    return `<div class="appt-row s-${stC}" onclick="reqEdit('${r._id}')"><div class="appt-info"><span class="appt-title">${exChip(r.ex)} ${esc(r.title||"ไม่มีหัวข้อ")}</span><div class="appt-sub"><small>${fmtDate(r.at)}</small> <span class="badge ${urgC}">${urgL}</span></div></div><span class="badge ${stC}">${stL}</span></div>`;
  }).join(""):"<p class='muted'>ยังไม่มีคำขอ</p>";
  c.innerHTML=toolbar+rows;
}
function reqNew(){
  const r=newRec("req",{rstatus:"new",urg:"normal"});
  reqForm(r,true);
}
function reqEdit(id){
  const r=secs.find(x=>x._id===id);
  if(r)reqForm(r,false);
}
function reqForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  const stOpt=Object.entries(RQST).map(([k,v])=>`<option value="${k}" ${(r.rstatus||"new")===k?"selected":""}>${v[0]}</option>`).join("");
  const urgOpt=Object.entries(URG).map(([k,v])=>`<option value="${k}" ${(r.urg||"normal")===k?"selected":""}>${v[0]}</option>`).join("");
  openModal(isNew?"คำขอใหม่":"แก้ไขคำขอ",`<div class="form-grid"><label>ผู้บริหาร<select id="rEx">${exOpt}</select></label><label>หัวข้อ<input id="rTitle" value="${esc(r.title||"")}"></label><label>รายละเอียด<textarea id="rDesc" rows="3">${esc(r.desc||"")}</textarea></label><label>ผู้ขอ<input id="rFrom" value="${esc(r.from||"")}"></label><label>ความเร่งด่วน<select id="rUrg">${urgOpt}</select></label><label>สถานะ<select id="rSt">${stOpt}</select></label><label>หมายเหตุ<textarea id="rNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="reqSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="reqDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div>`,{wide:true});
}
async function reqSave(id,isNew){
  const obj={_id:id,t:"req",ex:(el("rEx")||{}).value||"",title:(el("rTitle")||{}).value||"",desc:(el("rDesc")||{}).value||"",from:(el("rFrom")||{}).value||"",urg:(el("rUrg")||{}).value||"normal",rstatus:(el("rSt")||{}).value||"new",note:(el("rNote")||{}).value||"",at:new Date().toISOString()};
  if(!obj.title.trim()){notify("ใส่หัวข้อ","warn");return;}
  if(isNew)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify(isNew?"สร้างแล้ว":"บันทึกแล้ว","ok");}
}
async function reqDel(id){
  const r=secs.find(x=>x._id===id);if(r&&await delRec(r)){secs=secs.filter(x=>x._id!==id);closeModal();renderMain();}
}

// ===== Documents Tab =====
function docRender(c){
  const docs=secs.filter(r=>r.t==="doc"&&(ST.ex==="all"||r.ex===ST.ex)).sort((a,b)=>(b.at||"").localeCompare(a.at||""));
  const toolbar=`<div class="q-toolbar"><b>เอกสารรอเสนอ / ลงนาม</b>${canEdit()?`<button class="btn-pri btn-sm" onclick="docNew()">+ เอกสาร</button>`:""}</div>`;
  const rows=docs.length?docs.map(r=>{
    const done=r.signed?"s-done":"s-wait";
    return `<div class="appt-row ${done}" onclick="docEdit('${r._id}')"><div class="appt-info"><span class="appt-title">${exChip(r.ex)} ${esc(r.title||"")}</span><div class="appt-sub"><small>${fmtDate(r.at)} ${r.deadline?"· กำหนด "+fmtDate(r.deadline):""}</small></div></div><span class="badge ${done}">${r.signed?"ลงนามแล้ว":"รอลงนาม"}</span></div>`;
  }).join(""):"<p class='muted'>ไม่มีเอกสารรอ</p>";
  c.innerHTML=toolbar+rows;
}
function docNew(){
  const r=newRec("doc",{signed:false});docForm(r,true);
}
function docEdit(id){const r=secs.find(x=>x._id===id);if(r)docForm(r,false);}
function docForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal(isNew?"เพิ่มเอกสาร":"แก้ไขเอกสาร",`<div class="form-grid"><label>ผู้บริหาร<select id="dEx">${exOpt}</select></label><label>ชื่อเอกสาร<input id="dTitle" value="${esc(r.title||"")}"></label><label>รายละเอียด<textarea id="dDesc" rows="2">${esc(r.desc||"")}</textarea></label><label>กำหนดส่ง<input type="date" id="dDL" value="${r.deadline||""}"></label><label>ลงนามแล้ว<select id="dSigned"><option value="0" ${!r.signed?"selected":""}>ยัง</option><option value="1" ${r.signed?"selected":""}>แล้ว</option></select></label><label>หมายเหตุ<textarea id="dNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="docSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="docDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div>`,{wide:true});
}
async function docSave(id,isNew){
  const obj={_id:id,t:"doc",ex:(el("dEx")||{}).value||"",title:(el("dTitle")||{}).value||"",desc:(el("dDesc")||{}).value||"",deadline:(el("dDL")||{}).value||"",signed:(el("dSigned")||{}).value==="1",note:(el("dNote")||{}).value||"",at:new Date().toISOString()};
  if(isNew)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify("บันทึกแล้ว","ok");}
}
async function docDel(id){const r=secs.find(x=>x._id===id);if(r&&await delRec(r)){secs=secs.filter(x=>x._id!==id);closeModal();renderMain();}}

// ===== Trips & Directives =====
function tripRender(c){
  const trips=secs.filter(r=>(r.t==="trip"||r.t==="dir")&&(ST.ex==="all"||r.ex===ST.ex)).sort((a,b)=>(b.at||"").localeCompare(a.at||""));
  const toolbar=`<div class="q-toolbar"><b>เดินทาง / สั่งการ</b>${canEdit()?`<button class="btn-pri btn-sm" onclick="tripNew()">+ เดินทาง</button><button class="btn-pri btn-sm" onclick="dirNew()">+ สั่งการ</button>`:""}</div>`;
  const rows=trips.length?trips.map(r=>{
    if(r.t==="trip"){
      const done=r.status==="done"?"s-done":"s-wait";
      return `<div class="appt-row ${done}" onclick="tripEdit('${r._id}')"><div class="appt-info"><span class="appt-title">✈ ${exChip(r.ex)} ${esc(r.title||"")}</span><div class="appt-sub"><small>${fmtDate(r.from)}–${fmtDate(r.to)}</small></div></div><span class="badge ${done}">${r.status==="done"?"เสร็จ":"กำลังดำเนินการ"}</span></div>`;
    }else{
      const done=r.done?"s-done":"s-wait";
      return `<div class="appt-row ${done}" onclick="dirEdit('${r._id}')"><div class="appt-info"><span class="appt-title">📋 ${exChip(r.ex)} ${esc(r.title||"")}</span><div class="appt-sub"><small>${fmtDate(r.at)} ${r.deadline?"· กำหนด "+fmtDate(r.deadline):""}</small></div></div><span class="badge ${done}">${r.done?"เสร็จ":"รอดำเนินการ"}</span></div>`;
    }
  }).join(""):"<p class='muted'>ไม่มีรายการ</p>";
  c.innerHTML=toolbar+rows;
}

// Trip form
function tripNew(){const r=newRec("trip",{status:"active",from:today()});tripForm(r,true);}
function tripEdit(id){const r=secs.find(x=>x._id===id);if(r)tripForm(r,false);}
function tripForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal(isNew?"เพิ่มทริป":"แก้ไขทริป",`<div class="form-grid"><label>ผู้บริหาร<select id="tEx">${exOpt}</select></label><label>หัวข้อ<input id="tTitle" value="${esc(r.title||"")}"></label><label>จาก<input type="date" id="tFrom" value="${r.from||""}"></label><label>ถึง<input type="date" id="tTo" value="${r.to||""}"></label><label>สถานที่<input id="tLoc" value="${esc(r.loc||"")}"></label><label>สถานะ<select id="tSt"><option value="active" ${r.status!=="done"?"selected":""}>กำลังดำเนินการ</option><option value="done" ${r.status==="done"?"selected":""}>เสร็จ</option></select></label><label>หมายเหตุ<textarea id="tNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="tripSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="tripDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div>`,{wide:true});
}
async function tripSave(id,isNew){
  const obj={_id:id,t:"trip",ex:(el("tEx")||{}).value||"",title:(el("tTitle")||{}).value||"",from:(el("tFrom")||{}).value||"",to:(el("tTo")||{}).value||"",loc:(el("tLoc")||{}).value||"",status:(el("tSt")||{}).value||"active",note:(el("tNote")||{}).value||"",at:new Date().toISOString()};
  if(isNew)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify("บันทึกแล้ว","ok");}
}
async function tripDel(id){const r=secs.find(x=>x._id===id);if(r&&await delRec(r)){secs=secs.filter(x=>x._id!==id);closeModal();renderMain();}}

// Directive form
function dirNew(){const r=newRec("dir",{done:false});dirForm(r,true);}
function dirEdit(id){const r=secs.find(x=>x._id===id);if(r)dirForm(r,false);}
function dirForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal(isNew?"เพิ่มสั่งการ":"แก้ไขสั่งการ",`<div class="form-grid"><label>ผู้บริหาร<select id="drEx">${exOpt}</select></label><label>หัวข้อ<input id="drTitle" value="${esc(r.title||"")}"></label><label>รายละเอียด<textarea id="drDesc" rows="2">${esc(r.desc||"")}</textarea></label><label>กำหนดเสร็จ<input type="date" id="drDL" value="${r.deadline||""}"></label><label>ผู้รับผิดชอบ<input id="drOwner" value="${esc(r.owner||"")}"></label><label>เสร็จแล้ว<select id="drDone"><option value="0" ${!r.done?"selected":""}>ยัง</option><option value="1" ${r.done?"selected":""}>เสร็จ</option></select></label><label>หมายเหตุ<textarea id="drNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="dirSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="dirDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div>`,{wide:true});
}
async function dirSave(id,isNew){
  const obj={_id:id,t:"dir",ex:(el("drEx")||{}).value||"",title:(el("drTitle")||{}).value||"",desc:(el("drDesc")||{}).value||"",deadline:(el("drDL")||{}).value||"",owner:(el("drOwner")||{}).value||"",done:(el("drDone")||{}).value==="1",note:(el("drNote")||{}).value||"",at:new Date().toISOString()};
  if(isNew)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify("บันทึกแล้ว","ok");}
}
async function dirDel(id){const r=secs.find(x=>x._id===id);if(r&&await delRec(r)){secs=secs.filter(x=>x._id!==id);closeModal();renderMain();}}
