// ===== Executive Planner — Budget + Expense Tracker (6 Jars) =====

const JARS=[
  {k:"needs",    label:"Needs (จำเป็น)",       pct:50, color:"#2f80c8"},
  {k:"save",     label:"Save (ออม)",           pct:10, color:"#2e9e6b"},
  {k:"invest",   label:"Invest (ลงทุน)",       pct:10, color:"#e08a1e"},
  {k:"growth",   label:"Self-Growth (พัฒนา)",  pct:10, color:"#8a5cc7"},
  {k:"fun",      label:"Fun & Treat (สนุก)",   pct:10, color:"#d1568f"},
  {k:"others",   label:"Others (อื่นๆ)",       pct:10, color:"#6b7a89"}
];
const EXP_CATS=["ค่าจ้าง/เงินเดือน","อาหาร/เครื่องดื่ม","เดินทาง","ของใช้","Self-Care","ช้อปปิ้ง","สัตว์เลี้ยง","อื่นๆ"];
let budMonth=new Date().getMonth(), budYear=new Date().getFullYear();

function budgetRender(c){
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>Budget & Expense</b><div class="q-nav"><button class="btn-icon" onclick="budNav(-1)">◀</button><b>${MTHFULL[budMonth]} ${budYear+543}</b><button class="btn-icon" onclick="budNav(1)">▶</button></div></div>`;
  let body=execs.map(ex=>budExSection(ex)).join("");
  c.innerHTML=toolbar+body;
}
function budNav(d){
  budMonth+=d;
  if(budMonth<0){budMonth=11;budYear--;}
  if(budMonth>11){budMonth=0;budYear++;}
  budgetRender(el("main"));
}

function budExSection(ex){
  const bp=secs.find(r=>r.t==="budget"&&r.ex===ex.id&&r.year===budYear&&r.month===budMonth);
  const income=bp?.income||0;
  const fixedCosts=bp?.fixed||[];
  const dailyBudget=bp?.daily||[];
  const expenses=secs.filter(r=>r.t==="expense"&&r.ex===ex.id&&r.year===budYear&&r.month===budMonth);

  // 6 Jars
  let jarsHtml=`<div class="bud-jars"><h4>6 Jars Budget</h4><div class="bud-income"><label>Monthly Income<input type="number" class="bud-num" value="${income}" onchange="budSaveIncome('${ex.id}',this.value)" ${!canEdit()?"disabled":""}></label></div><div class="jar-grid">`;
  JARS.forEach(j=>{
    const amt=bp?.jars?.[j.k]||(income*j.pct/100);
    jarsHtml+=`<div class="jar-row" style="--jc:${j.color}"><span class="jar-label">${j.label}</span><span class="jar-amt">${bahtFmt(amt)}</span></div>`;
  });
  jarsHtml+=`</div></div>`;

  // Fixed costs
  let fixedHtml=`<div class="card-box"><h4>Fixed Cost Budget</h4><table class="bud-table"><tr><th>รายการ</th><th>จำนวน</th>${canEdit()?'<th></th>':''}</tr>`;
  fixedCosts.forEach((f,i)=>{fixedHtml+=`<tr><td>${esc(f.name)}</td><td class="r">${bahtFmt(f.amt)}</td>${canEdit()?`<td><button class="btn-icon" onclick="budDelFixed('${ex.id}',${i})">🗑</button></td>`:''}</tr>`;});
  const fixedTotal=fixedCosts.reduce((s,f)=>s+(+f.amt||0),0);
  fixedHtml+=`<tr class="bud-total"><td><b>รวม</b></td><td class="r"><b>${bahtFmt(fixedTotal)}</b></td>${canEdit()?'<td></td>':''}</tr></table>${canEdit()?`<button class="btn-sec btn-sm" onclick="budAddFixed('${ex.id}')">+ เพิ่มรายจ่ายประจำ</button>`:''}
  </div>`;

  // Daily budget items
  let dailyHtml=`<div class="card-box"><h4>Daily Budget</h4><table class="bud-table"><tr><th>รายการ</th><th>จำนวน</th>${canEdit()?'<th></th>':''}</tr>`;
  dailyBudget.forEach((d,i)=>{dailyHtml+=`<tr><td>${esc(d.name)}</td><td class="r">${bahtFmt(d.amt)}</td>${canEdit()?`<td><button class="btn-icon" onclick="budDelDaily('${ex.id}',${i})">🗑</button></td>`:''}</tr>`;});
  const dailyTotal=dailyBudget.reduce((s,d)=>s+(+d.amt||0),0);
  dailyHtml+=`<tr class="bud-total"><td><b>รวม</b></td><td class="r"><b>${bahtFmt(dailyTotal)}</b></td>${canEdit()?'<td></td>':''}</tr></table>${canEdit()?`<button class="btn-sec btn-sm" onclick="budAddDaily('${ex.id}')">+ เพิ่มรายจ่ายวัน</button>`:''}
  </div>`;

  // Expense tracker
  let expHtml=`<div class="card-box"><h4>Expense Tracker</h4><table class="bud-table exp-table"><tr><th>วัน</th><th>รายละเอียด</th>${EXP_CATS.map(c=>`<th>${c}</th>`).join("")}${canEdit()?'<th></th>':''}</tr>`;
  expenses.sort((a,b)=>(a.day||0)-(b.day||0)).forEach(e=>{
    expHtml+=`<tr><td>${e.day||""}</td><td>${esc(e.desc||"")}</td>${EXP_CATS.map((_,ci)=>`<td class="r">${e.cats?.[ci]?bahtFmt(e.cats[ci]):""}</td>`).join("")}${canEdit()?`<td><button class="btn-icon" onclick="budDelExp('${e._id}')">🗑</button></td>`:''}</tr>`;
  });
  expHtml+=`</table>${canEdit()?`<button class="btn-sec btn-sm" onclick="budAddExp('${ex.id}')">+ เพิ่มรายจ่าย</button>`:''}
  </div>`;

  // Summary
  const expTotal=expenses.reduce((s,e)=>s+(e.cats||[]).reduce((a,v)=>a+(+v||0),0),0);
  const balance=income-fixedTotal-expTotal;
  let sumHtml=`<div class="card-box bud-summary"><h4>Expense Summary</h4><div class="sum-grid"><div class="sum-item"><b>Income</b><span class="sum-val">${bahtFmt(income)}</span></div><div class="sum-item"><b>Fixed Cost</b><span class="sum-val">${bahtFmt(fixedTotal)}</span></div><div class="sum-item"><b>Expense</b><span class="sum-val">${bahtFmt(expTotal)}</span></div><div class="sum-item sum-balance"><b>Balance</b><span class="sum-val ${balance<0?"sum-neg":""}">${bahtFmt(balance)}</span></div></div>`;
  // Per category totals
  sumHtml+=`<div class="sum-cats">${EXP_CATS.map((cat,ci)=>{
    const catTotal=expenses.reduce((s,e)=>s+(+e.cats?.[ci]||0),0);
    return catTotal?`<span class="sum-cat">${cat}: ${bahtFmt(catTotal)}</span>`:"";
  }).filter(Boolean).join("")}</div></div>`;

  return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>Budget</small></div><div class="bud-layout">${jarsHtml}<div class="bud-details">${fixedHtml}${dailyHtml}</div></div>${expHtml}${sumHtml}</div>`;
}

