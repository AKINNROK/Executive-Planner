// ===== Executive Planner — Yearly + Quarterly Plan =====

// ===== Yearly View =====
let yrYear=new Date().getFullYear();

function yearlyRender(c){
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>แผนรายปี ${yrYear+543}</b><div class="q-nav"><button class="btn-icon" onclick="yrYear--;yearlyRender(el('main'))">◀</button><button class="btn-icon" onclick="yrYear=new Date().getFullYear();yearlyRender(el('main'))">ปีนี้</button><button class="btn-icon" onclick="yrYear++;yearlyRender(el('main'))">▶</button></div>${canEdit()?`<button class="btn-pri btn-sm" onclick="yrGoalEdit()">✏ เป้าหมายปี</button>`:""}</div>`;
  // Year goals
  const yg=secs.find(r=>r.t==="yearly"&&r.year===yrYear&&(ST.ex==="all"||r.ex===ST.ex));
  const goalsHtml=yg?`<div class="yr-goals card-box"><h4>🎯 เป้าหมายปี ${yrYear+543}</h4><div class="yr-goal-text">${esc(yg.goals||"").replace(/\n/g,"<br>")}</div></div>`:"";
  // Quarterly overview
  const quarters=[[0,1,2],[3,4,5],[6,7,8],[9,10,11]];
  const qLabels=["Q1","Q2","Q3","Q4"];
  const qMonths=[["ม.ค.","ก.พ.","มี.ค."],["เม.ย.","พ.ค.","มิ.ย."],["ก.ค.","ส.ค.","ก.ย."],["ต.ค.","พ.ย.","ธ.ค."]];
  let calHtml=`<div class="yr-grid">`;
  quarters.forEach((q,qi)=>{
    calHtml+=`<div class="yr-quarter" onclick="qtrNav(${qi})"><div class="yr-q-head"><b>${qLabels[qi]}</b></div><div class="yr-q-months">`;
    q.forEach((m,mi)=>{
      const dim=dimOf(yrYear,m), first=new Date(yrYear,m,1).getDay();
      const off=first===0?6:first-1;
      let mini=`<div class="yr-mini"><div class="yr-mini-head">${qMonths[qi][mi]}</div><div class="yr-mini-grid">`;
      for(let d=0;d<off;d++)mini+="<span></span>";
      for(let d=1;d<=dim;d++){
        const iso=`${yrYear}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        const cnt=execs.reduce((s,ex)=>s+apptsOn(iso).filter(r=>r.ex===ex.id&&r.status!=="cancelled").length,0);
        const cls=iso===today()?"yr-today":(cnt?"yr-has":"");
        mini+=`<span class="${cls}" onclick="event.stopPropagation();ST.day='${iso}';navTo('queue');qSwitch('day')" title="${d} ${qMonths[qi][mi]} (${cnt} นัด)">${d}</span>`;
      }
      mini+="</div></div>";
      calHtml+=mini;
    });
    calHtml+="</div></div>";
  });
  calHtml+="</div>";
  c.innerHTML=toolbar+goalsHtml+calHtml;
}

function yrGoalEdit(){
  const ex=ST.ex!=="all"?ST.ex:(secEx[0]?.id||"");
  const existing=secs.find(r=>r.t==="yearly"&&r.year===yrYear&&r.ex===ex);
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal(`เป้าหมายปี ${yrYear+543}`,`<div class="form-grid"><label>ผู้บริหาร<select id="ygEx">${exOpt}</select></label><label>เป้าหมายปี<textarea id="ygGoals" rows="6" placeholder="1. ...\n2. ...\n3. ...">${esc(existing?.goals||"")}</textarea></label><label>หมายเหตุ<textarea id="ygNote" rows="2">${esc(existing?.note||"")}</textarea></label></div><button class="btn-pri" onclick="yrGoalSave('${existing?._id||""}')">บันทึก</button>`,{wide:true});
}
async function yrGoalSave(id){
  const obj={_id:id||uuid(),t:"yearly",year:yrYear,ex:(el("ygEx")||{}).value||"",goals:(el("ygGoals")||{}).value||"",note:(el("ygNote")||{}).value||"",at:new Date().toISOString()};
  if(!id)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();yearlyRender(el("main"));notify("บันทึกแล้ว","ok");}
}

// ===== Quarterly View =====
let qtrQ=Math.floor(new Date().getMonth()/3);
function qtrNav(q){qtrQ=q;navTo("quarterly");}

