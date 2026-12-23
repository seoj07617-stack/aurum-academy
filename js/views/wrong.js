/* ============================================================
   views/wrong.js — 错题本与薄弱阶段诊断
   ============================================================ */
"use strict";
VIEWS.wrong = function(){
  const el = document.createElement("div");
  const keys = Object.keys(S.wrong).filter(k => {
    const w = S.wrong[k];
    return w && LESSON[w.lesson] && quizOf(w.lesson, w.qi);
  });
  const groups = trackStages().map(st => ({
    st,
    items: keys.filter(k => LESSON[S.wrong[k].lesson].stage === st.id)
  })).filter(g => g.items.length);
  const weak = trackStages().map(st => ({ st, w: stageWeakness(st.id) })).filter(x => x.w.danger);

  el.innerHTML = `
  <div class="wrap st">
    ${hubTabs("train", "wrong")}
    <div class="between" style="margin-bottom:18px;flex-wrap:wrap;gap:12px">
      <div>
        <div class="kicker">WRONG BOOK · 错题诊断</div>
        <h1 style="font-size:26px;margin-top:8px">错题本 <span class="purple-text num" style="font-size:20px">${keys.length}</span></h1>
        <p class="muted small" style="margin-top:4px">答错的题会自动进入错题本与明日记忆队列——重练答对即消灭。</p>
      </div>
      ${keys.length?`<button class="btn btn-primary" id="practice">${icon("refresh")} 重练全部错题</button>`:""}
    </div>
    ${weak.length ? `
    <div class="glass glass-pad" style="margin-bottom:18px;border-color:var(--warn-line)">
      <div class="card-title">${icon("target")} 薄弱阶段诊断</div>
      <p class="small muted" style="margin:4px 0 12px">错题较集中的阶段：<b>${weak.map(x => esc(x.st.title)).join("、")}</b>——建议优先专项消灭。</p>
      <div class="row" style="flex-wrap:wrap;gap:8px">
        ${weak.map(x=>`<button class="btn btn-ghost btn-sm" data-gow="wrong-${x.st.id}">${icon("refresh")} 专项重练「${esc(x.st.title)}」（${x.w.wrong} 题）</button>`).join("")}
      </div>
    </div>` : ""}
    ${groups.length ? groups.map(g=>`
    <div style="margin-bottom:22px">
      <div class="between" style="margin-bottom:10px">
        <div class="row" style="gap:10px">
          <span style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:12px;font-weight:600;color:#fff;background:#1E1A16">${esc(g.st.cn)}</span>
          <b style="font-size:16px">${esc(g.st.title)}</b>
          <span class="tag gray num">${g.items.length} 题</span>
        </div>
        <button class="btn btn-ghost btn-sm" data-gow="wrong-${g.st.id}">${icon("refresh")} 重练本组</button>
      </div>
      ${g.items.map(k=>{
        const w = S.wrong[k]; const q = quizOf(w.lesson, w.qi);
        return `<div class="wrong-item">
          <div class="between">
            <span class="tiny">${esc(LESSON[w.lesson].title)}</span>
            <a class="tiny" style="color:var(--purple);font-weight:500" href="#/lesson/${w.lesson}">回到课程 ${icon("chevR")}</a>
          </div>
          <div class="wq">${esc(q.q)}</div>
          <div class="wa">✓ ${esc(q.opts[q.a])}</div>
        </div>`;
      }).join("")}
    </div>`).join("") : `
      <div class="glass glass-pad empty">
        ${icon("check")}
        <p>错题本干净如新。<br>答错的题目会自动收录到这里——错一次，恰恰是认知补漏的最好机会。</p>
        <button class="btn btn-primary btn-sm" data-go="#/map" style="margin-top:14px">去学一课</button>
      </div>`}
  </div>`;
  const p = $("#practice", el);
  if(p) p.addEventListener("click",()=>go("#/quiz/wrong"));
  $$("[data-gow]",el).forEach(n=>n.addEventListener("click",()=>go("#/quiz/"+n.dataset.gow)));
  $$("[data-go]",el).forEach(n=>n.addEventListener("click",()=>go(n.dataset.go)));
  App.navChips();
  return el;
};
