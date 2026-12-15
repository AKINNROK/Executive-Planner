// ===== Executive Planner — Navigation + PIN + Executive Manager =====

// ===== Tabs =====
const EP_TABS=[
  {k:"queue",   label:"คิวนัดหมาย", icon:ICON.cal},
  {k:"yearly",  label:"แผนปี/ไตรมาส", icon:"<path d='M19 3h-1V1h-2v2H8V1H6v2H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm0 16H5V9h14v10z'/>"},
  {k:"daily",   label:"แผนวัน", icon:"<path d='M12 2a10 10 0 100 20 10 10 0 000-20zm1 10H7v-2h6V6h2v6z'/>"},
  {k:"habit",   label:"Habit/Mood", icon:"<path d='M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.27 5.82 21 7 14.14 2 9.27l6.91-1.01z'/>"},
  {k:"budget",  label:"งบ/ค่าใช้จ่าย", icon:"<path d='M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1H6.5c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.88-4.4z'/>"},
  {k:"projects",label:"Projects", icon:"<path d='M20 6h-8l-2-2H4a2 2 0 00-2 2v12a2 2 0 002 2h16a2 2 0 002-2V8a2 2 0 00-2-2zm0 12H4V8h16v10z'/>"},
  {k:"req",     label:"คำขอ", icon:ICON.text},
  {k:"doc",     label:"เอกสาร", icon:ICON.text},
  {k:"trip",    label:"เดินทาง/สั่งการ", icon:"<path d='M12 2C8 2 5 6 5 10c0 6 7 12 7 12s7-6 7-12c0-4-3-8-7-8zm0 11a3 3 0 110-6 3 3 0 010 6z'/>"},
  {k:"set",     label:"ตั้งค่า", icon:ICON.set}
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
  el("topbar").innerHTML=`<div class="top-left"><img src="logo.png" alt="EP" class="app-logo" onclick="refreshApp()" title="รีเฟรช"><span class="app-name" onclick="refreshApp()">${EP_NAME}</span></div><div class="top-right">${exSel} <button class="btn-icon btn-today" onclick="goToday()" title="วันนี้">📅 Today</button> <button class="btn-icon" onclick="lockApp()" title="ล็อก">${svg(ICON.lock,18)}</button></div>`;
}
function filterEx(v){ ST.ex=v; renderMain(); }
// ===== Refresh app (tap logo) =====
function refreshApp(){location.reload();}
// ===== Go to today =====
function goToday(){ST.day=today();ST.tab="queue";navRender();renderMain();notify("กลับวันนี้แล้ว","ok");}

// ===== Main render dispatcher =====
function renderMain(){
  const c=el("main");
  if(!ST.unl){ pinScreen(c); return; }
  switch(ST.tab){
    case "queue":    queueRender(c); break;
    case "yearly":   yearlyRender(c); break;
    case "daily":    dailyRender(c); break;
    case "habit":    habitRender(c); break;
    case "budget":   budgetRender(c); break;
    case "projects": projectsRender(c); break;
    case "req":      reqRender(c); break;
    case "doc":      docRender(c); break;
    case "trip":     tripRender(c); break;
    case "set":      setRender(c); break;
    default: c.innerHTML="<p>เลือกเมนู</p>";
  }
}