function quarterlyRender(c){
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const qLabels=["Q1 (ม.ค.–มี.ค.)","Q2 (เม.ย.–มิ.ย.)","Q3 (ก.ค.–ก.ย.)","Q4 (ต.ค.–ธ.ค.)"];
  const qMonths=[[0,1,2],[3,4,5],[6,7,8],[9,10,11]];
  const toolbar=`<div class="q-toolbar"><div class="q-nav"><button class="btn-icon" onclick="qtrQ=(qtrQ+3)%4;quarterlyRender(el('main'))">◀</button><b>${qLabels[qtrQ]} ${yrYear+543}</b><button class="btn-icon" onclick="qtrQ=(qtrQ+1)%4;quarterlyRender(el('main'))">▶</button></div>${canEdit()?`<button class="btn-pri btn-sm" onclick="qtrGoalEdit()">✏ เป้าหมายไตรมาส</button>`:""}</div>`;
  // Quarter goals
  const qg=secs.find(r=>r.t==="quarterly"&&r.year===yrYear&&r.quarter===qtrQ&&(ST.ex==="all"||r.ex===ST.ex));
  const goalsHtml=qg?`<div class="yr-goals card-box"><h4>🎯 เป้าหมาย Q${qtrQ+1}</h4><div class="yr-goal-text">${esc(qg.goals||"").replace(/\n/g,"<br>")}</div></div>`:"";
  // 3-month grid
  let monthsHtml=`<div class="qtr-months">`;
  qMonths[qtrQ].forEach(m=>{
    const mName=MTHFULL[m];
    const dim=dimOf(yrYear,m);
    // Count events per exec
    let evtRows="";
    execs.forEach(ex=>{
      let total=0;
      for(let d=1;d<=dim;d++){
        const iso=`${yrYear}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
        total+=apptsOn(iso).filter(r=>r.ex===ex.id&&r.status!=="cancelled").length;
      }
      evtRows+=`<div class="qtr-ex-row">${exChip(ex.id)} <small>${total} นัด</small></div>`;
    });
    // Notes for this month
    const mn=secs.find(r=>r.t==="quarterly"&&r.year===yrYear&&r.quarter===qtrQ&&r.monthNote===m&&(ST.ex==="all"||r.ex===ST.ex));
    monthsHtml+=`<div class="qtr-month card-box" onclick="ST.day='${yrYear}-${String(m+1).padStart(2,"0")}-01';navTo('queue');qSwitch('month')"><h4>${mName}</h4>${evtRows}${mn?`<p class="qtr-note">${esc(mn.note||"")}</p>`:""}${canEdit()?`<button class="btn-sec btn-sm" onclick="event.stopPropagation();qtrMonthNote(${m})">📝 จดเรื่องสำคัญ</button>`:""}</div>`;
  });
  monthsHtml+="</div>";
  c.innerHTML=toolbar+goalsHtml+monthsHtml;
}

function qtrGoalEdit(){
  const ex=ST.ex!=="all"?ST.ex:(secEx[0]?.id||"");
  const existing=secs.find(r=>r.t==="quarterly"&&r.year===yrYear&&r.quarter===qtrQ&&r.ex===ex&&!r.monthNote&&r.monthNote!==0);
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  openModal(`เป้าหมาย Q${qtrQ+1} / ${yrYear+543}`,`<div class="form-grid"><label>ผู้บริหาร<select id="qgEx">${exOpt}</select></label><label>เป้าหมายไตรมาส<textarea id="qgGoals" rows="5" placeholder="1. ...\n2. ...">${esc(existing?.goals||"")}</textarea></label></div><button class="btn-pri" onclick="qtrGoalSave('${existing?._id||""}')">บันทึก</button>`,{wide:true});
}
async function qtrGoalSave(id){
  const obj={_id:id||uuid(),t:"quarterly",year:yrYear,quarter:qtrQ,ex:(el("qgEx")||{}).value||"",goals:(el("qgGoals")||{}).value||"",at:new Date().toISOString()};
  if(!id)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();quarterlyRender(el("main"));notify("บันทึกแล้ว","ok");}
}
function qtrMonthNote(m){
  const ex=ST.ex!=="all"?ST.ex:(secEx[0]?.id||"");
  const existing=secs.find(r=>r.t==="quarterly"&&r.year===yrYear&&r.quarter===qtrQ&&r.monthNote===m&&r.ex===ex);
  openModal(`จดเรื่องสำคัญ ${MTHFULL[m]}`,`<div class="form-grid"><label>เรื่องสำคัญ<textarea id="qmNote" rows="4">${esc(existing?.note||"")}</textarea></label></div><button class="btn-pri" onclick="qtrMonthNoteSave(${m},'${existing?._id||""}')">บันทึก</button>`);
}
async function qtrMonthNoteSave(m,id){
  const ex=ST.ex!=="all"?ST.ex:(secEx[0]?.id||"");
  const obj={_id:id||uuid(),t:"quarterly",year:yrYear,quarter:qtrQ,monthNote:m,ex,note:(el("qmNote")||{}).value||"",at:new Date().toISOString()};
  if(!id)secs.push(obj);else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();quarterlyRender(el("main"));notify("บันทึกแล้ว","ok");}
}
