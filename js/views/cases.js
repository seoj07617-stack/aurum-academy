/* ============================================================
   views/cases.js — 金融史与当代市场深度案例馆（#/cases）
   12 场标志性危机、泡沫与暴雷复盘：KPI 标尺 / 因果链 / 散户死穴 / 幸存法则 / 课程联动
   ============================================================ */
"use strict";
VIEWS.cases = function(activeId){
  const el = document.createElement("div");
  const ALL = window.CASEBOOK_DATA || [];
  const cats = ["全部", ...new Set(ALL.map(c => c.cat))];
  let cat = "全部", kw = "", openId = activeId || (ALL[0] && ALL[0].id) || null;

  el.innerHTML = `
  <div class="wrap st">
    ${hubTabs("library", "cases")}
    <div class="page-head">
      <div class="kicker">CASEBOOK ARCHIVE · ${ALL.length} 场金融史深度复盘</div>
      <h1 style="font-size:28px;margin-top:8px">金融史案例与危机复盘馆</h1>
      <p class="muted small" style="margin-top:6px;max-width:74ch">读懂 1929 到 2026 年的十二场标志性周期与爆雷：每一场危机都在重复相同的人性与杠杆剧本，读史就是给自己的账户买最便宜的疫苗。</p>
      <div class="between" style="margin-top:16px;flex-wrap:wrap;gap:12px">
        <div class="seg" id="caseCats">
          ${cats.map(c => `<button data-cat="${esc(c)}" class="${c==="全部"?"on":""}">${esc(c)}</button>`).join("")}
        </div>
        <div class="row" style="gap:10px;max-width:360px;width:100%;justify-content:flex-end">
          <span class="tag gray num" id="caseCnt">${ALL.length}/${ALL.length} 场</span>
          <div class="row" style="flex:1;position:relative">
            <span class="ic" style="color:var(--gold);position:absolute;left:12px;pointer-events:none">${ICONS.search}</span>
            <input class="inp" id="caseSearch" style="padding-left:38px" placeholder="搜危机、泡沫、硅谷银行、黄金…" autocomplete="off">
          </div>
        </div>
      </div>
    </div>
    <div id="caseGrid" class="casebook-list"></div>
  </div>`;

  function render(){
    const k = kw.trim().toLowerCase();
    const list = ALL.filter(c =>
      (cat === "全部" || c.cat === cat) &&
      (!k || (c.title + c.era + c.summary + c.mistake + c.rule + c.chain.join("")).toLowerCase().includes(k))
    );
    const cntEl = $("#caseCnt", el);
    if(cntEl) cntEl.textContent = `${list.length}/${ALL.length} 场`;
    const box = $("#caseGrid", el);
    if(!list.length){
      box.innerHTML = `<div class="glass glass-pad empty">${icon("search")}<p>未找到匹配「${esc(kw)}」的历史案例，换个关键词试试。</p></div>`;
      return;
    }
    box.innerHTML = list.map(c => {
      const isOpen = openId === c.id;
      const cPlain = window.CASE_PLAIN && CASE_PLAIN[c.id];
      return `
      <article class="glass case-card ${isOpen?"open":""}" data-cid="${esc(c.id)}">
        <button class="cc-head" type="button" data-toggle="${esc(c.id)}">
          <div style="flex:1;min-width:0;text-align:left">
            <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:6px">
              <span class="tag gold-foil">${esc(c.era)}</span>
              <span class="tag gray">${esc(c.cat)}</span>
            </div>
            <h3>${esc(c.title)}</h3>
            <p class="cc-sum">${esc(c.summary)}</p>
            ${cPlain ? `<div class="cc-plain">${esc(cPlain)}</div>` : ""}
          </div>
          <span class="cc-chev">${icon("chevR")}</span>
        </button>

        <div class="cc-kpis">
          ${c.kpis.map(m => `<div class="cc-kpi"><b>${esc(m.v)}</b><span>${esc(m.k)}</span></div>`).join("")}
        </div>

        ${isOpen ? `
        <div class="cc-body">
          <div class="cc-sec">
            <div class="cc-lbl">演进因果链 · TIMELINE</div>
            <ol class="cc-chain">
              ${c.chain.map((step, i) => `<li><b>0${i+1}</b><span>${esc(step)}</span></li>`).join("")}
            </ol>
          </div>
          <div class="grid g2" style="gap:12px;margin-top:14px">
            <div class="cc-callout warn">
              <span class="cc-tag">散户致命死穴</span>
              <p>${esc(c.mistake)}</p>
            </div>
            <div class="cc-callout gold">
              <span class="cc-tag">幸存者铁律</span>
              <p>${esc(c.rule)}</p>
            </div>
          </div>
          ${(c.lessons && c.lessons.length) ? `
          <div class="cc-links">
            <span class="tiny" style="color:var(--gold-deep);font-weight:600">关联精讲课程：</span>
            ${c.lessons.filter(id => LESSON[id]).map(id => `<a class="cc-link" href="#/lesson/${id}">${icon("book")} ${esc(LESSON[id].title.split("：")[0])}</a>`).join("")}
          </div>` : ""}
        </div>` : ""}
      </article>`;
    }).join("");

    $$("[data-toggle]", box).forEach(btn => btn.addEventListener("click", () => {
      const id = btn.dataset.toggle;
      openId = (openId === id) ? null : id;
      render();
    }));
  }

  $$("#caseCats button", el).forEach(b => b.addEventListener("click", () => {
    cat = b.dataset.cat;
    $$("#caseCats button", el).forEach(x => x.classList.toggle("on", x === b));
    render();
  }));
  let timer = null;
  $("#caseSearch", el).addEventListener("input", e => {
    clearTimeout(timer);
    timer = setTimeout(() => { kw = e.target.value; render(); }, 100);
  });

  render();
  return el;
};
