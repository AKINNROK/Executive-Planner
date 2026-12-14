// ===== Executive Planner — Settings Tab =====

function setRender(c){
  c.innerHTML=`<div class="set-page"><h2>${svg(ICON.set,22)} ตั้งค่า</h2><div class="set-section"><h3>${svg(ICON.users,18)} ผู้บริหาร</h3><p>จำนวน: ${secEx.length} ท่าน</p>${canManageExec()?`<button class="btn-pri" onclick="exMgrRender()">จัดการผู้บริหาร</button>`:""}</div><div class="set-section"><h3>${svg(ICON.lock,18)} PIN</h3><button class="btn-sec" onclick="pinSetup()">เปลี่ยน PIN</button></div><div class="set-section"><h3>🎨 ธีม</h3><div class="theme-row"><button class="chip ${theme.mode==="auto"?"active":""}" onclick="setTheme('auto')">อัตโนมัติ</button><button class="chip ${theme.mode==="light"?"active":""}" onclick="setTheme('light')">สว่าง</button><button class="chip ${theme.mode==="dark"?"active":""}" onclick="setTheme('dark')">มืด</button></div></div><div class="set-section"><h3>👤 บทบาทปัจจุบัน</h3><p>${ROLES[userRole]?.label||userRole}</p><small class="muted">บทบาทจริงจะผูกกับ Supabase Auth + RLS (เฟสถัดไป)</small></div><div class="set-section"><h3>ℹ เกี่ยวกับ</h3><p><b>${EP_NAME}</b> v${EP_VERSION}</p><p>${EP_DATE}</p><p class="muted">ใช้ฐานข้อมูลร่วมกับ Prime Planner</p><p class="warn">⚠ ยังไม่ได้ทดสอบบน iPad จริง</p></div><div class="set-section"><h3>🗄 ข้อมูล</h3><p>รายการทั้งหมด: ${secs.length}</p><p>นัดหมาย: ${secs.filter(r=>r.t==="appt").length} · คำขอ: ${secs.filter(r=>r.t==="req").length} · เอกสาร: ${secs.filter(r=>r.t==="doc").length} · ทริป: ${secs.filter(r=>r.t==="trip").length} · สั่งการ: ${secs.filter(r=>r.t==="dir").length}</p></div></div>`;
}

function setTheme(mode){
  theme.mode=mode;
  try{localStorage.setItem("ep-theme",JSON.stringify(theme));}catch(e){}
  applyTheme(); renderMain();
}
