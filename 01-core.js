// ===== Executive Planner v1.0.0 — Core Module =====
// ระบบงานเลขานุการผู้บริหารระดับสูง · ใช้ฐานข้อมูลเดียวกับ Prime Planner
// ข้อมูล: rows(id, uid, kind, data, updated_at) · kind="sec" · data.t = appt|req|doc|trip|dir
const EP_VERSION="1.0.0";
const EP_DATE="14 ธ.ค. 2026";
const EP_NAME="Executive Planner";

// ===== Constants =====
const MTH=["ม.ค.","ก.พ.","มี.ค.","เม.ย.","พ.ค.","มิ.ย.","ก.ค.","ส.ค.","ก.ย.","ต.ค.","พ.ย.","ธ.ค."];
const MTHFULL=["มกราคม","กุมภาพันธ์","มีนาคม","เมษายน","พฤษภาคม","มิถุนายน","กรกฎาคม","สิงหาคม","กันยายน","ตุลาคม","พฤศจิกายน","ธันวาคม"];
const DOW=["อา","จ","อ","พ","พฤ","ศ","ส"];
const DOWFULL=["อาทิตย์","จันทร์","อังคาร","พุธ","พฤหัสบดี","ศุกร์","เสาร์"];

// ===== Appointment Types (เฟส 1) =====
const APPT_TYPES=[
  {k:"meet_online", label:"ประชุมออนไลน์", icon:"🖥", desc:"Zoom / Teams / Google Meet"},
  {k:"meet_onsite", label:"ประชุม (เดินทาง)", icon:"🚗", desc:"ต้องเดินทาง เผื่อเวลาได้"},
  {k:"travel",      label:"เดินทาง / ทริป", icon:"✈", desc:"เดินทางไปราชการ / ดูงาน"},
  {k:"personal",    label:"ส่วนตัว", icon:"🔒", desc:"ซ่อนรายละเอียดจากผู้ดูได้"}
];
const apptTypeLabel=k=>(APPT_TYPES.find(x=>x.k===k)||{}).label||k;
const apptTypeIcon=k=>(APPT_TYPES.find(x=>x.k===k)||{}).icon||"📅";

// ===== Appointment Status =====
const APST={confirmed:["ยืนยันแล้ว","s-done"],pending:["รอตอบรับ","s-wait"],moved:["เลื่อน","s-over"],cancelled:["ยกเลิก","s-over"]};
const RQST={new:["รอจัดคิว","s-wait"],hold:["พักไว้","s-wait"],booked:["จัดคิวแล้ว","s-done"],declined:["ปฏิเสธ/เลื่อน","s-over"]};
const URG={high:["ด่วน","s-over"],normal:["ปกติ","s-wait"],low:["ไม่เร่ง","s-done"]};

// ===== Roles =====
const ROLES={
  secretary: {label:"เลขานุการ", canEdit:true, canDelete:true, canExport:true, canManageExec:true},
  assistant: {label:"ผู้ช่วยเลขา", canEdit:true, canDelete:false, canExport:true, canManageExec:false},
  viewer:    {label:"ผู้บริหาร (ดูอย่างเดียว)", canEdit:false, canDelete:false, canExport:false, canManageExec:false}
};

// ===== Repeat patterns =====
const SEC_REP=[["","ไม่ซ้ำ"],["d","ทุกวัน"],["wd","ทุกวันทำงาน (จ.–ศ.)"],["w","ทุกสัปดาห์"],["m","ทุกเดือน (วันที่เดิม)"],["y","ทุกปี (วันที่เดิม)"]];

// ===== Color palette for executives =====
const SEC_COL=["#7A9FDC","#8BD5C3","#E8A84C","#D96B7E","#9B8FDB","#5CBDB3","#E8A0C0","#A69BBF"];