// ===== Helpers =====
function bahtFmt(n){return(+n||0).toLocaleString("th-TH");}
function getBudRec(exId){
  let bp=secs.find(r=>r.t==="budget"&&r.ex===exId&&r.year===budYear&&r.month===budMonth);
  if(!bp){bp={_id:uuid(),t:"budget",ex:exId,year:budYear,month:budMonth,income:0,jars:{},fixed:[],daily:[],at:new Date().toISOString()};secs.push(bp);}
  return bp;
}
async function budSaveIncome(exId,val){
  const bp=getBudRec(exId);
  bp.income=+val||0;
  // Auto-calculate jars
  bp.jars={};JARS.forEach(j=>{bp.jars[j.k]=Math.round(bp.income*j.pct/100);});
  bp.at=new Date().toISOString();
  await putRec(bp);budgetRender(el("main"));
}

// Fixed costs
function budAddFixed(exId){
  openModal("เพิ่มรายจ่ายประจำ",`<div class="form-grid"><label>รายการ<input id="bfName" placeholder="ค่าเช่า"></label><label>จำนวน (บาท)<input type="number" id="bfAmt" placeholder="0"></label></div><button class="btn-pri" onclick="budSaveFixed('${exId}')">เพิ่ม</button>`);
}
async function budSaveFixed(exId){
  const bp=getBudRec(exId);
  if(!bp.fixed)bp.fixed=[];
  bp.fixed.push({name:(el("bfName")||{}).value||"",amt:+(el("bfAmt")||{}).value||0});
  bp.at=new Date().toISOString();
  if(await putRec(bp)){closeModal();budgetRender(el("main"));notify("เพิ่มแล้ว","ok");}
}
async function budDelFixed(exId,i){
  const bp=getBudRec(exId);bp.fixed.splice(i,1);bp.at=new Date().toISOString();
  await putRec(bp);budgetRender(el("main"));
}

