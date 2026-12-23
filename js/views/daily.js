/* ============================================================
   views/daily.js — 每日一卷：从已学课程随机抽 5 题（对抗遗忘）
   ============================================================ */
"use strict";
VIEWS.daily = function(){
  const el = document.createElement("div");
  const t = dayKey();
  const doneIds = ORDER.filter(id => LState(id).done);
  const pool = [];
  doneIds.forEach(id => {
    LESSON[id].quiz.forEach((q, qi) => pool.push({ ...q, t: q.t || "mc", lesson:id, qi }));
    bankOf(id).slice(0, 2).forEach((q, i) => pool.push({ ...q, t:"mc", lesson:id, qi:100+i }));
  });

  if(!pool.length){
    const nl = nextLessonId() || "s0l1";
    el.innerHTML = `
    <div class="wrap st">${hubTabs("train", "daily")}</div>
    <div class="wrap quiz-wrap">
      <div class="glass glass-pad" style="padding:44px 28px;text-align:center">
        ${icon("target","empty")}
        <h2 style="margin:6px 0">每日一卷等你解锁</h2>
        <p class="muted small">每日 5 题混测来自你已经学过的课程——先完成第 1 课，这里就会立刻为你出卷。</p>
        <button class="btn btn-primary" data-go="#/lesson/${nl}" style="margin-top:18px">去学第 1 课 ${icon("chevR")}</button>
      </div>
    </div>`;
    $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
    return el;
  }

  const seed = parseInt(t.replace(/-/g, ""), 10);
  const items = sampleItems(pool, 5, seed);
  let idx = 0, correct = 0;
  const first = !(S.dailyMix && S.dailyMix.date === t);

  function renderResult(){
    const prev = S.dailyMix && S.dailyMix.date === t ? S.dailyMix : null;
    if(!prev || correct > prev.score){
      S.dailyMix = { date: t, score: correct, total: items.length };
    }
    S.lastReviewDay = t;
    award(first ? correct * 3 + 10 : correct * 3, "每日一卷");
    items.forEach(it => { if(it._ok === false){
      SRS.addWrongCard(it.lesson, it.qi);
      S.wrong[`${it.lesson}:${it.qi}`] = { lesson: it.lesson, qi: it.qi };
    }});
    save();
    const pct = Math.round(correct / items.length * 100);
    el.innerHTML = `
    <div class="wrap st">${hubTabs("train", "daily")}</div>
    <div class="wrap quiz-wrap">
      <div class="glass q-result">
        <div class="kicker" style="justify-content:center">每日一卷 · ${t}</div>
        ${ring(pct, 144, correct >= 4 ? "优秀" : correct >= 3 ? "通过" : "再巩固", correct + "/" + items.length)}
        <h2 style="font-size:23px;margin:14px 0 6px">${correct === items.length ? "全对收官" : correct >= 3 ? "混测过关" : "发现薄弱点"}</h2>
        <p class="muted small">${correct >= 3
          ? "跨课混测专门用来打破记忆幻觉，答错的题已自动收录至错题本。"
          : "答错的题已进入错题本与明日记忆队列——精准补漏最快。"}</p>
        <div class="row" style="justify-content:center;gap:10px;margin-top:18px;flex-wrap:wrap">
          <button class="btn btn-ghost" id="dReview">${icon("book")} 看错题本</button>
          <button class="btn btn-ghost" data-go="#/review">${icon("zap")} 去复习卡片</button>
          <button class="btn btn-primary" data-go="#/home">返回首页</button>
        </div>
      </div>
    </div>`;
    $("#dReview", el).addEventListener("click", () => go("#/wrong"));
    $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
    mountAnimations(el); App.navChips();
  }

  function renderQ(){
    if(idx >= items.length){ renderResult(); return; }
    const it = items[idx];
    el.innerHTML = `
    <div class="wrap st">${hubTabs("train", "daily")}</div>
    <div class="wrap quiz-wrap">
      <div class="q-top">
        <div>
          <div class="kicker" style="margin-bottom:4px">每日一卷 · 今日五题</div>
          <span class="tiny">题自已学课程 · 第 ${idx+1}/${items.length} 题</span>
        </div>
        <button class="btn btn-ghost btn-sm" id="mixExit">退出</button>
      </div>
      <div class="q-dots">${items.map((_,i)=>`<span class="q-dot ${i===idx?"cur":i<idx?(items[i]._ok?"ok":"bad"):""}"></span>`).join("")}</div>
      <div class="glass q-card">
        <div id="dAns"></div>
        <div class="between" style="margin-top:16px">
          <span class="tiny">已答对 ${correct} 题 · 答对 +3 XP</span>
          <button class="btn btn-primary btn-sm" id="dNext" style="visibility:hidden">${idx===items.length-1?"交卷查看结果":"下一题"} ${icon("chevR")}</button>
        </div>
      </div>
    </div>`;
    renderAnswer($("#dAns", el), it, ok => {
      items[idx]._ok = ok;
      if(ok) correct++;
      $("#dNext", el).style.visibility = "";
    }, idx);
    $("#dNext", el).addEventListener("click", () => { idx++; renderQ(); });
    $("#mixExit", el).addEventListener("click", () => {
      const mask = modal(`<h3>退出今日一卷？</h3><p>本轮成绩将放弃，已答错的题仍会保存在错题本中。</p>
        <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button class="btn btn-ghost btn-sm" id="mxNo">继续作答</button>
        <button class="btn btn-primary btn-sm" id="mxYes">确认退出</button></div>`);
      $("#mxNo", mask).addEventListener("click", () => mask.remove());
      $("#mxYes", mask).addEventListener("click", () => { mask.remove(); go("#/home"); });
    });
  }

  renderQ();
  return el;
};