// ===== Icons =====
const ICON={
  check:'<path d="M5 13l4 4 10-10"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  cal:'<rect x="3.5" y="5" width="17" height="15" rx="4.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
  print:'<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="8" rx="2"/><path d="M7 14h10v6H7z"/>',
  copy:'<rect x="4" y="8" width="11" height="13" rx="2"/><path d="M9 8V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-3"/>',
  export:'<path d="M12 3v12M6 9l6-6 6 6"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  users:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.3"/><path d="M3 20c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5"/><path d="M17 13.5c2.3 0 4 1.7 4 3.5"/>',
  set:'<circle cx="12" cy="12" r="3.2"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7.5 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 15a2 2 0 1 1 0-4 1.6 1.6 0 0 0 1.6-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 11 3a2 2 0 1 1 4 0 1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 21 11a2 2 0 1 1 0 4z"/>',
  img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="m21 15-5-5L5 21"/>',
  text:'<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M9 9h1M9 13h6M9 17h6"/>'
};
const svg=(p,s=18)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;

// ===== Utilities =====
const el=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const uuid=()=>crypto.randomUUID?crypto.randomUUID():"id"+Date.now()+Math.random().toString(36).slice(2);
const isoOf=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const today=()=>isoOf(new Date());
const addDays=(iso,n)=>{ const d=new Date(iso+"T00:00:00"); d.setDate(d.getDate()+n); return isoOf(d); };
const dowOf=iso=>new Date(iso+"T00:00:00").getDay();
const dimOf=(y,m)=>new Date(y,m+1,0).getDate();
const toMin=s=>{ const m=/^(\d{1,2}):(\d{2})/.exec(s||""); return m?(+m[1])*60+(+m[2]):null; };
const toHM=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(m%60).padStart(2,"0");
const fmtDate=d=>{if(!d)return"";const x=new Date(d);return x.getDate()+" "+MTH[x.getMonth()]+(x.getFullYear()!==new Date().getFullYear()?" "+(x.getFullYear()+543):"");};
const fmtDateFull=d=>{if(!d)return"";const x=new Date(d);return DOWFULL[x.getDay()]+"ที่ "+x.getDate()+" "+MTHFULL[x.getMonth()]+" "+(x.getFullYear()+543);};
const fmtTime=v=>/^\d{1,2}:\d{2}$/.test(v||"")?(v.length===4?"0"+v:v)+" น.":"";
const daysTo=iso=>{const a=new Date();a.setHours(0,0,0,0);return Math.round((new Date(iso+"T00:00:00")-a)/864e5);};

// ===== Theme =====
let theme={mode:"auto"};
try{const t=localStorage.getItem("ep-theme");if(t)theme=JSON.parse(t);}catch(e){}
function isNight(){const h=new Date().getHours();return theme.mode==="dark"?true:theme.mode==="light"?false:(h>=18||h<6);}
function applyTheme(){
  const night=isNight(), s=document.documentElement.style;
  document.documentElement.setAttribute("data-night",night?"1":"0");
  if(night){
    s.setProperty("--paper","#1a1625"); s.setProperty("--card","#231e30");
    s.setProperty("--line","rgba(255,255,255,.08)"); s.setProperty("--line-2","rgba(255,255,255,.14)");
    s.setProperty("--ink","#e8e4ef"); s.setProperty("--ink-2","#a89ec4"); s.setProperty("--ink-3","#6b6183");
    s.setProperty("--accent","#b8a9e8"); s.setProperty("--accent-2","#9b8ad8"); s.setProperty("--accent-soft","rgba(184,169,232,.12)");
    s.setProperty("--ok","#7ecba1"); s.setProperty("--ok-soft","rgba(126,203,161,.12)");
    s.setProperty("--run","#f0c87a"); s.setProperty("--run-soft","rgba(240,200,122,.12)");
    s.setProperty("--wait","#a89ec4"); s.setProperty("--wait-soft","rgba(168,158,196,.1)");
    s.setProperty("--over","#e88b9a"); s.setProperty("--over-soft","rgba(232,139,154,.12)");
    s.setProperty("--pink","#e8a0c0"); s.setProperty("--pink-soft","rgba(232,160,192,.12)");
    document.documentElement.style.colorScheme="dark";
  }else{
    s.setProperty("--paper","#F8F5FF"); s.setProperty("--card","#ffffff");
    s.setProperty("--line","#E8E2F0"); s.setProperty("--line-2","#D4CBDF");
    s.setProperty("--ink","#2D2440"); s.setProperty("--ink-2","#6B5F80"); s.setProperty("--ink-3","#A69BBF");
    s.setProperty("--accent","#7C6DC8"); s.setProperty("--accent-2","#9B8FDB"); s.setProperty("--accent-soft","rgba(124,109,200,.08)");
    s.setProperty("--ok","#5CB88A"); s.setProperty("--ok-soft","#E5F7EE");
    s.setProperty("--run","#E8A84C"); s.setProperty("--run-soft","#FFF5E0");
    s.setProperty("--wait","#A69BBF"); s.setProperty("--wait-soft","#F3F0F8");
    s.setProperty("--over","#D96B7E"); s.setProperty("--over-soft","#FDEDF0");
    s.setProperty("--pink","#E8A0C0"); s.setProperty("--pink-soft","#FFF0F6");
    document.documentElement.style.colorScheme="light";
  }
}
setInterval(()=>{if(theme.mode==="auto")applyTheme();},60000);

