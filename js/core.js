/* ============================================================
   core.js — 全局状态 / 三路线索引 / 经验与打卡 / 路由
   完全兼容历史 aurum_academy_v1 与 aurum-sync 云端备份
   ============================================================ */
"use strict";
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));
const dayKey = (d=new Date()) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const addDays = (k, n) => dayKey(new Date(new Date(k+"T00:00:00").getTime() + n*864e5));
const daysBetween = (a,b) => Math.round((new Date(b+"T00:00:00") - new Date(a+"T00:00:00"))/864e5);
function mulberry32(seed){ return function(){ let t = seed += 0x6D2B79F5;
  t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 持久化 ---------- */
const Store = {
  KEY: "aurum_academy_v1",
  def(){ return {
    v:4, day:null, xpToday:0, xp:0,
    track:"practical",       // practical(默认实战线) | sprint(14天速成) | classic(宏观全景)
    readMode:"plain",        // plain(默认零门槛白话导读) | full(完整专业深读) | clean(3分钟速览)
    lessons:{},              // id -> {done,best,att,mastery,last,stab}
    exams:{},                // stageId -> {best,pass,att}
    srs:{},                  // cardId -> {ease,ivl,due,reps,lapses}
    wrong:{},                // `${lesson}:${qi}` -> {lesson,qi}
    actions:{},              // lessonId -> dateKey（本课现实微行动完成记录）
    pretests:{},             // lessonId -> {pick, ok}
    constitution:{},         // 7 问个人投资宪法
    roadmap:{},              // 职场人 30 天落地执行清单（stepId -> dateKey）
    payday:null,             // 个人发薪日测算器保存参数
    journal:[], plans:[], checklist:{date:null,items:{}},
    streak:{n:0,best:0,last:null}, days:{},   // days: dateKey -> xp
    lastLessonDay:null, lastReviewDay:null, lastActionDay:null,
    grad:false, free:false
  };},
  load(){ try{ const raw = localStorage.getItem(this.KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      const merged = Object.assign(this.def(), parsed);
      if(!merged.track || !["practical","sprint","classic"].includes(merged.track)) merged.track = "practical";
      if((parsed.v || 0) < 4){ merged.readMode = "plain"; merged.v = 4; }
      if(!merged.readMode || !["plain","clean","full"].includes(merged.readMode)) merged.readMode = "plain";
      if(!merged.actions) merged.actions = {};
      if(!merged.pretests) merged.pretests = {};
      if(!merged.constitution) merged.constitution = {};
      if(!merged.roadmap) merged.roadmap = {};
      return merged;
    } }catch(e){}
    return this.def(); },
  save(){ try{ localStorage.setItem(this.KEY, JSON.stringify(S)); }catch(e){} }
};
let S = Store.load();
const save = () => Store.save();

/* ---------- 课程索引与路线视图 ---------- */
const STAGE = Object.create(null);
const LESSON = Object.create(null);
const ORDER = [];
(CURRICULUM||[]).forEach(st => {
  st.num2 = (st.lessons||[]).length;
  STAGE[st.id] = st;
  (st.lessons||[]).forEach((l,i) => {
    l.stage = st.id;
    l.order = i;
    LESSON[l.id] = l;
    ORDER.push(l.id);
  });
});

function activeTrack(){
  return (window.TRACKS && window.TRACKS[S.track]) || (window.TRACKS && window.TRACKS.practical) || { id:"classic", name:"全部课程", stages:CURRICULUM.map(s=>s.id) };
}
function trackStageIds(){
  const tr = activeTrack();
  return (tr.stages || CURRICULUM.map(s=>s.id)).filter(id => STAGE[id]);
}
function trackStages(){
  return trackStageIds().map(id => STAGE[id]);
}
function trackLessonOrder(){
  const tr = activeTrack();
  if(tr.lessons && tr.lessons.length) return tr.lessons.map(x => x.id).filter(id => LESSON[id]);
  return trackStages().flatMap(st => st.lessons.map(l => l.id));
}
function setTrack(id){
  if(!window.TRACKS || !window.TRACKS[id]) return;
  S.track = id; save();
}

function LState(id){ return S.lessons[id] || (S.lessons[id] = {done:false,best:0,att:0,mastery:0,last:0,stab:1}); }

function stageUnlocked(sid){
  if(S.free || sid === "s0" || sid === "sp") return true;
  if(S.track === "sprint") return true;
  const ids = trackStageIds();
  const i = ids.indexOf(sid);
  if(i <= 0) return true;
  const prevId = ids[i-1];
  const prev = STAGE[prevId];
  if(!prev) return true;
  const allDone = prev.lessons.every(l => LState(l.id).done);
  const ex = S.exams[prev.id];
  return Boolean(allDone && ex && ex.pass);
}

function stageInfo(sid){
  const st = STAGE[sid];
  const ls = st.lessons.map(l => LState(l.id));
  const done = ls.filter(x => x.done).length;
  const mastery = Math.round(ls.reduce((a,x)=>a+(x.done?x.mastery:0),0) / Math.max(1,st.num2));
  return { done, total: st.num2, mastery, pct: Math.round(done/st.num2*100) };
}
function nextLessonId(){
  const list = trackLessonOrder();
  return list.find(id => !LState(id).done && stageUnlocked(LESSON[id].stage))
      || list.find(id => !LState(id).done)
      || ORDER.find(id => !LState(id).done)
      || null;
}
function totalPct(){
  const list = trackLessonOrder();
  const d = list.filter(id => LState(id).done).length;
  return Math.round(d / Math.max(1, list.length) * 100);
}

/* 今日微行动是否已达成 */
function todayActionDone(){
  const t = dayKey();
  if(S.lastActionDay === t) return true;
  const chkCnt = Object.values((S.checklist && S.checklist.date === t && S.checklist.items) || {}).filter(Boolean).length;
  if(chkCnt >= 5) return true;
  if((S.journal||[]).some(j => j.date === t)) return true;
  if((S.plans||[]).some(p => p.date === t)) return true;
  return false;
}
function markActionDone(){
  S.lastActionDay = dayKey();
  save();
}

/* ---------- 薄弱诊断：错题与低分课程的阶段聚合 ---------- */
function stageWeakness(sid){
  const st = STAGE[sid]; if(!st) return { wrong:0, weak:0, danger:false };
  let wrong = 0;
  Object.keys(S.wrong).forEach(k => { const w = S.wrong[k];
    if(w && LESSON[w.lesson] && LESSON[w.lesson].stage === sid) wrong++; });
  let weak = 0;
  st.lessons.forEach(l => { const s = LState(l.id);
    if(s.done && s.best < 80) weak++; });
  return { wrong, weak, danger: stageUnlocked(sid) && (wrong >= 3 || (weak >= 2 && wrong >= 1)) };
}

/* ---------- 经验 / 等级 / 打卡 ---------- */
const LEVELS = [[0,"见习研究员"],[200,"初级分析师"],[500,"行业分析师"],[1000,"投资经理"],
                [2000,"基金经理"],[4000,"投资总监"],[8000,"首席投资官"]];
function levelInfo(){
  let i=0; LEVELS.forEach((l,j)=>{ if(S.xp>=l[0]) i=j; });
  const cur=LEVELS[i], nxt=LEVELS[i+1];
  return { name:cur[1], idx:i, nextAt:nxt?nxt[0]:null,
    pct: nxt ? Math.min(1,(S.xp-cur[0])/(nxt[0]-cur[0])) : 1 };
}
function checkin(){
  const t = dayKey();
  if(S.streak.last === t) return;
  const y = addDays(t,-1);
  S.streak.n = (S.streak.last === y) ? S.streak.n+1 : 1;
  S.streak.best = Math.max(S.streak.best, S.streak.n);
  S.streak.last = t;
}
function award(n, reason){
  S.xp += n; S.xpToday += n;
  const t = dayKey(); S.days[t] = (S.days[t]||0) + n;
  if(S.xpToday >= 25) checkin();
  save();
  if(typeof UI!=="undefined" && UI.toast) UI.toast(`+${n} XP · ${reason}`, "gold");
  App.navChips();
}

/* ---------- 每日初始化 + 记忆衰减 ---------- */
function decayAll(){
  const t = dayKey();
  Object.keys(S.lessons).forEach(id => {
    const st = S.lessons[id];
    if(st.mastery > 0 && st.last){
      const dd = Math.max(0, daysBetween(fmtDay(st.last), t));
      if(dd > 0){ const hl = 12 + st.stab*16; st.mastery = Math.max(5, st.mastery*Math.pow(.5, dd/hl)); }
    }
  });
}
function fmtDay(x){ return typeof x==="string" ? x : dayKey(new Date(x)); }
function ensureDay(){
  const t = dayKey();
  if(S.day !== t){ S.day = t; S.xpToday = 0; decayAll(); save(); }
  if(!S.checklist || !S.checklist.date || S.checklist.date !== t){ S.checklist = {date:t, items:{}}; }
}

/* ---------- 路由 ---------- */
const VIEWS = {};
const App = {
  boot(){
    ensureDay(); SRS.buildCards();
    document.documentElement.removeAttribute("data-theme");
    window.addEventListener("hashchange", () => App.route());
    App.route();
    App.navChips();
  },
  cleanupOverlays(){
    $$(".modal-mask,.term-pop").forEach(n => n.remove());
    const rp = $("#readProg"); if(rp) rp.remove();
    const sb = $("#secBubble"); if(sb) sb.remove();
    if(window.__revKey){ document.removeEventListener("keydown", window.__revKey); window.__revKey = null; }
    document.body.classList.remove("drawer-open");
  },
  route(){
    const h = (location.hash || "#/home").replace(/^#\/?/, "");
    const [name, arg, arg2] = h.split("/");
    const view = VIEWS[name] || VIEWS.home;
    const T = { home:"首页", map:"课程体系", cases:"金融史案例馆", review:"记忆复习", wrong:"错题本", dojo:"工具与纪律", stats:"学习数据", glossary:"金融词典", practice:"实操训练", daily:"每日一卷", playbook:"实战路由", mission:"实战大作业", stage:"阶段", lesson:"课程" };
    let t = T[name] || "知行金融学院";
    if(name==="stage" && STAGE[arg]) t = STAGE[arg].title;
    if(name==="lesson" && LESSON[arg]) t = LESSON[arg].title;
    if(name==="quiz") t = "核心检验";
    document.title = t + " · 知行金融学院";
    this.cleanupOverlays();
    const app = $("#app");
    app.innerHTML = "";
    const el = view(arg, arg2) || document.createElement("div");
    el.classList.add("view", "view-in");
    app.appendChild(el);
    window.scrollTo({top:0, behavior:"instant"});
    $$(".navlinks a, .botnav a, .m-drawer a, .client-pill").forEach(a=>{
      const key = a.dataset.nav;
      const mapActive = (name==="stage"||name==="lesson"||name==="quiz"||name==="mission") && key==="map";
      const libActive = (name==="cases"||name==="playbook"||name==="glossary") && key==="library";
      const trainActive = (name==="review"||name==="practice"||name==="daily"||name==="wrong") && key==="train";
      a.classList.toggle("on", key===name || mapActive || libActive || trainActive);
    });
  },
  go(path){ location.hash = path; },
  navChips(){
    const lv = levelInfo();
    const lc = $("#lvChip"); if(lc) lc.textContent = lv.name;
    const sc = $("#streakN"); if(sc) sc.textContent = S.streak.n;
    const n = SRS.dueCount();
    $$("[data-due-badge]").forEach(rc => {
      rc.style.display = n>0 ? "" : "none";
      rc.textContent = n;
    });
  }
};
const go = p => App.go(p);
