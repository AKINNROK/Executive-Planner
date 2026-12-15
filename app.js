// ===== Executive Planner v1.1.0 — Core Module =====
// ระบบงานเลขานุการผู้บริหารระดับสูง · ใช้ฐานข้อมูลเดียวกับ Prime Planner
// ข้อมูล: rows(id, uid, kind, data, updated_at) · kind="sec" · data.t = appt|req|doc|trip|dir
const EP_VERSION="1.1.0";
const EP_DATE="15 ธ.ค. 2026";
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
// ===== Executive Planner — Queue Views (Day / Week / Month) + Forms =====

// ===== Sub-views =====
let qView="day"; // day|week|month

function queueRender(c){
  if(!ST.day)ST.day=today();
  const toolbar=`<div class="q-toolbar"><div class="q-views"><button class="chip ${qView==="day"?"active":""}" onclick="qSwitch('day')">วัน</button><button class="chip ${qView==="week"?"active":""}" onclick="qSwitch('week')">สัปดาห์</button><button class="chip ${qView==="month"?"active":""}" onclick="qSwitch('month')">เดือน</button></div><div class="q-nav"><button class="btn-icon" onclick="qNav(-1)">◀</button><b class="q-date" onclick="qToday()">${qDateLabel()}</b><button class="btn-icon" onclick="qNav(1)">▶</button></div><div class="q-actions">${canEdit()?`<button class="btn-pri btn-sm" onclick="apptNew()">+ นัดหมาย</button>`:""}<button class="btn-icon" title="พิมพ์" onclick="printDay()">${svg(ICON.print,18)}</button><button class="btn-icon" title="คัดลอก" onclick="copyDay()">${svg(ICON.copy,18)}</button><button class="btn-icon" title="ส่ง LINE" onclick="exportLine()">${svg(ICON.export,18)}</button></div></div>`;
  let body="";
  switch(qView){
    case "day":   body=dayView(); break;
    case "week":  body=weekView(); break;
    case "month": body=monthView(); break;
  }
  c.innerHTML=toolbar+body;
}
function qSwitch(v){qView=v;renderMain();}
function qNav(d){
  if(qView==="day")ST.day=addDays(ST.day,d);
  else if(qView==="week")ST.day=addDays(ST.day,d*7);
  else{const dt=new Date(ST.day+"T00:00:00");dt.setMonth(dt.getMonth()+d);ST.day=isoOf(dt);}
  renderMain();
}
function qToday(){ST.day=today();renderMain();}
function qDateLabel(){
  const d=new Date(ST.day+"T00:00:00");
  if(qView==="day")return DOWFULL[d.getDay()]+"ที่ "+d.getDate()+" "+MTH[d.getMonth()]+" "+(d.getFullYear()+543);
  if(qView==="week"){const s=weekStart(ST.day),e=addDays(s,6);return fmtDate(s)+" – "+fmtDate(e);}
  return MTHFULL[d.getMonth()]+" "+(d.getFullYear()+543);
}