// ===== Supabase Config (anon key — ไม่ใส่ service_role ฝั่ง client) =====
const CFG={url:"https://bakdblnqllcoltbgbwpe.supabase.co",key:"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJha2RibG5xbGxjb2x0Ymdid3BlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODg1MTEwMjAsImV4cCI6MjEwNDA4NzAyMH0.gUz4M0BW1c62dnwGwmFNLbGNKOXUVs--TFuvD7TSsLQ"};
let SB=null, uid=null, userRole="secretary";

// ===== Data =====
let secs=[], secEx=[], secPin=null;
const cache={sec:new Map(), meta:new Map()};

// ===== DB Abstraction =====
const DB={
  collection(kind){ return {
    doc(id){ return {
      async set(data){
        cache.sec.set(id,data);
        const {error}=await SB.from("rows").upsert({id,uid,kind,data,updated_at:new Date().toISOString()});
        if(error){cache.sec.delete(id);throw error;}
      },
      async delete(){
        cache.sec.delete(id);
        const {error}=await SB.from("rows").delete().eq("id",id).eq("uid",uid);
        if(error)throw error;
      }
    };}
  };},
  doc(path){ const [kind,id]=path.split("/"); return {
    async set(data){
      cache.meta.set(id,data);
      const {error}=await SB.from("rows").upsert({id:path,uid,kind:"meta",data,updated_at:new Date().toISOString()});
      if(error){throw error;}
    },
    async get(){
      const d=cache.meta.get(id);
      return {exists:!!d,data:()=>d};
    }
  };}
};

// ===== Permission helpers =====
const canEdit=()=>ROLES[userRole]?.canEdit!==false;
const canDelete=()=>ROLES[userRole]?.canDelete!==false;
const canExport=()=>ROLES[userRole]?.canExport!==false;
const canManageExec=()=>ROLES[userRole]?.canManageExec!==false;

// ===== Error handling =====
function explainErr(e){
  if(!e)return{title:"เกิดข้อผิดพลาด",msg:""};
  const m=e.message||e.msg||String(e);
  if(m.includes("JWT")||m.includes("auth"))return{title:"เซสชันหมดอายุ",msg:"กรุณาล็อกอินใหม่"};
  if(m.includes("network")||m.includes("fetch"))return{title:"ไม่มีอินเทอร์เน็ต",msg:"ลองอีกครั้งเมื่อออนไลน์"};
  return{title:"บันทึกไม่สำเร็จ",msg:m};
}

// ===== Recurring appointments =====
const repTxt=r=>{ if(!r||!r.rep)return "";
  const n=+r.repn||1, u={d:"วัน",w:"สัปดาห์",m:"เดือน",y:"ปี"};
  const t=r.rep==="wd"?"ทุกวันทำงาน":(n>1?"ทุก "+n+" "+u[r.rep]:"ทุก"+u[r.rep]);
  return t+(r.repend?" · ถึง "+fmtDate(r.repend):" · ไม่สิ้นสุด"); };

