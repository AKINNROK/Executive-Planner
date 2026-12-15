// ===== Executive Planner — Settings Tab =====

function setRender(c){
  // Auto-lock timeout options
  const lockTimes=[{v:60000,l:"1 นาที"},{v:300000,l:"5 นาที"},{v:600000,l:"10 นาที"},{v:1800000,l:"30 นาที"},{v:0,l:"ไม่ล็อกอัตโนมัติ"}];
  const curLock=ST.lockTimeout||300000;
  const lockOpts=lockTimes.map(t=>`<option value="${t.v}" ${curLock===t.v?"selected":""}>${t.l}</option>`).join("");
  // Biometric status
  const bioEnabled=!!localStorage.getItem("ep_bio_cred");
  const pinStatus=secPin?"เปิดอยู่ · เครื่องนี้":"ยังไม่ตั้ง PIN";

  c.innerHTML=`<div class="set-page"><h2>${svg(ICON.set,22)} ตั้งค่า</h2>

<div class="set-section"><h3>${svg(ICON.users,18)} ผู้บริหาร</h3><p>จำนวน: ${secEx.length} ท่าน</p>${canManageExec()?`<button class="btn-pri" onclick="exMgrRender()">จัดการผู้บริหาร</button>`:""}</div>

<div class="set-section">
  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px"><h3 style="margin:0">${svg(ICON.lock,18)} ล็อกแอปด้วยรหัส PIN</h3><span class="muted" style="font-size:12px">${pinStatus}</span></div>
  <p class="muted" style="margin-bottom:12px;font-size:12px">ทุกครั้งที่เปิดแอป (หรือกลับเข้าแอปหลังออกไปนาน) ต้องใส่ PIN ก่อนจึงจะเห็นข้อมูล · ตั้งแยกแต่ละเครื่อง · รหัสไม่ถูกส่งขึ้นอินเทอร์เน็ต</p>
  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid var(--line)">
    <span style="font-size:14px">ล็อกอีกครั้งเมื่อออกจากแอปนานเกิน</span>
    <select id="lockTimeoutSel" onchange="setLockTimeout(this.value)" style="width:auto;min-width:100px;padding:6px 10px;font-size:13px;border-radius:20px">${lockOpts}</select>
  </div>
  <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid var(--line)">
    <span style="font-size:14px">ปลดล็อกด้วย Face ID / Touch ID</span>
    <button class="chip ${bioEnabled?"active":""}" onclick="toggleBiometric()" style="min-width:60px">${bioEnabled?"เปิดใช้":"เปิดใช้"}</button>
  </div>
  <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap">
    <button class="btn-pri btn-sm" onclick="lockApp()">🔒 ล็อกตอนนี้</button>
    <button class="btn-sec btn-sm" onclick="pinSetup()">เปลี่ยน PIN</button>
    <button class="btn-danger btn-sm" onclick="pinDisable()" style="background:transparent;color:var(--over);box-shadow:none;border:1px solid var(--over)">ปิดการล็อก</button>
  </div>
</div>

<div class="set-section"><h3>🎨 ธีม</h3><div class="theme-row"><button class="chip ${theme.mode==="auto"?"active":""}" onclick="setTheme('auto')">อัตโนมัติ</button><button class="chip ${theme.mode==="light"?"active":""}" onclick="setTheme('light')">สว่าง</button><button class="chip ${theme.mode==="dark"?"active":""}" onclick="setTheme('dark')">มืด</button></div></div>

<div class="set-section"><h3>👤 บทบาทปัจจุบัน</h3><p>${ROLES[userRole]?.label||userRole}</p><small class="muted">บทบาทจริงจะผูกกับ Supabase Auth + RLS (เฟสถัดไป)</small></div>

<div class="set-section"><h3>ℹ เกี่ยวกับ</h3><p><b>${EP_NAME}</b> v${EP_VERSION}</p><p>${EP_DATE}</p><p class="muted">ใช้ฐานข้อมูลร่วมกับ Prime Planner</p><p class="warn">⚠ ยังไม่ได้ทดสอบบน iPad จริง</p></div>

<div class="set-section"><h3>🗄 ข้อมูล</h3><p>รายการทั้งหมด: ${secs.length}</p><p>นัดหมาย: ${secs.filter(r=>r.t==="appt").length} · คำขอ: ${secs.filter(r=>r.t==="req").length} · เอกสาร: ${secs.filter(r=>r.t==="doc").length} · ทริป: ${secs.filter(r=>r.t==="trip").length} · สั่งการ: ${secs.filter(r=>r.t==="dir").length}</p></div>

</div>`;
}

function setTheme(mode){
  theme.mode=mode;
  try{localStorage.setItem("ep-theme",JSON.stringify(theme));}catch(e){}
  applyTheme(); renderMain();
}

function setLockTimeout(v){
  ST.lockTimeout=parseInt(v)||300000;
  try{localStorage.setItem("ep-lock-timeout",ST.lockTimeout);}catch(e){}
  notify("ตั้งเวลาล็อกแล้ว","ok");
}

async function toggleBiometric(){
  if(!window.PublicKeyCredential){notify("อุปกรณ์ไม่รองรับ biometric","warn");return;}
  const existing=localStorage.getItem("ep_bio_cred");
  if(existing){
    if(!await confirm2("ปิดการใช้ Face ID / Touch ID?","ปิด"))return;
    localStorage.removeItem("ep_bio_cred");
    notify("ปิด biometric แล้ว","ok");
    renderMain();
    return;
  }
  // Register new biometric
  try{
    const challenge=new Uint8Array(32);crypto.getRandomValues(challenge);
    const cred=await navigator.credentials.create({publicKey:{
      challenge,
      rp:{name:"Executive Planner",id:location.hostname},
      user:{id:new Uint8Array(16),name:"secretary",displayName:"เลขาฯ"},
      pubKeyCredParams:[{type:"public-key",alg:-7}],
      authenticatorSelection:{authenticatorAttachment:"platform",userVerification:"required"},
      timeout:60000
    }});
    if(cred){
      const credId=btoa(String.fromCharCode(...new Uint8Array(cred.rawId)));
      localStorage.setItem("ep_bio_cred",credId);
      notify("เปิด biometric สำเร็จ 👆","ok");
      renderMain();
    }
  }catch(e){notify("ไม่สามารถตั้ง biometric ได้","warn");}
}

async function pinDisable(){
  if(!await confirm2("ปิดการล็อก PIN?\n\nใครก็ตามที่เปิดแอปจะเข้าถึงข้อมูลได้ทันที","ปิดการล็อก"))return;
  secPin=null;
  await DB.doc("meta/secpin").set(null);
  ST.unl=true;
  notify("ปิดการล็อก PIN แล้ว","ok");
  renderMain();
}