// ===== Day View =====
function dayView(){
  const execs=filteredExecs();
  if(!execs.length)return "<p class='muted'>ยังไม่มีรายชื่อผู้บริหาร — เพิ่มในตั้งค่า</p>";
  return execs.map(ex=>{
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id).sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    const rows=appts.length?appts.map(r=>apptRow(r)).join(""):"<div class='empty-slot'>— ว่าง —</div>";
    const free=freeSlots(ex.id,ST.day);
    const freeHtml=free.length?`<div class="free-slots">${free.map(s=>`<span class="free-chip">${toHM(s[0])}–${toHM(s[1])}</span>`).join("")}</div>`:"";
    return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>${appts.length} รายการ</small></div>${rows}${freeHtml}</div>`;
  }).join("");
}

function apptRow(r){
  const st=r.st?fmtTime(r.st):"";
  const en=r.en?fmtTime(r.en):"";
  const time=st?(en?st+"–"+en:st):"ทั้งวัน";
  const [stLabel,stCls]=APST[r.status]||["",""];
  const icon=apptTypeIcon(r.apptType||"");
  const conf=conflicts(r);
  const warn=conf.length?`<span class="conflict-warn" title="ชนกับ ${conf.map(x=>esc(x.title||"")).join(", ")}">⚠</span>`:"";
  const rep=r.rep?`<small class="rep-badge" title="${esc(repTxt(r))}">🔄</small>`:"";
  const prv=r.apptType==="personal"&&userRole==="viewer";
  const title=prv?"(ส่วนตัว)":esc(r.title||"ไม่มีหัวข้อ");
  const sub=prv?"":(r.loc?`<small>📍 ${esc(r.loc)}</small>`:"")+(r.link?`<small>🔗 ลิงก์</small>`:"")+(r.buf?`<small>+${r.buf}นาที เผื่อเดินทาง</small>`:"");
  return `<div class="appt-row s-${stCls}" onclick="apptDetail('${r._id}')">${warn}<div class="appt-time">${time}</div><div class="appt-info"><span class="appt-title">${icon} ${title} ${rep}</span>${sub?`<div class="appt-sub">${sub}</div>`:""}</div><span class="badge ${stCls}">${stLabel}</span></div>`;
}

// ===== Week View =====
function weekStart(iso){
  const d=new Date(iso+"T00:00:00"), w=d.getDay();
  d.setDate(d.getDate()-(w===0?6:w-1)); // Mon start
  return isoOf(d);
}
function weekView(){
  const start=weekStart(ST.day);
  const execs=filteredExecs();
  if(!execs.length)return "<p class='muted'>เพิ่มผู้บริหารก่อน</p>";
  const days=[];for(let i=0;i<7;i++)days.push(addDays(start,i));
  const isT=today();
  return `<div class="week-grid"><div class="week-header"><div class="week-corner"></div>${days.map(d=>`<div class="week-col-head ${d===isT?"today":""}">${DOW[dowOf(d)]}<br>${new Date(d+"T00:00:00").getDate()}</div>`).join("")}</div>${execs.map(ex=>`<div class="week-row"><div class="week-ex">${exChip(ex.id)}</div>${days.map(d=>{const a=apptsOn(d).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((x,y)=>(toMin(x.st)||0)-(toMin(y.st)||0));return`<div class="week-cell ${d===isT?"today":""}" onclick="ST.day='${d}';qSwitch('day')">${a.slice(0,3).map(r=>`<div class="week-appt" style="--c:${ex.color||"#6b7a89"}" title="${esc(r.title||"")}">${r.st||""} ${esc((r.title||"").slice(0,12))}</div>`).join("")}${a.length>3?`<small>+${a.length-3}</small>`:""}</div>`;}).join("")}</div>`).join("")}</div>`;
}

// ===== Month View =====
function monthView(){
  const d=new Date(ST.day+"T00:00:00"), y=d.getFullYear(), m=d.getMonth();
  const dim=dimOf(y,m), first=new Date(y,m,1).getDay();
  const off=first===0?6:first-1; // Mon-start offset
  const isT=today();
  const execs=filteredExecs();
  let cells="";
  for(let i=0;i<off;i++)cells+="<div class='m-cell empty'></div>";
  for(let dd=1;dd<=dim;dd++){
    const iso=`${y}-${String(m+1).padStart(2,"0")}-${String(dd).padStart(2,"0")}`;
    const cnt=execs.reduce((s,ex)=>s+apptsOn(iso).filter(r=>r.ex===ex.id&&r.status!=="cancelled").length,0);
    cells+=`<div class="m-cell ${iso===isT?"today":""}" onclick="ST.day='${iso}';qSwitch('day')"><span class="m-day">${dd}</span>${cnt?`<span class="m-cnt">${cnt}</span>`:""}</div>`;
  }
  return `<div class="month-grid"><div class="m-header">${["จ","อ","พ","พฤ","ศ","ส","อา"].map(x=>`<div class="m-hd">${x}</div>`).join("")}</div><div class="m-body">${cells}</div></div>`;
}

// ===== Filtered execs =====
function filteredExecs(){return ST.ex==="all"?secEx:secEx.filter(e=>e.id===ST.ex);}

// ===== Appointment Form =====
function apptNew(){
  const r=newRec("appt",{date:ST.day,st:"09:00",en:"10:00",status:"pending",apptType:"meet_online"});
  apptForm(r,true);
}
function apptDetail(id){
  const r=secs.find(x=>x._id===id);
  if(!r)return;
  if(canEdit())apptForm(r,false);
  else apptView(r);
}
function apptView(r){
  const h=`<div class="detail-view"><p><b>${apptTypeIcon(r.apptType)} ${esc(r.title||"")}</b></p><p>${fmtDate(r.date)} ${fmtTime(r.st)}–${fmtTime(r.en)}</p><p>ผู้บริหาร: ${exName(r.ex)}</p><p>สถานะ: ${(APST[r.status]||[""])[0]}</p>${r.loc?`<p>📍 ${esc(r.loc)}</p>`:""}${r.link?`<p>🔗 <a href="${esc(r.link)}" target="_blank">ลิงก์ประชุม</a></p>`:""}${r.note?`<p>${esc(r.note)}</p>`:""}${r.rep?`<p>🔄 ${esc(repTxt(r))}</p>`:""}</div>`;
  openModal("รายละเอียดนัดหมาย",h);
}

function apptForm(r,isNew){
  const exOpt=secEx.map(e=>`<option value="${e.id}" ${r.ex===e.id?"selected":""}>${esc(e.name)}</option>`).join("");
  const typeOpt=APPT_TYPES.map(t=>`<option value="${t.k}" ${r.apptType===t.k?"selected":""}>${t.icon} ${t.label}</option>`).join("");
  const stOpt=Object.entries(APST).map(([k,v])=>`<option value="${k}" ${r.status===k?"selected":""}>${v[0]}</option>`).join("");
  const repOpt=SEC_REP.map(([k,v])=>`<option value="${k}" ${(r.rep||"")===k?"selected":""}>${v}</option>`).join("");
  const h=`<div class="form-grid"><label>ผู้บริหาร<select id="fEx">${exOpt}</select></label><label>ประเภท<select id="fType">${typeOpt}</select></label><label>หัวข้อ<input id="fTitle" value="${esc(r.title||"")}" placeholder="ประชุม..."></label><label>วันที่<input type="date" id="fDate" value="${r.date||ST.day}"></label><label>เวลาเริ่ม<input type="time" id="fSt" value="${r.st||""}"></label><label>เวลาสิ้นสุด<input type="time" id="fEn" value="${r.en||""}"></label><label>สถานที่<input id="fLoc" value="${esc(r.loc||"")}"></label><label>ลิงก์ Zoom/Teams<input id="fLink" value="${esc(r.link||"")}" placeholder="https://..."></label><label>เผื่อเวลาเดินทาง (นาที)<input type="number" id="fBuf" value="${r.buf||0}" min="0" step="15"></label><label>สถานะ<select id="fSt2">${stOpt}</select></label><label>ผู้เข้าร่วม<input id="fPart" value="${esc(r.participants||"")}" placeholder="คั่นด้วย ,"></label><label>ซ้ำ<select id="fRep">${repOpt}</select></label><label>ซ้ำทุก N<input type="number" id="fRepN" value="${r.repn||1}" min="1"></label><label>สิ้นสุดซ้ำ<input type="date" id="fRepEnd" value="${r.repend||""}"></label><label>หมายเหตุ<textarea id="fNote" rows="2">${esc(r.note||"")}</textarea></label></div><div class="form-actions"><button class="btn-pri" onclick="apptSave('${r._id}',${isNew})">${isNew?"สร้าง":"บันทึก"}</button>${!isNew&&canDelete()?`<button class="btn-danger" onclick="apptDel('${r._id}')">ลบ</button>`:""}<button class="btn-sec" onclick="closeModal()">ยกเลิก</button></div><div id="fConflict"></div>`;
  openModal(isNew?"สร้างนัดหมาย":"แก้ไขนัดหมาย",h,{wide:true});
  // Live conflict check
  ["fEx","fDate","fSt","fEn","fBuf"].forEach(id=>{const e=el(id);if(e)e.addEventListener("change",()=>liveConflict(r._id));});
}

function liveConflict(skip){
  const test={ex:(el("fEx")||{}).value,date:(el("fDate")||{}).value,st:(el("fSt")||{}).value,en:(el("fEn")||{}).value,buf:+(el("fBuf")||{}).value||0,_id:skip,status:"confirmed"};
  const conf=conflicts(test);
  const box=el("fConflict");
  if(box)box.innerHTML=conf.length?`<div class="warn">⚠ ชนกับ: ${conf.map(c=>esc(c.title||"")).join(", ")}</div>`:"";
}

async function apptSave(id,isNew){
  const obj={
    _id:id, t:"appt",
    ex:(el("fEx")||{}).value||"",
    apptType:(el("fType")||{}).value||"meet_online",
    title:(el("fTitle")||{}).value||"",
    date:(el("fDate")||{}).value||"",
    st:(el("fSt")||{}).value||"",
    en:(el("fEn")||{}).value||"",
    loc:(el("fLoc")||{}).value||"",
    link:(el("fLink")||{}).value||"",
    buf:+(el("fBuf")||{}).value||0,
    status:(el("fSt2")||{}).value||"pending",
    participants:(el("fPart")||{}).value||"",
    rep:(el("fRep")||{}).value||"",
    repn:+(el("fRepN")||{}).value||1,
    repend:(el("fRepEnd")||{}).value||"",
    note:(el("fNote")||{}).value||"",
    at:new Date().toISOString()
  };
  if(!obj.title.trim()){notify("ใส่หัวข้อ","warn");return;}
  if(!obj.date){notify("ใส่วันที่","warn");return;}
  if(isNew)secs.push(obj);
  else{const i=secs.findIndex(x=>x._id===id);if(i>=0)secs[i]=obj;}
  if(await putRec(obj)){closeModal();renderMain();notify(isNew?"สร้างแล้ว":"บันทึกแล้ว","ok");}
}
async function apptDel(id){
  const r=secs.find(x=>x._id===id);
  if(r&&await delRec(r)){
    secs=secs.filter(x=>x._id!==id);
    closeModal();renderMain();
  }
}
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
// ===== Executive Planner — Enhanced Daily Plan =====
// 3 Main Things + Today's Timeline + Mood + Reflection + Tomorrow's Note

const MOODS=[
  {k:"great",emoji:"😄",label:"ดีมาก"},
  {k:"good",emoji:"😊",label:"ดี"},
  {k:"okay",emoji:"😐",label:"เฉยๆ"},
  {k:"bad",emoji:"😟",label:"ไม่ดี"},
  {k:"terrible",emoji:"😢",label:"แย่"}
];

function dailyRender(c){
  if(!ST.day)ST.day=today();
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>แผนรายวัน</b><div class="q-nav"><button class="btn-icon" onclick="ST.day=addDays(ST.day,-1);dailyRender(el('main'))">◀</button><b class="q-date" onclick="ST.day=today();dailyRender(el('main'))">${fmtDateFull(ST.day)}</b><button class="btn-icon" onclick="ST.day=addDays(ST.day,1);dailyRender(el('main'))">▶</button></div></div>`;

  let body=execs.map(ex=>{
    const dp=secs.find(r=>r.t==="daily"&&r.date===ST.day&&r.ex===ex.id);
    const appts=apptsOn(ST.day).filter(r=>r.ex===ex.id&&r.status!=="cancelled").sort((a,b)=>(toMin(a.st)||0)-(toMin(b.st)||0));
    return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>แผนรายวัน</small></div><div class="daily-layout">`+
      // 3 Main Things
      `<div class="daily-col daily-left"><div class="card-box"><h4>⭐ 3 สิ่งสำคัญวันนี้</h4>${daily3Things(dp,ex.id)}</div>`+
      // Timeline
      `<div class="card-box"><h4>📋 Today's Timeline</h4>${dailyTimeline(appts,dp)}</div></div>`+
      // Right column
      `<div class="daily-col daily-right">`+
      // Mood
      `<div class="card-box"><h4>💭 Today I Feel...</h4>${dailyMood(dp,ex.id)}</div>`+
      // Reflection
      `<div class="card-box"><h4>✨ What made me...</h4>${dailyReflection(dp,ex.id)}</div>`+
      // Tomorrow
      `<div class="card-box"><h4>📝 Tomorrow's Note</h4>${dailyTomorrow(dp,ex.id)}</div>`+
      `</div></div></div>`;
  }).join("");
  c.innerHTML=toolbar+body;
}

function daily3Things(dp,exId){
  const things=dp?.things||["","",""];
  if(!canEdit()){
    return things.filter(t=>t).map((t,i)=>`<div class="daily-thing"><span class="thing-num">${i+1}</span> ${esc(t)}</div>`).join("")||"<p class='muted'>ยังไม่ได้ตั้ง</p>";
  }
  return `<div class="daily-things">${[0,1,2].map(i=>`<div class="daily-thing-row"><span class="thing-num">${i+1}</span><input class="thing-input" value="${esc(things[i]||"")}" placeholder="สิ่งสำคัญที่ ${i+1}" onchange="dailySaveField('${exId}','things',${i},this.value)"></div>`).join("")}</div>`;
}

function dailyTimeline(appts,dp){
  const hours=[];
  for(let h=6;h<=23;h++)hours.push(h);
  const notes=dp?.timeline||{};
  return `<div class="timeline">${hours.map(h=>{
    const hStr=String(h).padStart(2,"0")+":00";
    const apt=appts.find(r=>r.st&&parseInt(r.st)===h);
    const note=notes[h]||"";
    const cls=apt?"tl-has":"";
    return `<div class="tl-row ${cls}"><span class="tl-time">${hStr}</span><span class="tl-content">${apt?`${apptTypeIcon(apt.apptType||"")} ${esc(apt.title||"")}`:(note?esc(note):"")}</span></div>`;
  }).join("")}</div>`;
}

function dailyMood(dp,exId){
  const mood=dp?.mood||"";
  const moodNote=dp?.moodNote||"";
  return `<div class="mood-row">${MOODS.map(m=>`<button class="mood-btn ${mood===m.k?"active":""}" onclick="dailySaveMood('${exId}','${m.k}')" title="${m.label}">${m.emoji}</button>`).join("")}</div>${canEdit()?`<textarea class="mood-note" rows="2" placeholder="วันนี้รู้สึก..." onchange="dailySaveField('${exId}','moodNote',null,this.value)">${esc(moodNote)}</textarea>`:`<p>${esc(moodNote)}</p>`}`;
}

function dailyReflection(dp,exId){
  const ref=dp?.reflection||{smile:"",sad:"",stressed:""};
  if(!canEdit()){
    return `<div class="ref-grid"><div class="ref-box"><b>😊 smile</b><p>${esc(ref.smile)}</p></div><div class="ref-box"><b>😢 sad</b><p>${esc(ref.sad)}</p></div><div class="ref-box"><b>😤 stressed</b><p>${esc(ref.stressed)}</p></div></div>`;
  }
  return `<div class="ref-grid"><div class="ref-box"><b>😊 smile</b><textarea rows="2" onchange="dailySaveRef('${exId}','smile',this.value)">${esc(ref.smile)}</textarea></div><div class="ref-box"><b>😢 sad</b><textarea rows="2" onchange="dailySaveRef('${exId}','sad',this.value)">${esc(ref.sad)}</textarea></div><div class="ref-box"><b>😤 stressed</b><textarea rows="2" onchange="dailySaveRef('${exId}','stressed',this.value)">${esc(ref.stressed)}</textarea></div></div>`;
}

function dailyTomorrow(dp,exId){
  const note=dp?.tomorrow||"";
  if(!canEdit())return `<p>${esc(note)||"<span class='muted'>—</span>"}</p>`;
  return `<textarea rows="2" placeholder="สิ่งที่ต้องเตรียมสำหรับพรุ่งนี้..." onchange="dailySaveField('${exId}','tomorrow',null,this.value)">${esc(note)}</textarea>`;
}

// ===== Auto-save helpers =====
function getDailyRec(exId){
  let dp=secs.find(r=>r.t==="daily"&&r.date===ST.day&&r.ex===exId);
  if(!dp){dp={_id:uuid(),t:"daily",date:ST.day,ex:exId,things:["","",""],mood:"",moodNote:"",reflection:{smile:"",sad:"",stressed:""},tomorrow:"",timeline:{},at:new Date().toISOString()};secs.push(dp);}
  return dp;
}
async function dailySaveField(exId,field,idx,val){
  const dp=getDailyRec(exId);
  if(idx!==null&&idx!==undefined){if(!dp[field])dp[field]=["","",""];dp[field][idx]=val;}
  else dp[field]=val;
  dp.at=new Date().toISOString();
  await putRec(dp);
}
async function dailySaveMood(exId,mood){
  const dp=getDailyRec(exId);
  dp.mood=mood; dp.at=new Date().toISOString();
  await putRec(dp);
  dailyRender(el("main"));
}
async function dailySaveRef(exId,key,val){
  const dp=getDailyRec(exId);
  if(!dp.reflection)dp.reflection={smile:"",sad:"",stressed:""};
  dp.reflection[key]=val; dp.at=new Date().toISOString();
  await putRec(dp);
}
// ===== Executive Planner — Habit & Mood Tracker =====

const MOOD_HEARTS=["❤️","🧡","💛","💚","💙","💜","🖤","🤍"];
let habMonth=new Date().getMonth(), habYear=new Date().getFullYear();

function habitRender(c){
  const execs=filteredExecs();
  if(!execs.length){c.innerHTML="<p class='muted'>เพิ่มผู้บริหารก่อน</p>";return;}
  const toolbar=`<div class="q-toolbar"><b>Habit & Mood Tracker</b><div class="q-nav"><button class="btn-icon" onclick="habNav(-1)">◀</button><b>${MTHFULL[habMonth]} ${habYear+543}</b><button class="btn-icon" onclick="habNav(1)">▶</button></div></div>`;
  let body=execs.map(ex=>habExSection(ex)).join("");
  c.innerHTML=toolbar+body;
}
function habNav(d){
  habMonth+=d;
  if(habMonth<0){habMonth=11;habYear--;}
  if(habMonth>11){habMonth=0;habYear++;}
  habitRender(el("main"));
}

function habExSection(ex){
  const dim=dimOf(habYear,habMonth);
  // Mood row
  const moodData=habGetMoods(ex.id);
  let moodRow=`<div class="hab-mood-row"><span class="hab-label">Mood</span><div class="hab-cells">`;
  for(let d=1;d<=dim;d++){
    const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    const m=moodData[iso];
    const emoji=m?MOODS.find(x=>x.k===m)?.emoji||"":"";
    moodRow+=`<div class="hab-cell mood-cell" onclick="habMoodClick('${ex.id}','${iso}')" title="${d} ${MTH[habMonth]}">${emoji||"·"}</div>`;
  }
  moodRow+=`<div class="hab-done"></div></div></div>`;

  // Mood summary
  const moodSummary=habMoodSummary(ex.id);

  // Habits
  const habits=secs.filter(r=>r.t==="habit"&&r.ex===ex.id&&r.habType==="def");
  let habitRows=habits.map(h=>{
    const checks=habGetChecks(h._id);
    let done=0;
    let cells="";
    for(let d=1;d<=dim;d++){
      const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
      const checked=checks[iso];
      if(checked)done++;
      cells+=`<div class="hab-cell ${checked?"hab-checked":""}" onclick="habToggle('${h._id}','${iso}')">${checked?"✓":"·"}</div>`;
    }
    return `<div class="hab-habit-row"><span class="hab-label" title="${esc(h.title||"")}">${h.icon||"📌"} ${esc(h.title||"").slice(0,16)}</span><div class="hab-cells">${cells}<div class="hab-done">${done}</div></div></div>`;
  }).join("");

  return `<div class="ex-section"><div class="ex-header" style="--c:${ex.color||"#6b7a89"}">${exChip(ex.id)} <small>Habit & Mood</small></div><div class="hab-container">`+
    // Day numbers header
    `<div class="hab-header"><span class="hab-label"></span><div class="hab-cells">${Array.from({length:dim},(_, i)=>`<div class="hab-cell hab-day">${i+1}</div>`).join("")}<div class="hab-done">DONE</div></div></div>`+
    moodRow+habitRows+
    `<div class="hab-actions">${canEdit()?`<button class="btn-sec btn-sm" onclick="habAddHabit('${ex.id}')">+ เพิ่มพฤติกรรม</button>`:""}</div>`+
    moodSummary+
    `</div></div>`;
}

// ===== Mood data =====
function habGetMoods(exId){
  const out={};
  secs.filter(r=>r.t==="daily"&&r.ex===exId&&r.mood).forEach(r=>{if(r.date)out[r.date]=r.mood;});
  return out;
}
function habMoodClick(exId,iso){
  if(!canEdit())return;
  const opts=MOODS.map(m=>`<button class="mood-btn-lg" onclick="habSetMood('${exId}','${iso}','${m.k}')">${m.emoji} ${m.label}</button>`).join("");
  openModal(`อารมณ์วันที่ ${fmtDate(iso)}`,`<div class="mood-picker">${opts}</div>`);
}
async function habSetMood(exId,iso,mood){
  const dp=secs.find(r=>r.t==="daily"&&r.date===iso&&r.ex===exId);
  if(dp){dp.mood=mood;dp.at=new Date().toISOString();await putRec(dp);}
  else{const n={_id:uuid(),t:"daily",date:iso,ex:exId,mood,things:["","",""],moodNote:"",reflection:{smile:"",sad:"",stressed:""},tomorrow:"",at:new Date().toISOString()};secs.push(n);await putRec(n);}
  closeModal();habitRender(el("main"));
}

function habMoodSummary(exId){
  const dim=dimOf(habYear,habMonth);
  const moods=habGetMoods(exId);
  let counts={great:0,good:0,okay:0,bad:0,terrible:0};
  for(let d=1;d<=dim;d++){
    const iso=`${habYear}-${String(habMonth+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`;
    if(moods[iso])counts[moods[iso]]=(counts[moods[iso]]||0)+1;
  }
  // Monthly reflection
  const ref=secs.find(r=>r.t==="habit"&&r.ex===exId&&r.habType==="mref"&&r.year===habYear&&r.month===habMonth);
  return `<div class="hab-summary card-box"><div class="hab-mood-counts">${MOODS.map(m=>`<span>${m.emoji} ${counts[m.k]||0}</span>`).join("")}</div><div class="hab-ref-grid"><div class="hab-ref-box"><b>Overall, this month felt...</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','overall',this.value)">${esc(ref?.overall||"")}</textarea>`:`<p>${esc(ref?.overall||"")}</p>`}</div><div class="hab-ref-box"><b>My happiest moments</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','happy',this.value)">${esc(ref?.happy||"")}</textarea>`:`<p>${esc(ref?.happy||"")}</p>`}</div><div class="hab-ref-box"><b>A habit that made me feel good</b>${canEdit()?`<textarea rows="2" onchange="habSaveRef('${exId}','goodHabit',this.value)">${esc(ref?.goodHabit||"")}</textarea>`:`<p>${esc(ref?.goodHabit||"")}</p>`}</div></div></div>`;
}