function occursOn(r,iso){
  if(!r.rep)return r.date===iso;
  if(!r.date||iso<r.date)return false;
  if(r.repend&&iso>r.repend)return false;
  if((r.repx||[]).indexOf(iso)>=0)return false;
  const n=Math.max(1,+r.repn||1), a=new Date(r.date+"T00:00:00"), b=new Date(iso+"T00:00:00"), dd=Math.round((b-a)/864e5);
  if(r.rep==="d")return dd%n===0;
  if(r.rep==="wd"){ const w=b.getDay(); return w>=1&&w<=5; }
  if(r.rep==="w")return dd%(7*n)===0;
  const dom=Math.min(a.getDate(),dimOf(b.getFullYear(),b.getMonth()));
  if(r.rep==="m"){ const mm=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth(); return mm>=0&&mm%n===0&&b.getDate()===dom; }
  if(r.rep==="y"){ const yy=b.getFullYear()-a.getFullYear(); return yy>=0&&yy%n===0&&b.getMonth()===a.getMonth()&&b.getDate()===dom; }
  return false;
}
function apptsOn(iso){ return secs.filter(r=>r.t==="appt"&&occursOn(r,iso)).map(r=>r.rep?Object.assign({},r,{date:iso,_od:iso,_ser:true}):r); }

// ===== Conflict detection =====
const WH=[510,1050]; // 8:30–17:30
function blocks(ex,iso,skip){
  return apptsOn(iso).filter(r=>r.ex===ex&&r.status!=="cancelled"&&r.status!=="moved"&&r._id!==skip)
    .map(r=>{const a=toMin(r.st);if(a===null)return null;const b=toMin(r.en);return{a:a-(+r.buf||0),b:b!==null?b:a+60,r};})
    .filter(Boolean).sort((x,y)=>x.a-y.a);
}
function conflicts(r){
  const a=toMin(r.st);if(a===null||r.status==="cancelled"||r.status==="moved")return[];
  const b0=toMin(r.en),b=b0!==null?b0:a+60,a2=a-(+r.buf||0);
  return blocks(r.ex,r.date,r._id).filter(x=>a2<x.b&&b>x.a).map(x=>x.r);
}
function freeSlots(ex,iso,min){
  min=min||30;let cur=WH[0];const out=[];
  blocks(ex,iso).forEach(x=>{if(x.a-cur>=min)out.push([cur,x.a]);cur=Math.max(cur,x.b);});
  if(WH[1]-cur>=min)out.push([cur,WH[1]]);return out;
}
function suggest(ex,fromIso,dur,buf){
  dur=dur||60;buf=buf||0;
  for(let i=0;i<30;i++){
    const d=addDays(fromIso,i),w=dowOf(d);
    if(w===0||w===6||tripOn(ex,d))continue;
    const g=freeSlots(ex,d,dur+buf).find(x=>x[1]-x[0]>=dur+buf);
    if(g)return{date:d,st:toHM(g[0]+buf),en:toHM(g[0]+buf+dur)};
  }return null;
}
const tripOn=(ex,iso)=>secs.find(r=>r.t==="trip"&&r.ex===ex&&r.status!=="cancelled"&&r.from&&r.from<=iso&&iso<=(r.to||r.from));

// ===== Executive helpers =====
const ex1=id=>secEx.find(x=>x.id===id);
const exName=id=>{const e=ex1(id);return e?e.name:"(ไม่พบ)";};
const exChip=id=>{const e=ex1(id);return e?`<b class="ex-chip" style="--c:${e.color||"#6b7a89"}">${esc(e.name)}</b>`:"";};
const exOpts=()=>secEx.map(e=>[e.id,e.name]);

// ===== CRUD helpers =====
async function putRec(rec){
  try{const id=rec._id,d=Object.assign({},rec);delete d._id;
    await DB.collection("sec").doc(id).set(d);return true;
  }catch(e){const x=explainErr(e);notify(x.title,"error");return false;}
}
async function delRec(rec,msg){
  if(!(await confirm2((msg||"ลบรายการนี้ถาวรเลยไหมคะ?")+"<br><small>(ไม่มีถังขยะ)</small>","ลบ")))return false;
  try{await DB.collection("sec").doc(rec._id).delete();return true;}catch(e){return false;}
}
const newRec=(t,extra)=>Object.assign({_id:uuid(),t,ex:ST.ex!=="all"?ST.ex:(secEx[0]&&secEx[0].id)||"",at:new Date().toISOString()},extra||{});