// Daily budget
function budAddDaily(exId){
  openModal("เพิ่มรายจ่ายวัน",`<div class="form-grid"><label>รายการ<input id="bdName" placeholder="อาหาร"></label><label>จำนวน (บาท)<input type="number" id="bdAmt" placeholder="0"></label></div><button class="btn-pri" onclick="budSaveDaily('${exId}')">เพิ่ม</button>`);
}
async function budSaveDaily(exId){
  const bp=getBudRec(exId);
  if(!bp.daily)bp.daily=[];
  bp.daily.push({name:(el("bdName")||{}).value||"",amt:+(el("bdAmt")||{}).value||0});
  bp.at=new Date().toISOString();
  if(await putRec(bp)){closeModal();budgetRender(el("main"));notify("เพิ่มแล้ว","ok");}
}
async function budDelDaily(exId,i){
  const bp=getBudRec(exId);bp.daily.splice(i,1);bp.at=new Date().toISOString();
  await putRec(bp);budgetRender(el("main"));
}

// Expenses
function budAddExp(exId){
  const catInputs=EXP_CATS.map((c,i)=>`<label>${c}<input type="number" id="beC${i}" placeholder="0"></label>`).join("");
  openModal("เพิ่มรายจ่าย",`<div class="form-grid"><label>วันที่<input type="number" id="beDay" min="1" max="31" value="${new Date().getDate()}"></label><label>รายละเอียด<input id="beDesc"></label>${catInputs}</div><button class="btn-pri" onclick="budSaveExp('${exId}')">เพิ่ม</button>`,{wide:true});
}
async function budSaveExp(exId){
  const cats=EXP_CATS.map((_,i)=>+(el("beC"+i)||{}).value||0);
  const obj={_id:uuid(),t:"expense",ex:exId,year:budYear,month:budMonth,day:+(el("beDay")||{}).value||1,desc:(el("beDesc")||{}).value||"",cats,at:new Date().toISOString()};
  secs.push(obj);
  if(await putRec(obj)){closeModal();budgetRender(el("main"));notify("เพิ่มแล้ว","ok");}
}
async function budDelExp(id){
  const r=secs.find(x=>x._id===id);
  if(r&&await delRec(r,"ลบรายจ่ายนี้?")){secs=secs.filter(x=>x._id!==id);budgetRender(el("main"));}
}