async function habSaveRef(exId,key,val){
  let ref=secs.find(r=>r.t==="habit"&&r.ex===exId&&r.habType==="mref"&&r.year===habYear&&r.month===habMonth);
  if(!ref){ref={_id:uuid(),t:"habit",ex:exId,habType:"mref",year:habYear,month:habMonth,at:new Date().toISOString()};secs.push(ref);}
  ref[key]=val;ref.at=new Date().toISOString();
  await putRec(ref);
}

// ===== Habit definitions =====
function habAddHabit(exId){
  openModal("เพิ่มพฤติกรรม",`<div class="form-grid"><label>ชื่อ<input id="habTitle" placeholder="ดื่มน้ำ 2 ลิตร"></label><label>ไอคอน<input id="habIcon" value="📌" maxlength="2"></label></div><button class="btn-pri" onclick="habSaveHabit('${exId}')">เพิ่ม</button>`);
}
async function habSaveHabit(exId){
  const obj={_id:uuid(),t:"habit",ex:exId,habType:"def",title:(el("habTitle")||{}).value||"",icon:(el("habIcon")||{}).value||"📌",at:new Date().toISOString()};
  if(!obj.title.trim()){notify("ใส่ชื่อ","warn");return;}
  secs.push(obj);
  if(await putRec(obj)){closeModal();habitRender(el("main"));notify("เพิ่มแล้ว","ok");}
}

