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
