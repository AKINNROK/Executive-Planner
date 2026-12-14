// ===== Executive Planner — Export (LINE, Clipboard, Print, Image Card) =====

// ===== Copy schedule to clipboard =====
function copyDay(){
  const execs=filteredExecs();
  const lines=[fmtDateFull(ST.day),""];
  execs.forEach(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    lines.push(`📌 ${ex.name}`);
    if(!appts.length){lines.push("  — ว่าง —");lines.push("");return;}
    appts.forEach(r=>{
      const time=r.st?(r.en?r.st+"–"+r.en:r.st):"ทั้งวัน";
      lines.push(`  ${time} ${apptTypeIcon(r.apptType||"")} ${r.title||""}`);
      if(r.loc)lines.push(`    📍 ${r.loc}`);
      if(r.link)lines.push(`    🔗 ${r.link}`);
    });
    lines.push("");
  });
  lines.push(`— Executive Planner v${EP_VERSION}`);
  const text=lines.join("\n");
  navigator.clipboard.writeText(text).then(()=>notify("คัดลอกแล้ว","ok")).catch(()=>{
    // fallback
    const ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();notify("คัดลอกแล้ว","ok");
  });
}

// ===== Export LINE message =====
function exportLine(){
  const execs=filteredExecs();
  const lines=["📅 "+fmtDateFull(ST.day),""];
  execs.forEach(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    lines.push(`👤 ${ex.name}`);
    appts.forEach(r=>{
      const time=r.st?(r.en?r.st+"–"+r.en:r.st):"ทั้งวัน";
      const icon=apptTypeIcon(r.apptType||"");
      const st=(APST[r.status]||[""])[0];
      lines.push(`${icon} ${time} ${r.title||""} [${st}]`);
    });
    if(!appts.length)lines.push("  ว่าง");
    lines.push("");
  });
  const text=lines.join("\n");
  // Try Web Share API first (works on iPad)
  if(navigator.share){
    navigator.share({text}).catch(()=>{});
  }else{
    navigator.clipboard.writeText(text).then(()=>notify("คัดลอกสำหรับ LINE แล้ว","ok")).catch(()=>notify("ไม่สามารถคัดลอก","error"));
  }
}

// ===== Export image card (canvas → share) =====
async function exportCard(){
  const execs=filteredExecs();
  const W=800, PAD=32, LH=28;
  let H=PAD*2+50;
  execs.forEach(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled");
    H+=40+Math.max(1,appts.length)*LH+20;
  });
  const canvas=document.createElement("canvas");
  canvas.width=W; canvas.height=H;
  const ctx=canvas.getContext("2d");
  // BG
  ctx.fillStyle=isNight()?"#0d1520":"#f8fafc"; ctx.fillRect(0,0,W,H);
  // Title
  ctx.fillStyle=isNight()?"#e2e8f0":"#1e293b";
  ctx.font="bold 22px sans-serif";
  ctx.fillText("📅 "+fmtDateFull(ST.day),PAD,PAD+24);
  let y=PAD+60;
  execs.forEach(ex=>{
    ctx.fillStyle=ex.color||"#6b7a89";
    ctx.font="bold 16px sans-serif";
    ctx.fillText("👤 "+ex.name,PAD,y); y+=8;
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    ctx.font="14px sans-serif";
    ctx.fillStyle=isNight()?"#cbd5e1":"#334155";
    if(!appts.length){ctx.fillText("  — ว่าง —",PAD+16,y+LH);y+=LH;}
    appts.forEach(r=>{
      const time=r.st?(r.en?r.st+"–"+r.en:r.st):"ทั้งวัน";
      ctx.fillText(`${apptTypeIcon(r.apptType||"")} ${time}  ${r.title||""}`,PAD+16,y+LH);
      y+=LH;
    });
    y+=20;
  });
  // Footer
  ctx.fillStyle=isNight()?"#475569":"#94a3b8";
  ctx.font="11px sans-serif";
  ctx.fillText(`Executive Planner v${EP_VERSION}`,PAD,H-PAD);
  // Share / download
  canvas.toBlob(blob=>{
    if(!blob)return;
    const file=new File([blob],"schedule-"+ST.day+".png",{type:"image/png"});
    if(navigator.share&&navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:"ตารางนัดหมาย "+fmtDate(ST.day)}).catch(()=>{});
    }else{
      const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=file.name;a.click();
      notify("ดาวน์โหลดรูปแล้ว","ok");
    }
  },"image/png");
}

// ===== Print =====
function printDay(){
  const execs=filteredExecs();
  let html=`<style>@page{size:A4 portrait;margin:15mm}body{font:12px/1.5 sans-serif}table{width:100%;border-collapse:collapse;margin:8px 0}th,td{border:1px solid #ccc;padding:4px 8px;text-align:left}th{background:#f1f5f9}.ex-h{font-size:14px;font-weight:bold;margin:12px 0 4px;color:#1e293b}.hdr{font-size:16px;text-align:center;margin-bottom:8px}</style>`;
  html+=`<div class="hdr">📅 ${fmtDateFull(ST.day)}</div>`;
  execs.forEach(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    html+=`<div class="ex-h" style="color:${ex.color||"#333"}">${esc(ex.name)}</div>`;
    if(!appts.length){html+="<p>— ว่าง —</p>";return;}
    html+="<table><tr><th>เวลา</th><th>หัวข้อ</th><th>สถานที่</th><th>สถานะ</th></tr>";
    appts.forEach(r=>{
      const time=r.st?(r.en?r.st+"–"+r.en:r.st):"ทั้งวัน";
      html+=`<tr><td>${time}</td><td>${apptTypeIcon(r.apptType||"")} ${esc(r.title||"")}</td><td>${esc(r.loc||"")}</td><td>${(APST[r.status]||[""])[0]}</td></tr>`;
    });
    html+="</table>";
  });
  // Documents
  const docs=secs.filter(r=>r.t==="doc"&&!r.signed&&(ST.ex==="all"||execs.some(e=>e.id===r.ex)));
  if(docs.length){
    html+="<div class='ex-h'>📄 เอกสารรอลงนาม</div><ul>";
    docs.forEach(r=>html+=`<li>${exName(r.ex)}: ${esc(r.title||"")}${r.deadline?" (กำหนด "+fmtDate(r.deadline)+")":""}</li>`);
    html+="</ul>";
  }
  html+=`<p style="text-align:right;font-size:10px;color:#999">Executive Planner v${EP_VERSION} · พิมพ์เมื่อ ${new Date().toLocaleString("th-TH")}</p>`;
  const w=window.open("","_blank");
  w.document.write(html);
  w.document.close();
  w.focus();
  setTimeout(()=>w.print(),300);
}
