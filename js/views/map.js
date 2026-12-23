/* ============================================================
   views/map.js — 课程体系大改：默认全解锁直读 + 难度标签 + 一句话人话预览
   彻底消除“被锁住点不开、看着像枯燥目录”的挫败感
   ============================================================ */
"use strict";
const STAGE_LEVEL = {
  s0:  { txt:"零基础必读", cls:"gold-foil" },
  sp:  { txt:"零基础必读", cls:"gold-foil" },
  s7:  { txt:"防亏必修",   cls:"gold-foil" },
  s2:  { txt:"新手入门",   cls:"" },
  s5:  { txt:"上班族核心", cls:"gold-foil" },
  s10: { txt:"稳健实用",   cls:"" },
  s8:  { txt:"配置核心",   cls:"" },
  s11: { txt:"视野进阶",   cls:"gray" },
  s1:  { txt:"宏观进阶",   cls:"gray" },
  s3:  { txt:"选股进阶",   cls:"gray" },
  s4:  { txt:"看盘进阶",   cls:"gray" },
  s6:  { txt:"策略进阶",   cls:"gray" },
  s9:  { txt:"终极收官",   cls:"gold-foil" }
};

VIEWS.map = function(){
  const el = document.createElement("div");
  const tr = activeTrack();

  function renderStageNode(st){
    const info = stageInfo(st.id);
    const unlocked = stageUnlocked(st.id);
    const ex = S.exams[st.id];
    const doneAll = info.done === info.total;
    const lv = STAGE_LEVEL[st.id] || { txt:"核心课", cls:"" };
    return `
    <div class="stage-node ${unlocked?"":"locked"} ${doneAll?"completed":""}" data-stage="${st.id}">
      <div class="stage-num">
        ${unlocked ? esc(st.cn) : `<span class="lockov">${icon("lock")}</span>`}
      </div>
      <div class="glass stage-body">
        <div class="between" style="flex-wrap:wrap;gap:8px">
          <h3>${esc(st.title)}
            <span class="tag ${lv.cls}">${lv.txt}</span>
            ${ex && ex.pass ? `<span class="tag done">${icon("check")} 已认证 ${ex.best}%</span>` : ""}
            ${!unlocked ? `<span class="tag gray">${icon("lock")} 循序解锁中</span>` : ""}
            ${stageWeakness(st.id).danger ? `<span class="tag rose">${icon("refresh")} 待加固</span>` : ""}
          </h3>
          <span class="tiny num" style="color:var(--gold-deep);font-weight:600">${info.done}/${info.total} 课</span>
        </div>
        <p class="desc">${esc(st.tagline)}</p>
        <div class="stage-lessons-preview">
          ${st.lessons.slice(0, 4).map((l, idx) => {
            const d = LState(l.id).done;
            return `<span class="sl-chip ${d?"done":""}">${d?"✓ ":`${idx+1}. `}${esc(l.title.split("：")[0])}</span>`;
          }).join("")}
          ${st.lessons.length > 4 ? `<span class="sl-chip">+${st.lessons.length - 4} 课</span>` : ""}
        </div>
        <div class="stage-meta" style="margin-top:12px">
          <div class="bar ${doneAll?"gold":""}" style="flex:1;max-width:220px"><i data-w="${info.pct}"></i></div>
          ${info.mastery > 0 ? `<span class="mastery-orb"><i></i>掌握 <b class="num">${info.mastery}%</b></span>` : `<span class="tiny">每课均含 30 秒人话导读</span>`}
          <span class="stage-enter">进入本阶 ${icon("chevR")}</span>
        </div>
      </div>
    </div>`;
  }

  let bodyHTML = "";
  if(tr.id === "sprint" && tr.lessons){
    const doneCnt = tr.lessons.filter(x => LState(x.id).done).length;
    bodyHTML = `
    <div class="glass glass-pad" style="margin-bottom:18px;border-left:3.5px solid var(--gold)">
      <div class="between" style="flex-wrap:wrap;gap:10px">
        <div>
          <b style="font-size:16.5px;color:var(--obsidian)">14 天零基础极速线 · 最推荐怕难的新手从这里读起</b>
          <p class="small muted" style="margin-top:4px">砍掉所有暂时用不上的复杂宏观与财报公式，只挑最救命、最省钱的 14 节课——每天 15 分钟看大白话就够了。</p>
        </div>
        <span class="tag gold-foil num">已完成 ${doneCnt} / ${tr.lessons.length}</span>
      </div>
    </div>
    <div class="sprint-list">
      ${tr.lessons.map(item => {
        const l = LESSON[item.id];
        if(!l) return "";
        const ls = LState(l.id);
        const pm = window.PLAIN_LESSONS && PLAIN_LESSONS[l.id];
        return `
        <div class="sprint-row ${ls.done?"done":""}" data-lesson="${l.id}">
          <span class="sprint-day">${item.day}</span>
          <div style="flex:1;min-width:0">
            <b style="font-size:15.5px;display:block">${esc(l.title)}</b>
            <span class="small" style="color:var(--ink2);display:block;margin-top:3px">${esc(pm ? pm.gist : item.note)}</span>
          </div>
          <div class="row" style="gap:6px;flex:none">
            ${ls.done ? `<span class="tag done">${icon("check")} ${ls.best}%</span>` : `<span class="tag gray">${l.mins} 分钟</span>`}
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
    <div class="page-head glass glass-pad" style="margin-bottom:24px">
      <div class="kicker">CURRICULUM · 从人话入门到实战配置</div>
      <h1 style="font-size:27px;margin-top:8px">金融课程体系（全 53 课白话重编版）</h1>
      <p class="muted small" style="margin-top:6px;max-width:72ch">觉得金融词太绕？现在每节课打开默认都是<b>「通俗白话模式」</b>——先用生活例子把道理讲透，术语点一下就有大白话翻译。若觉得 53 课太多，直接点下方<b>「14 天极速落地线」</b>！</p>
      <div class="between" style="margin-top:16px;flex-wrap:wrap;gap:10px">
        <div class="seg" id="trackSeg">
          ${Object.values(window.TRACKS || {}).map(tk =>
            `<button type="button" data-track="${tk.id}" class="${tk.id===tr.id?"on":""}">${esc(tk.name)}</button>`
          ).join("")}
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <button type="button" class="btn ${S.free?"btn-gold":"btn-ghost"} btn-sm" id="freeToggle">${S.free ? "✓ 已解锁全部阶段自由看" : "一键解锁全部阶段任意看"}</button>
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
    toast(S.free ? `已解锁全部 ${CURRICULUM.length} 个阶段，想看哪课直接点` : "已恢复循序闯关解锁模式", "gold");
    App.route();
  });
  $$(".stage-node", el).forEach(n => n.addEventListener("click", () => {
    const sid = n.dataset.stage;
    if(!stageUnlocked(sid)){
      S.free = true; save();
      toast("已为你自动开启自由浏览，直接进入该阶段", "gold");
    }
    go(`#/stage/${sid}`);
  }));
  $$(".sprint-row", el).forEach(n => n.addEventListener("click", () => go(`#/lesson/${n.dataset.lesson}`)));
  mountAnimations(el);
  return el;
};
