/* ============================================================
   views/map.js — 课程体系：三大路线 × 四大实战篇章 × 自由浏览开关
   ============================================================ */
"use strict";
VIEWS.map = function(){
  const el = document.createElement("div");
  const tr = activeTrack();

  function renderStageNode(st){
    const info = stageInfo(st.id);
    const unlocked = stageUnlocked(st.id);
    const ex = S.exams[st.id];
    const doneAll = info.done === info.total;
    return `
    <div class="stage-node ${unlocked?"":"locked"} ${doneAll?"completed":""}" data-stage="${st.id}" style="cursor:${unlocked?"pointer":"default"}">
      <div class="stage-num">
        ${unlocked ? esc(st.cn) : `<span class="lockov">${icon("lock")}</span>`}
      </div>
      <div class="glass stage-body">
        <h3>${esc(st.title)}
          ${ex && ex.pass ? `<span class="tag done">${icon("check")} 已认证 ${ex.best}%</span>` : ""}
          ${!unlocked ? `<span class="tag gray">${icon("lock")} 建议先修前阶</span>` : ""}
          ${stageWeakness(st.id).danger ? `<span class="tag rose">${icon("refresh")} 待加固</span>` : ""}
        </h3>
        <p class="desc">${esc(st.tagline)}</p>
        <div class="stage-meta">
          <span class="num">${info.done}/${info.total} 课</span>
          <div class="bar ${doneAll?"gold":""}"><i data-w="${info.pct}"></i></div>
          ${info.mastery > 0 ? `<span class="mastery-orb"><i></i>掌握 <b class="num">${info.mastery}%</b></span>` : ""}
          <span class="faint" style="margin-left:auto">${icon("chevR")}</span>
        </div>
      </div>
    </div>`;
  }

  let bodyHTML = "";
  if(tr.id === "sprint" && tr.lessons){
    const doneCnt = tr.lessons.filter(x => LState(x.id).done).length;
    bodyHTML = `
    <div class="glass glass-pad" style="margin-bottom:18px">
      <div class="between" style="flex-wrap:wrap;gap:10px">
        <div>
          <b style="font-size:16px;color:var(--purple)">14 天极速落地路线 · ${tr.lessons.length} 节核心课</b>
          <p class="small muted" style="margin-top:4px">每天只需 15 分钟攻克 1 课，打通「保底税务防骗 → 宽基配置与红利稳健 → 黄金全球与危机纪律」完整闭环。全部核心课直接开放。</p>
        </div>
        <span class="tag gold-foil num">进度 ${doneCnt}/${tr.lessons.length}</span>
      </div>
    </div>
    <div class="sprint-list">
      ${tr.lessons.map(item => {
        const l = LESSON[item.id];
        if(!l) return "";
        const ls = LState(l.id);
        const act = !!(S.actions && S.actions[l.id]);
        return `
        <div class="sprint-row ${ls.done?"done":""}" data-lesson="${l.id}">
          <span class="sprint-day">${item.day}</span>
          <div style="flex:1;min-width:0">
            <b style="font-size:15px;display:block">${esc(l.title)}</b>
            <span class="small muted">${esc(item.note)} · ${l.mins} 分钟</span>
          </div>
          <div class="row" style="gap:6px;flex:none">
            ${act ? `<span class="tag">已行动</span>` : ""}
            ${ls.done ? `<span class="tag done">${icon("check")} ${ls.best}%</span>` : `<span class="tag gray">未学</span>`}
          </div>
        </div>`;
      }).join("")}
    </div>`;
  } else if(tr.chapters){
    bodyHTML = tr.chapters.map(ch => `
      <section class="chapter-block">
        <div class="chapter-head">
          <div class="row" style="gap:10px">
            <span class="ch-tag">${esc(ch.no)}</span>
            <h2>${esc(ch.title)}</h2>
          </div>
          <p>${esc(ch.desc)}</p>
        </div>
        <div class="journey">
          <div class="j-line"></div>
          ${ch.stages.map(id => STAGE[id] ? renderStageNode(STAGE[id]) : "").join("")}
        </div>
      </section>
    `).join("");
  } else {
    bodyHTML = `
      <div class="journey">
        <div class="j-line"></div>
        ${trackStages().map(renderStageNode).join("")}
      </div>`;
  }

  el.innerHTML = `
  <div class="wrap st">
    <div class="page-head">
      <div class="kicker">CURRICULUM · ${CURRICULUM.length} 阶段 ${ORDER.length} 课</div>
      <h1 style="font-size:28px;margin-top:8px">金融知识体系与学习路线</h1>
      <p class="muted small" style="margin-top:6px;max-width:72ch">${esc(tr.sub)}</p>
      <div class="between" style="margin-top:16px;flex-wrap:wrap;gap:10px">
        <div class="seg" id="trackSeg">
          ${Object.values(window.TRACKS || {}).map(tk =>
            `<button data-track="${tk.id}" class="${tk.id===tr.id?"on":""}">${esc(tk.name)}</button>`
          ).join("")}
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <button class="btn btn-ghost btn-sm" id="freeToggle">${S.free ? "✓ 自由浏览模式" : "开启自由浏览"}</button>
          <button class="btn btn-ghost btn-sm" data-go="#/cases">${icon("globe")} 案例馆</button>
          <button class="btn btn-ghost btn-sm" data-go="#/glossary">${icon("search")} 词典</button>
        </div>
      </div>
    </div>
    ${bodyHTML}
  </div>`;

  $$("#trackSeg button", el).forEach(b => b.addEventListener("click", () => {
    setTrack(b.dataset.track);
    App.route();
  }));
  $("#freeToggle", el).addEventListener("click", () => {
    S.free = !S.free; save();
    toast(S.free ? `已开启自由浏览：全部 ${CURRICULUM.length} 阶段可直达` : "已切换为循序闯关模式", "gold");
    App.route();
  });
  $$(".stage-node", el).forEach(n => n.addEventListener("click", () => {
    const sid = n.dataset.stage;
    if(!stageUnlocked(sid)){
      toast("先完成前序阶段课程与测验，或点上方「开启自由浏览」直达", "");
      return;
    }
    go(`#/stage/${sid}`);
  }));
  $$(".sprint-row", el).forEach(n => n.addEventListener("click", () => go(`#/lesson/${n.dataset.lesson}`)));
  $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
  mountAnimations(el);
  return el;
};