// ===== PIN System (SHA-256, lockout, auto-lock) =====
async function hashPin(pin,salt){
  const enc=new TextEncoder().encode(salt+pin);
  const buf=await crypto.subtle.digest("SHA-256",enc);
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

let pinBuf="";
function pinScreen(c){
  pinBuf="";
  if(ST.until>Date.now()){
    const sec=Math.ceil((ST.until-Date.now())/1000);
    c.innerHTML=`<div class="pin-box"><h2>${svg(ICON.lock,28)} ล็อก</h2><p class="warn">ป้อนผิดเกินกำหนด · รอ ${sec} วินาที</p></div>`;
    setTimeout(()=>renderMain(),1000); return;
  }
  const dots=Array(6).fill(0).map((_,i)=>`<span class="pin-dot" id="pd${i}"></span>`).join("");
  const keys=[1,2,3,4,5,6,7,8,9,"bio",0,"del"].map(k=>{
    if(k==="bio")return`<button class="numpad-btn numpad-bio" onclick="tryBiometric()" title="สแกนนิ้ว">👆</button>`;
    if(k==="del")return`<button class="numpad-btn numpad-del" onclick="pinKeyDel()">⌫</button>`;
    return`<button class="numpad-btn" onclick="pinKey(${k})">${k}</button>`;
  }).join("");
  c.innerHTML=`<div class="pin-box"><img src="logo.png" alt="EP" class="pin-logo"><h2>Executive Planner ล็อกอยู่</h2><p class="pin-sub">ใส่รหัส PIN เพื่อเปิดแอป</p><div class="pin-dots">${dots}</div><div class="numpad">${keys}</div><button class="btn-pri pin-unlock-btn" onclick="pinCheckBuf()" style="margin-top:20px;width:100%;max-width:260px">ปลดล็อก</button>${secPin?'<p style="margin-top:12px"><a href="#" onclick="pinForgot();return false;" style="font-size:13px;color:var(--ink-3)">ลืมรหัส PIN?</a></p>':'<p class="hint" style="margin-top:12px">ยังไม่ตั้ง PIN</p><button class="btn-sec btn-sm" onclick="pinSetup()">ตั้ง PIN ใหม่</button>'}</div>`;
}
function pinKey(n){
  if(pinBuf.length>=6)return;
  pinBuf+=n;
  for(let i=0;i<6;i++){const d=document.getElementById("pd"+i);if(d)d.classList.toggle("filled",i<pinBuf.length);}
  if(pinBuf.length>=4&&secPin)setTimeout(()=>pinCheckBuf(),150);
}
function pinKeyDel(){
  pinBuf=pinBuf.slice(0,-1);
  for(let i=0;i<6;i++){const d=document.getElementById("pd"+i);if(d)d.classList.toggle("filled",i<pinBuf.length);}
}
async function pinCheckBuf(){
  if(!secPin){notify("ยังไม่ตั้ง PIN","warn");return;}
  const h=await hashPin(pinBuf,secPin.salt);
  if(h===secPin.hash){
    ST.unl=true;ST.fails=0;ST.last=Date.now();
    topBar();navRender();renderMain();notify("ปลดล็อกแล้ว ✨","ok");
  }else if(pinBuf.length>=6){
    ST.fails++;
    if(ST.fails>=5){ST.until=Date.now()+300000;ST.fails=0;notify("ป้อนผิด 5 ครั้ง · ล็อก 5 นาที","error");}
    else notify(`PIN ไม่ถูกต้อง (${ST.fails}/5)`,"warn");
    pinBuf="";renderMain();
  }
}
// ===== Biometric (WebAuthn) =====
async function tryBiometric(){
  if(!window.PublicKeyCredential){notify("อุปกรณ์ไม่รองรับ biometric","warn");return;}
  try{
    const credId=localStorage.getItem("ep_bio_cred");
    if(!credId){notify("ยังไม่ตั้ง biometric · ตั้งได้ในตั้งค่า","info");return;}
    const challenge=new Uint8Array(32);crypto.getRandomValues(challenge);
    const cred=await navigator.credentials.get({publicKey:{
      challenge,timeout:60000,rpId:location.hostname,
      allowCredentials:[{id:Uint8Array.from(atob(credId),c=>c.charCodeAt(0)),type:"public-key",transports:["internal"]}],
      userVerification:"required"
    }});
    if(cred){ST.unl=true;ST.fails=0;ST.last=Date.now();topBar();navRender();renderMain();notify("ปลดล็อกแล้ว 👆","ok");}
  }catch(e){notify("Biometric ไม่สำเร็จ","warn");}
}

// pinCheck via numpad (see pinCheckBuf above)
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
async function pinForgot(){
  if(!await confirm2("ลืมรหัส PIN?\n\nต้องติดต่อเลขาฯ หลัก หรือผู้ดูแลระบบ เพื่อรีเซ็ต PIN ใหม่","เข้าใจแล้ว"))return;
}
function lockApp(){ST.unl=false;renderMain();}
document.addEventListener("visibilitychange",()=>{if(document.hidden)lockApp();});
setInterval(()=>{const t=ST.lockTimeout||300000;if(t>0&&ST.unl&&Date.now()-ST.last>t)lockApp();},10000);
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
