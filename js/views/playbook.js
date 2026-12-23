/* ============================================================
   views/playbook.js — 实战路由：24 个真实场景反查动作顺序
   修复：局部刷新列表容器（彻底解决移动端中文输入法打断问题）+ 场景分类筛选
   ============================================================ */
"use strict";
VIEWS.playbook = function(){
  const el = document.createElement("div");
  const ALL = window.PLAYBOOK || [];
  const tags = ["全部", ...new Set(ALL.map(p => p.tag).filter(Boolean))];
  let kw = "", activeTag = "全部", openIdx = null;

  el.innerHTML = `
  <div class="wrap st">
    ${hubTabs("library", "playbook")}
    <div class="page-head">
      <div class="kicker">PLAYBOOK · ${ALL.length} 个实战场景</div>
      <h1 style="font-size:26px;margin-top:8px">实战路由：遇事查这里</h1>
      <p class="muted small" style="margin-top:4px">课程帮你建框架，这里给你「此刻该怎么操作」的标准顺序——直接搜你遇到的问题。</p>
      <div class="row" style="margin-top:14px;max-width:440px;position:relative">
        <span class="ic" style="color:var(--ink3)">${ICONS.search}</span>
        <input class="inp" id="pbSearch" placeholder="搜场景关键词，如：亏了、房贷、年终奖、降息…" autocomplete="off">
      </div>
      <div class="seg" id="pbTags" style="margin-top:12px">
        ${tags.map(t => `<button data-tag="${esc(t)}" class="${t==="全部"?"on":""}">${esc(t)}</button>`).join("")}
      </div>
    </div>
    <div id="pbList"></div>
  </div>`;

  function renderList(){
    const k = kw.trim().toLowerCase();
    const list = ALL.filter(p =>
      (activeTag === "全部" || p.tag === activeTag) &&
      (!k || p.scene.toLowerCase().includes(k) || p.brief.toLowerCase().includes(k) ||
        p.steps.some(s => (s.t + s.d).toLowerCase().includes(k)) || (p.tag||"").includes(k))
    );
    const box = $("#pbList", el);
    if(!list.length){
      box.innerHTML = `<div class="glass glass-pad empty">${icon("search")}<p>没有匹配「${esc(kw)}」的场景，试试换个关键词。</p></div>`;
      return;
    }
    box.innerHTML = list.map(p => {
      const idx = ALL.indexOf(p);
      const isOpen = openIdx === idx;
      return `
      <div class="glass pb-card">
        <button class="pb-head" data-pb="${idx}">
          <div style="flex:1;min-width:0;text-align:left">
            <b>${esc(p.scene)}</b>
            <div class="tiny" style="margin-top:3px;color:var(--ink2)">${esc(p.brief)}</div>
          </div>
          <span class="tag" style="flex:none">${esc(p.tag)}</span>
        </button>
        ${isOpen ? `
        <div class="pb-steps">
          ${p.steps.map((s, j) => `
          <div class="pb-step">
            <div class="pb-no">${j+1}</div>
            <div class="pb-txt">
              <b>${esc(s.t)}</b>
              <p>${esc(s.d)}</p>
              ${s.go ? `<a class="pb-go" href="${s.go}">${icon("book")} 回看对应课程</a>` : ""}
            </div>
          </div>`).join("")}
        </div>` : ""}
      </div>`;
    }).join("");
    $$(".pb-head", box).forEach(b => b.addEventListener("click", () => {
      const idx = +b.dataset.pb;
      openIdx = (openIdx === idx) ? null : idx;
      renderList();
    }));
  }

  let timer = null;
  $("#pbSearch", el).addEventListener("input", e => {
    clearTimeout(timer);
    timer = setTimeout(() => { kw = e.target.value; renderList(); }, 100);
  });
  $$("#pbTags button", el).forEach(b => b.addEventListener("click", () => {
    activeTag = b.dataset.tag;
    $$("#pbTags button", el).forEach(x => x.classList.toggle("on", x === b));
    renderList();
  }));
  renderList();
  return el;
};
