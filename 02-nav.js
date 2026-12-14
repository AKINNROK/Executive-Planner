// ===== Executive Planner — Navigation + PIN + Executive Manager =====

// ===== Tabs =====
const EP_TABS=[
  {k:"queue", label:"คิวนัดหมาย", icon:ICON.cal},
  {k:"req",   label:"คำขอ/ประสานงาน", icon:ICON.text},
  {k:"doc",   label:"เอกสาร", icon:ICON.text},
  {k:"trip",  label:"เดินทาง/สั่งการ", icon:"<path d='M12 2C8 2 5 6 5 10c0 6 7 12 7 12s7-6 7-12c0-4-3-8-7-8zm0 11a3 3 0 110-6 3 3 0 010 6z'/>"},
  {k:"set",   label:"ตั้งค่า", icon:ICON.set}
];

function navRender(){
  const h=EP_TABS.map(t=>`<button class="nav-btn ${ST.tab===t.k?"active":""}" onclick="navTo('${t.k}')" aria-label="${t.label}">${svg(t.icon,20)}<span>${t.label}</span></button>`).join("");
  el("nav").innerHTML=h;
}
function navTo(tab){
  ST.tab=tab; ST.view=tab;
  navRender();
  renderMain();
}

// ===== Top bar =====
function topBar(){
  const exSel=secEx.length>1?`<select id="exFilter" onchange="filterEx(this.value)" class="ex-sel"><option value="all">ทุกท่าน</option>${secEx.map(e=>`<option value="${e.id}" ${ST.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("")}</select>`:secEx.length===1?`<b class="ex-name">${esc(secEx[0].name)}</b>`:"";
  el("topbar").innerHTML=`<div class="top-left"><span class="app-name">${EP_NAME}</span> <small class="ver">v${EP_VERSION}</small></div><div class="top-right">${exSel} <button class="btn-icon" onclick="lockApp()" title="ล็อก">${svg(ICON.lock,18)}</button></div>`;
}
function filterEx(v){ ST.ex=v; renderMain(); }

// ===== Main render dispatcher =====
function renderMain(){
  const c=el("main");
  if(!ST.unl){ pinScreen(c); return; }
  switch(ST.tab){
    case "queue": queueRender(c); break;
    case "req":   reqRender(c); break;
    case "doc":   docRender(c); break;
    case "trip":  tripRender(c); break;
    case "set":   setRender(c); break;
    default: c.innerHTML="<p>เลือกเมนู</p>";
  }
}

// ===== PIN System (SHA-256, lockout, auto-lock) =====
async function hashPin(pin,salt){
  const enc=new TextEncoder().encode(salt+pin);
  const buf=await crypto.subtle.digest("SHA-256",enc);
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

function pinScreen(c){
  if(ST.until>Date.now()){
    const sec=Math.ceil((ST.until-Date.now())/1000);
    c.innerHTML=`<div class="pin-box"><h2>${svg(ICON.lock,28)} ล็อก</h2><p class="warn">ป้อนผิดเกินกำหนด · รอ ${sec} วินาที</p></div>`;
    setTimeout(()=>renderMain(),1000); return;
  }
  c.innerHTML=`<div class="pin-box"><h2>${svg(ICON.lock,28)} ป้อน PIN</h2><p>เพื่อเข้าใช้งาน Executive Planner</p><div class="pin-row"><input type="password" id="pinIn" maxlength="6" inputmode="numeric" pattern="[0-9]*" autocomplete="off" placeholder="••••" class="pin-input"><button class="btn-pri" onclick="pinCheck()">ปลดล็อก</button></div>${!secPin?'<p class="hint">ยังไม่ตั้ง PIN — ตั้งค่าก่อน</p><button class="btn-sec" onclick="pinSetup()">ตั้ง PIN ใหม่</button>':""}</div>`;
  setTimeout(()=>{const i=el("pinIn");if(i)i.focus();},100);
}

async function pinCheck(){
  const v=(el("pinIn")||{}).value||"";
  if(!secPin){notify("ยังไม่ตั้ง PIN","warn");return;}
  const h=await hashPin(v,secPin.salt);
  if(h===secPin.hash){
    ST.unl=true; ST.fails=0; ST.last=Date.now();
    topBar(); navRender(); renderMain(); notify("ปลดล็อกแล้ว","ok");
  }else{
    ST.fails++;
    if(ST.fails>=5){ST.until=Date.now()+300000;ST.fails=0;notify("ป้อนผิด 5 ครั้ง · ล็อก 5 นาที","error");}
    else notify(`PIN ไม่ถูกต้อง (${ST.fails}/5)`,"warn");
    renderMain();
  }
}
async function pinSetup(){
  const v=prompt("ตั้ง PIN ใหม่ (4-6 หลัก):");
  if(!v||!/^\d{4,6}$/.test(v)){notify("PIN ต้องเป็นตัวเลข 4-6 หลัก","warn");return;}
  const v2=prompt("ยืนยัน PIN อีกครั้ง:");
  if(v!==v2){notify("PIN ไม่ตรงกัน","warn");return;}
  const salt=uuid().slice(0,8);
  const hash=await hashPin(v,salt);
  secPin={hash,salt};
  await DB.doc("meta/secpin").set(secPin);
  ST.unl=true; ST.last=Date.now();
  topBar(); navRender(); renderMain();
  notify("ตั้ง PIN เรียบร้อย","ok");
}
function lockApp(){ST.unl=false;renderMain();}
document.addEventListener("visibilitychange",()=>{if(document.hidden)lockApp();});
setInterval(()=>{if(ST.unl&&Date.now()-ST.last>300000)lockApp();},10000);
document.addEventListener("pointerdown",()=>{ST.last=Date.now();});
document.addEventListener("keydown",()=>{ST.last=Date.now();});

// ===== Notifications =====
function notify(msg,type){
  const d=document.createElement("div");
  d.className="toast t-"+(type||"info");
  d.textContent=msg;
  document.body.appendChild(d);
  setTimeout(()=>d.classList.add("show"),10);
  setTimeout(()=>{d.classList.remove("show");setTimeout(()=>d.remove(),300);},2500);
}

// ===== Confirm dialog =====
function confirm2(msg,okTxt){
  return new Promise(res=>{
    const ov=document.createElement("div");
    ov.className="overlay";
    ov.innerHTML=`<div class="dlg"><p>${msg}</p><div class="dlg-btns"><button class="btn-sec" id="dlgNo">ยกเลิก</button><button class="btn-danger" id="dlgYes">${okTxt||"ตกลง"}</button></div></div>`;
    document.body.appendChild(ov);
    el("dlgNo").onclick=()=>{ov.remove();res(false);};
    el("dlgYes").onclick=()=>{ov.remove();res(true);};
  });
}

// ===== Modal =====
function openModal(title,bodyHtml,opts){
  opts=opts||{};
  const ov=document.createElement("div");
  ov.className="overlay";
  ov.id="modal-ov";
  const w=opts.wide?"dlg dlg-wide":"dlg";
  ov.innerHTML=`<div class="${w}"><div class="dlg-head"><h3>${title}</h3><button class="btn-icon" onclick="closeModal()">✕</button></div><div class="dlg-body">${bodyHtml}</div></div>`;
  document.body.appendChild(ov);
  ov.querySelector(".dlg").addEventListener("click",e=>e.stopPropagation());
  ov.addEventListener("click",()=>closeModal());
}
function closeModal(){const o=el("modal-ov");if(o)o.remove();}

// ===== Executive Manager =====
function exMgrRender(){
  if(!canManageExec()){notify("ไม่มีสิทธิ์จัดการผู้บริหาร","warn");return;}
  const list=secEx.map((e,i)=>`<div class="ex-row"><span class="ex-chip" style="--c:${e.color||"#6b7a89"}">${esc(e.name)}</span><small>${e.pos||""}</small><button class="btn-icon" onclick="exEdit(${i})">✏</button><button class="btn-icon" onclick="exDel(${i})">🗑</button></div>`).join("")||"<p class='muted'>ยังไม่มีรายชื่อผู้บริหาร</p>";
  openModal("จัดการผู้บริหาร",`<div class="ex-list">${list}</div><button class="btn-pri" onclick="exAdd()">+ เพิ่มผู้บริหาร</button>`,{wide:true});
}
function exForm(e){
  e=e||{};
  openModal(e.id?"แก้ไขผู้บริหาร":"เพิ่มผู้บริหาร",`<div class="form-grid"><label>ชื่อ / ตำแหน่ง<input id="exN" value="${esc(e.name||"")}" placeholder="คุณ..."></label><label>ตำแหน่ง<input id="exP" value="${esc(e.pos||"")}" placeholder="กรรมการผู้จัดการ"></label><label>สี<input type="color" id="exC" value="${e.color||SEC_COL[secEx.length%SEC_COL.length]}"></label><label>หมายเหตุ<input id="exM" value="${esc(e.memo||"")}"></label></div><button class="btn-pri" onclick="exSave('${e.id||""}')">บันทึก</button>`);
}
function exAdd(){exForm();}
function exEdit(i){exForm(secEx[i]);}
async function exSave(id){
  const name=(el("exN")||{}).value||"";
  if(!name.trim()){notify("กรุณาใส่ชื่อ","warn");return;}
  const obj={name:name.trim(), pos:(el("exP")||{}).value||"", color:(el("exC")||{}).value||"#6b7a89", memo:(el("exM")||{}).value||""};
  if(id){const idx=secEx.findIndex(x=>x.id===id);if(idx>=0)Object.assign(secEx[idx],obj);}
  else{obj.id=uuid();secEx.push(obj);}
  await DB.doc("meta/secex").set(secEx);
  closeModal(); topBar(); renderMain(); notify("บันทึกแล้ว","ok");
}
async function exDel(i){
  if(!await confirm2(`ลบ "${esc(secEx[i].name)}" จริงหรือไม่?`,"ลบ"))return;
  secEx.splice(i,1);
  await DB.doc("meta/secex").set(secEx);
  closeModal(); topBar(); renderMain(); notify("ลบแล้ว","ok");
}
