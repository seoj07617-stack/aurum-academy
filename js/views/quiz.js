/* ============================================================
   views/quiz.js — 高质精准测验引擎
   升级：
     · 课程测验聚焦 5 题（全部情景原题 + 最优误区辨析题），≥75% 过关
     · 每道单选题渲染前随机打乱选项顺序，彻底消除 A/B 偏向
     · 讲评附「回看课程」直达链接，答错自动进入错题本与明日记忆队列
   ============================================================ */
"use strict";
function sampleItems(pool, n, seed){
  const rnd = mulberry32(seed);
  const arr = pool.slice();
  for(let i=arr.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); [arr[i],arr[j]]=[arr[j],arr[i]]; }
  return arr.slice(0, Math.min(n, arr.length));
}
function poolOfStage(sid){
  const out = [];
  STAGE[sid].lessons.forEach(l => {
    l.quiz.forEach((q,qi)=>out.push({...q, lesson:l.id, qi}));
    bankOf(l.id).slice(0, 3).forEach((q,i)=>out.push({...q, lesson:l.id, qi:100+i}));
  });
  return out;
}

VIEWS.quiz = function(arg){
  let cfg = null;
  if(arg === "grad"){
    const pool = CURRICULUM.flatMap(s=>poolOfStage(s.id));
    cfg = { title:"综合毕业考 · 知行合一", items:sampleItems(pool, 20, Date.now()%99999 + 2026), pass:0.85,
      back:"#/stage/s9", desc:"20 题 · 通过线 85%" };
  } else if(arg === "wrong" || (arg && arg.startsWith("wrong-"))){
    const sid = arg.startsWith("wrong-") ? arg.slice(6) : null;
    let keys = Object.keys(S.wrong);
    if(sid) keys = keys.filter(k => { const w = S.wrong[k];
      return w && LESSON[w.lesson] && LESSON[w.lesson].stage === sid; });
    if(!keys.length){ setTimeout(()=>go("#/wrong"),0); return document.createElement("div"); }
    cfg = { title: sid ? `${STAGE[sid].title} · 错题重练` : "错题重练",
      items: keys.map(k=>{ const w = S.wrong[k];
        const q = quizOf(w.lesson, w.qi); return q ? { ...q, lesson: w.lesson, qi: w.qi } : null; }).filter(Boolean),
      pass:1.0, back:"#/wrong", desc:`${keys.length} 道错题 · 全对消灭`, wrongMode:true };
  } else if(arg && arg.startsWith("exam-")){
    const sid = arg.slice(5);
    const st = STAGE[sid];
    if(!st){ setTimeout(()=>go("#/map"),0); return document.createElement("div"); }
    const att = (S.exams[sid]? S.exams[sid].att : 0) + 1;
    cfg = { title:`${st.title} · 阶段测验`, items:sampleItems(poolOfStage(sid), 8, sid.length*1000 + att*77 + new Date().getDate()),
      pass:0.75, back:`#/stage/${sid}`, exam:sid, desc:"8 题 · 通过线 75%" };
  } else if(arg && LESSON[arg]){
    const l = LESSON[arg];
    const base = l.quiz.map((q,qi)=>({...q, lesson:l.id, qi}));
    const bank = bankOf(l.id).map((q,i)=>({...q, lesson:l.id, qi:100+i}));
    const needExtra = Math.max(0, 5 - base.length);
    const items = [...base, ...bank.slice(0, needExtra)];
    cfg = { title:`${l.title} · 核心检验`, items,
      pass:0.75, back:`#/lesson/${l.id}`, lesson:l.id, desc:`${items.length} 题 · 通过线 75%` };
  }
  if(!cfg || !cfg.items.length){ setTimeout(()=>go("#/home"),0); return document.createElement("div"); }

  /* 每次开考都随机打乱选项位置，防止背选项字母 */
  const sessionSeed = (Date.now() & 0xffff) + 137;
  cfg.items = cfg.items.map((it, i) => shuffleQuizOpts(it, sessionSeed + i * 97));

  const el = document.createElement("div");
  let idx = 0, correct = 0;
  const wrongList = [];

  function renderQ(){
    const it = cfg.items[idx];
    el.innerHTML = `
    <div class="wrap quiz-wrap">
      <div class="q-top">
        <div>
          <div class="kicker" style="margin-bottom:4px">${esc(cfg.title)}</div>
          <span class="tiny">${esc(cfg.desc)} · 第 ${idx+1}/${cfg.items.length} 题</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="qExit">退出</button>
      </div>
      <div class="q-dots">${cfg.items.map((_,i)=>
        `<span class="q-dot ${i===idx?"cur":i<idx?(cfg.items[i]._ok?"ok":"bad"):""}"></span>`).join("")}</div>
      <div class="glass q-card" style="position:relative">
        <div class="q-stem"><span class="no">${String(idx+1).padStart(2,"0")}</span><div class="txt">${esc(it.q)}</div></div>
        ${it.opts.map((o,i)=>`<div class="opt" data-i="${i}"><span class="key">${"ABCD"[i]}</span><span>${esc(o)}</span></div>`).join("")}
        <div id="why" style="position:relative"></div>
        <div class="between" style="margin-top:18px">
          <span class="tiny">当前答对 ${correct} 题</span>
          <button class="btn btn-primary" id="nextBtn" style="visibility:hidden">${idx===cfg.items.length-1?"交卷查看结果":"下一题"} ${icon("chevR")}</button>
        </div>
      </div>
    </div>`;
    let answered = false;
    $$(".opt", el).forEach(o=>o.addEventListener("click",()=>{
      if(answered) return; answered = true;
      const i = +o.dataset.i, ok = i===it.a;
      cfg.items[idx]._ok = ok;
      if(ok){ correct++; o.classList.add("right"); if(window.FX) FX.fly(o); }
      else {
        o.classList.add("wrong"); wrongList.push(it);
        $$(".opt", el)[it.a].classList.add("right");
        if(cfg.lesson || cfg.exam){
          SRS.addWrongCard(it.lesson, it.qi);
          S.wrong[`${it.lesson}:${it.qi}`] = {lesson:it.lesson, qi:it.qi};
        }
      }
      $$(".opt", el).forEach(x=>{ if(x!==o && +x.dataset.i!==it.a) x.classList.add("dim"); });
      const backLesson = (!ok && it.lesson && LESSON[it.lesson])
        ? `<div style="margin-top:8px"><a href="#/lesson/${it.lesson}" class="pb-go">${icon("book")} 回看原课：${esc(LESSON[it.lesson].title)}</a></div>` : "";
      $("#why", el).insertAdjacentHTML("beforeend",
        `<span class="stamp ${ok?"ok":"no"}">${ok?"回答正确":"再核对"}</span>
         <div class="anno"><span class="tagline">解 析</span><p>${ok?"":"已自动收录至错题本与明日记忆队列。"}${esc(it.why)}</p>${backLesson}</div>`);
      $("#nextBtn", el).style.visibility = "";
      save();
    }));
    $("#nextBtn", el).addEventListener("click",()=>{ idx++;
      if(idx < cfg.items.length) renderQ(); else renderResult(); });
    $("#qExit", el).addEventListener("click",()=>{
      const mask = modal(`<h3>中途退出检验？</h3><p>本轮成绩不计入记录；已答错的题会保留在错题本与复习队列中。</p>
        <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button class="btn btn-ghost btn-sm" id="qxNo">继续答题</button>
        <button class="btn btn-primary btn-sm" id="qxYes">确认退出</button></div>`);
      $("#qxNo", mask).addEventListener("click",()=>mask.remove());
      $("#qxYes", mask).addEventListener("click",()=>{ mask.remove(); go(cfg.back); });
    });
  }

  function renderResult(){
    const pct = Math.round(correct/cfg.items.length*100);
    const passed = pct >= cfg.pass*100;
    if(cfg.lesson){
      const st = LState(cfg.lesson);
      st.att++; st.best = Math.max(st.best, pct);
      if(passed){
        if(!st.done){ st.done = true; st.mastery = Math.max(st.mastery, 55 + pct*0.45); }
        st.last = dayKey();
        S.lastLessonDay = dayKey();
        SRS.seedLesson(cfg.lesson);
      }
      award(correct*3 + (passed?15:0), passed?"核心检验通过":"练习完成");
    }
    if(cfg.exam){
      const e = S.exams[cfg.exam] || (S.exams[cfg.exam]={best:0,pass:false,att:0});
      e.att++; e.best = Math.max(e.best, pct);
      const firstPass = passed && !e.pass;
      if(passed) e.pass = true;
      award(correct*3 + (firstPass?50:0), firstPass?"阶段认证通过":passed?"测验完成":"练习完成");
    }
    if(cfg.wrongMode){
      cfg.items.forEach(it=>{ if(it._ok){ delete S.wrong[`${it.lesson}:${it.qi}`]; SRS.removeWrongCard(it.lesson, it.qi);} });
      S.lastReviewDay = dayKey();
      award(correct*3, "错题消灭");
    }
    if(arg==="grad" && passed && !S.grad){ S.grad = true; award(200, "毕业 · 知行合一"); }
    save();
    if(passed) confetti(arg==="grad"?42:22);

    let nextBtn = "";
    if(cfg.lesson && passed){
      const ids = trackLessonOrder();
      const pos = ids.indexOf(cfg.lesson);
      const ni = (pos >= 0 && pos < ids.length - 1) ? ids[pos + 1] : nextLessonId();
      nextBtn = ni ? `<button class="btn btn-primary" data-go="#/lesson/${ni}">进入下一课 ${icon("chevR")}</button>`
                   : `<button class="btn btn-primary" data-go="#/map">返回课程体系</button>`;
    }
    el.innerHTML = `
    <div class="wrap quiz-wrap">
      <div class="glass q-result">
        <div class="kicker" style="justify-content:center">${esc(cfg.title)}</div>
        ${ring(pct, 144, passed?"已过关":"未达标", `${correct}/${cfg.items.length}`)}
        <h2>${passed ? (arg==="grad"?"恭喜毕业 · 知行合一":"核心检验通过") : "差一点，复盘错题后再来"}</h2>
        <p class="muted small">${passed
          ? (cfg.lesson? "本课要点与误区已进入你的间隔复习循环，明天将自动安排首次回忆。" :
             cfg.exam? "阶段认证已点亮，下一阶段与实战大作业均已解锁。" : "错题已在重练中消灭。")
          : "答错的题已收录至错题本——带着具体盲区回看一分钟，效率比泛读十遍更高。"}</p>
        <div class="row" style="justify-content:center;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button class="btn btn-ghost" id="againBtn">${icon("refresh")} 再练一次</button>
          ${nextBtn || `<button class="btn btn-primary" data-go="${cfg.back}">返回</button>`}
        </div>
      </div>
      ${wrongList.length?`<div class="glass glass-pad" style="margin-top:16px">
        <div class="card-title">${icon("book")} 本轮错题复盘</div>
        <div class="q-recap">${wrongList.map(it=>`<div class="rc bad">
          <b>${esc(it.q)}</b><br><span class="down" style="font-weight:600">✓ ${esc(it.opts[it.a])}</span> —— ${esc(it.why)}</div>`).join("")}</div>
      </div>`:""}
    </div>`;
    $("#againBtn", el).addEventListener("click",()=>{
      go(cfg.back); setTimeout(()=>go(`#/quiz/${arg}`),0);
    });
    $$("[data-go]",el).forEach(n=>n.addEventListener("click",()=>go(n.dataset.go)));
    App.navChips(); mountAnimations(el);
  }
  renderQ();
  return el;
};
