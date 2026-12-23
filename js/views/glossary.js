/* ============================================================
   views/glossary.js — 金融词典：全部核心术语 + 三层详解（定义/例子/误区）
   修复 .seg 类名冲突，按当前路线顺序分组展示
   ============================================================ */
"use strict";
VIEWS.glossary = function(kwArg){
  const el = document.createElement("div");
  const EXTRA = Object.assign({}, window.GX1 || {}, window.GX2 || {});
  let kw = typeof kwArg === "string" ? decodeURIComponent(kwArg).trim() : "", timer = null;
  const openSet = new Set();

  function extraHit(t, k){
    const x = EXTRA[t];
    return !!(x && (x.f.toLowerCase().includes(k) || x.e.toLowerCase().includes(k) || x.m.toLowerCase().includes(k)));
  }
  function termMoreHTML(t){
    const x = EXTRA[t];
    if(!x) return "";
    return `<div class="term-more">
      <div class="seg-row"><b>定义</b>${esc(x.f)}</div>
      <div class="seg-row"><b>例子</b>${esc(x.e)}</div>
      <div class="seg-row"><b>误区</b>${esc(x.m)}</div>
    </div>`;
  }
  function resultsHTML(){
    const k = kw.trim().toLowerCase();
    const groups = trackStages().map(st => ({
      st, terms: st.lessons.flatMap(l => l.points.map(p => ({ t:p.t, d:p.d, lesson:l.title, lid:l.id })))
        .filter(p => !k || p.t.toLowerCase().includes(k) || p.d.toLowerCase().includes(k) || extraHit(p.t, k))
    })).filter(g => g.terms.length);
    if(!groups.length){
      return `<div class="glass glass-pad empty">${icon("search")}<p>没有匹配「${esc(kw)}」的术语，换个关键词试试。</p></div>`;
    }
    return groups.map(g => `
      <div style="margin-bottom:24px">
        <div class="row" style="gap:10px;margin-bottom:10px">
          <span style="width:28px;height:28px;border-radius:9px;display:grid;place-items:center;font-size:12px;font-weight:600;color:#fff;background:#1E1A16">${esc(g.st.cn)}</span>
          <b style="font-size:16px">${esc(g.st.title)}</b>
          <span class="tag gray num">${g.terms.length}</span>
        </div>
        <div class="glo-grid">
          ${g.terms.map(p=>{
            const plainTip = (typeof TERMS !== "undefined" && TERMS[p.t] && TERMS[p.t] !== p.d) ? TERMS[p.t] : "";
            return `
          <div class="term-card${openSet.has(p.t)?" open":""}" data-t="${esc(p.t)}"${EXTRA[p.t]?' data-x="1"':""}>
            <div class="between" style="align-items:baseline;gap:8px">
              <b>${esc(p.t)}</b>
              <span class="tiny" style="flex:none">${EXTRA[p.t]?'<span class="tmore-btn">展开例子与误区</span>':""}${esc(p.lesson.split("：")[0])}</span>
            </div>
            ${plainTip ? `<div class="glo-plain"><i>人话</i>${esc(plainTip)}</div>` : ""}
            <p class="small muted" style="margin-top:6px;line-height:1.72">${esc(p.d)}</p>
            ${(window.GUIDE && GUIDE[p.t]) ? `<div class="glo-guide"><div><i>在哪看</i>${esc(GUIDE[p.t].where)}</div><div><i>怎么看</i>${esc(GUIDE[p.t].how)}</div><div><i>怎么用</i>${esc(GUIDE[p.t].use)}</div>${(window.GUIDE_RISK && GUIDE_RISK[p.t]) ? `<div><i class="rk">时效</i>${esc(GUIDE_RISK[p.t])}</div>` : ""}</div>` : ""}
            ${termMoreHTML(p.t)}
          </div>`;}).join("")}
        </div>
      </div>`).join("");
  }
  function countOf(){
    const k = kw.trim().toLowerCase();
    return CURRICULUM.reduce((a,st)=>a+st.lessons.reduce((b,l)=>b+l.points.filter(p=>!k||p.t.toLowerCase().includes(k)||p.d.toLowerCase().includes(k)||extraHit(p.t,k)).length,0),0);
  }
  function refresh(){
    const box = $("#gloResults", el), cnt = $("#gloCount", el), clr = $("#gloClear", el);
    if(box) box.innerHTML = resultsHTML();
    if(cnt) cnt.textContent = countOf();
    if(clr) clr.style.visibility = kw ? "visible" : "hidden";
  }

  el.innerHTML = `
    <div class="wrap st">
      ${hubTabs("library", "glossary")}
      <div class="page-head">
        <div class="kicker">GLOSSARY · 金融词典</div>
        <h1 style="font-size:26px;margin-top:8px">金融词汇表 <span class="purple-text num" style="font-size:19px" id="gloCount"></span></h1>
        <p class="muted small" style="margin-top:4px">全部课程核心要点总集——点击任意词条展开「定义 / 例子 / 误区」三层详解。</p>
        <div class="row" style="margin-top:14px;max-width:440px;position:relative">
          <span class="ic" style="color:var(--ink3)">${ICONS.search}</span>
          <input class="inp" id="gloSearch" placeholder="搜索术语、释义或详解，如：四笔钱、久期、安全边际…" autocomplete="off" value="${esc(kw)}">
          <button class="icon-btn" id="gloClear" title="清空" style="position:absolute;right:6px;width:28px;height:28px;visibility:hidden">${icon("x")}</button>
        </div>
      </div>
      <div id="gloResults"></div>
    </div>`;
  const inp = $("#gloSearch", el);
  inp.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(() => { kw = inp.value; refresh(); }, 120);
  });
  inp.addEventListener("keydown", e => { if(e.key === "Enter"){ clearTimeout(timer); kw = inp.value; refresh(); } });
  $("#gloClear", el).addEventListener("click", () => { kw = ""; inp.value = ""; refresh(); inp.focus(); });
  $("#gloResults", el).addEventListener("click", e => {
    const card = e.target.closest(".term-card");
    if(!card || !card.dataset.x) return;
    const t = card.dataset.t;
    if(openSet.has(t)) openSet.delete(t); else openSet.add(t);
    card.classList.toggle("open");
  });
  refresh();
  return el;
};