// ===== Habit checks =====
function habGetChecks(habId){
  const out={};
  secs.filter(r=>r.t==="habit"&&r.habType==="check"&&r.habId===habId).forEach(r=>{if(r.date)out[r.date]=true;});
  return out;
}
async function habToggle(habId,iso){
  if(!canEdit())return;
  const existing=secs.find(r=>r.t==="habit"&&r.habType==="check"&&r.habId===habId&&r.date===iso);
  if(existing){
    secs=secs.filter(x=>x._id!==existing._id);
    await DB.collection("sec").doc(existing._id).delete();
  }else{
    const obj={_id:uuid(),t:"habit",habType:"check",habId,date:iso,at:new Date().toISOString()};
    secs.push(obj);
    await putRec(obj);
  }
  habitRender(el("main"));
}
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
// ===== Executive Planner — Boot =====

async function boot(){
  applyTheme();
  // Init Supabase
  SB=supabase.createClient(CFG.url,CFG.key);
  // Get user
  const {data:{user}}=await SB.auth.getUser();
  uid=user?.id||"anon";
  // Load meta
  const {data:meta}=await SB.from("rows").select("*").eq("kind","meta").eq("uid",uid);
  (meta||[]).forEach(r=>{
    if(r.id==="meta/secex")secEx=r.data||[];
    if(r.id==="meta/secpin")secPin=r.data||null;
  });
  // Load sec data (all types: appt, req, doc, trip, dir, yearly, quarterly, daily, habit, budget, expense, project, ptask, pnote)
  const {data:rows}=await SB.from("rows").select("*").eq("kind","sec").eq("uid",uid);
  secs=(rows||[]).map(r=>Object.assign({_id:r.id},r.data));
  // Set initial day + year/month for budget/habit
  ST.day=today();
  ST.yr=new Date().getFullYear();
  ST.mo=new Date().getMonth();
  // Load lock timeout preference
  try{ST.lockTimeout=parseInt(localStorage.getItem("ep-lock-timeout"))||300000;}catch(e){ST.lockTimeout=300000;}
  // Render
  topBar(); navRender();
  if(!secPin)ST.unl=true; // no PIN set = auto unlock
  renderMain();
  // Register SW for PWA
  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("sw.js").catch(()=>{});
  }
}
document.addEventListener("DOMContentLoaded",boot);