// ===== App State =====
const ST={
  view:"queue",   // queue | req | doc | trip | set | yearly | daily | habit | budget | projects
  tab:"queue",    // current tab
  ex:"all",       // selected executive filter
  day:"",         // selected day
  unl:false,      // PIN unlocked
  last:Date.now(),// last touch for auto-lock
  fails:0,        // PIN failures
  until:0,        // lockout until
  q:"",           // search query
  mini:"",        // mini calendar month
  yr:new Date().getFullYear(),
  mo:new Date().getMonth(),
};

// ===== Auto-Draft System (localStorage backup) =====
const DRAFT={
  save(key,data){try{localStorage.setItem("ep_draft_"+key,JSON.stringify({data,ts:Date.now()}));}catch(e){}},
  load(key){try{const s=localStorage.getItem("ep_draft_"+key);if(!s)return null;const d=JSON.parse(s);if(Date.now()-d.ts>86400000)return DRAFT.clear(key),null;return d.data;}catch(e){return null;}},
  clear(key){try{localStorage.removeItem("ep_draft_"+key);}catch(e){}},
  clearAll(){try{Object.keys(localStorage).filter(k=>k.startsWith("ep_draft_")).forEach(k=>localStorage.removeItem(k));}catch(e){}}
};
// Auto-save visible form inputs every 3s
let _draftTimer=null;
function draftWatch(formKey){
  if(_draftTimer)clearInterval(_draftTimer);
  _draftTimer=setInterval(()=>{
    const inputs=document.querySelectorAll(".dlg input,.dlg select,.dlg textarea");
    if(!inputs.length){clearInterval(_draftTimer);return;}
    const data={};
    inputs.forEach(inp=>{if(inp.id)data[inp.id]=inp.type==="checkbox"?inp.checked:inp.value;});
    DRAFT.save(formKey,data);
  },3000);
}
function draftRestore(formKey){
  const d=DRAFT.load(formKey);
  if(!d)return false;
  setTimeout(()=>{
    Object.entries(d).forEach(([id,val])=>{
      const inp=el(id);
      if(!inp)return;
      if(inp.type==="checkbox")inp.checked=val;
      else inp.value=val;
    });
  },50);
  return true;
}

// ===== Sticker Picker =====
const STICKERS={
  "📋 งาน":["📋","✅","❌","⏰","📌","🎯","💡","⚡","🔥","✨","📝","📎"],
  "😊 อารมณ์":["😊","😄","🥰","😴","😤","🤔","💪","🙏","❤️","💜","🌟","🎉"],
  "🏢 ออฟฟิศ":["📊","📈","💼","🖥","📞","📧","🏢","🤝","📅","🗂","💰","🏆"],
  "🌿 ธรรมชาติ":["🌸","🌿","☀️","🌙","⭐","🌈","🍃","🌺","🦋","🌻","💐","🍀"],
  "☕ ไลฟ์สไตล์":["☕","🧘","🏃","🎵","📚","✈️","🍽","💤","🛒","🎨","💅","🧡"]
};
function stickerPicker(targetId){
  let html='<div class="sticker-wrap">';
  for(const[cat,list]of Object.entries(STICKERS)){
    html+=`<div class="sticker-cat"><small>${cat}</small><div class="sticker-row">${list.map(s=>`<button class="sticker-btn" onclick="insertSticker('${targetId}','${s}')">${s}</button>`).join("")}</div></div>`;
  }
  html+='</div>';
  return html;
}
function insertSticker(targetId,emoji){
  const inp=el(targetId);
  if(!inp)return;
  const pos=inp.selectionStart||inp.value.length;
  inp.value=inp.value.slice(0,pos)+emoji+inp.value.slice(pos);
  inp.focus();
  inp.selectionStart=inp.selectionEnd=pos+emoji.length;
}
function filteredExecs(){
  return ST.ex==="all"?secEx:secEx.filter(e=>e.id===ST.ex);
}
