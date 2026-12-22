/* ============================================================
   views/mission.js — 阶段实战大作业：真实场景综合推演
   ============================================================ */
"use strict";
VIEWS.mission = function(sid){
  const M = window.STAGE_MISSIONS && STAGE_MISSIONS[sid];
  if(!M || !STAGE[sid]){ go("#/map"); return document.createElement("div"); }
  const st = STAGE[sid];
  S.missions = S.missions || {};
  const rec = S.missions[sid];
  const canEnter = S.free || (S.exams[sid] && S.exams[sid].pass);
  const el = document.createElement("div");

  if(!canEnter){
    el.innerHTML = `
    <div class="wrap st">
      <div class="glass glass-pad" style="padding:44px 28px;text-align:center">
        <div class="kicker" style="justify-content:center">MISSION LOCKED</div>
        <h2 style="font-size:22px;margin:12px 0">实战大作业尚未解锁</h2>
        <p class="muted small">先通过「${esc(st.title)}」阶段认证测验（≥75%），即可挑战本阶段综合推演。</p>
        <div class="row" style="justify-content:center;gap:10px;margin-top:18px">
          <button class="btn btn-primary" data-go="#/stage/${sid}">前往阶段测验</button>
        </div>
      </div>
    </div>`;
    $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
    return el;
  }

  let si = 0, score = 0;
  el.innerHTML = `
  <div class="wrap st">
    <div class="page-head">
      <div class="crumb"><a href="#/stage/${sid}">${esc(st.title)}</a> ${icon("chevR")} 实战大作业</div>
      <h1 style="font-size:25px;margin-top:8px">${esc(M.title)}</h1>
      <div class="glass case-box" style="margin:14px 0 6px">
        <span class="ctag">实战背景</span>
        <p>${esc(M.scene)}</p>
      </div>
    </div>
    <div id="misBody"></div>
  </div>`;
  const body = $("#misBody", el);

  function finish(){
    const total = M.steps.length;
    const pass = score >= Math.ceil(total * 0.75);
    const first = !rec;
    S.missions[sid] = { done: true, best: Math.max(rec ? rec.best || 0 : 0, score), total, date: dayKey() };
    markActionDone();
    save();
    if(first && pass) award(40, "实战大作业 · " + st.title);
    else if(first) award(10, "实战推演体验");
    body.innerHTML = `
    <div class="glass glass-pad" style="padding:36px 26px;text-align:center">
      <div class="kicker" style="justify-content:center">${pass ? "推演过关" : "还需打磨"}</div>
      <h2 style="font-size:26px;margin:12px 0">${score} / ${total}</h2>
      <p class="muted small">${pass
        ? "你已把本阶段知识落到真实决策中——这才是真正学会的样子。"
        : "回看刚才每一步的解析，把关键思路对齐后再演练一遍。"}</p>
      <div class="row" style="justify-content:center;gap:10px;margin-top:18px;flex-wrap:wrap">
        <button class="btn btn-primary" id="misAgain">${icon("refresh")} 重新演练</button>
        <button class="btn btn-ghost" data-go="#/stage/${sid}">返回${esc(st.title)}</button>
      </div>
    </div>`;
    $("#misAgain", body).addEventListener("click", () => { si = 0; score = 0; renderStep(); });
    $$("[data-go]", body).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
    if(pass) confetti(26);
  }

  function renderStep(){
    if(si >= M.steps.length){ finish(); return; }
    const q = M.steps[si];
    body.innerHTML = `
    <div class="glass q-card">
      <div class="between" style="margin-bottom:10px">
        <span class="tiny">任务 ${si+1}/${M.steps.length} · 已答对 ${score}</span>
        <span class="tag done">综合应用</span>
      </div>
      <div id="misAns"></div>
      <div class="between" style="margin-top:16px">
        <span class="tiny">结合本阶段知识做决策</span>
        <button class="btn btn-primary btn-sm" id="misNext" style="visibility:hidden">${si === M.steps.length-1 ? "查看结果" : "下一步"} ${icon("chevR")}</button>
      </div>
    </div>`;
    renderAnswer($("#misAns", body), q, ok => {
      if(ok) score++;
      $("#misNext", body).style.visibility = "";
    }, si);
    $("#misNext", body).addEventListener("click", () => { si++; renderStep(); });
  }
  renderStep();
  return el;
};
