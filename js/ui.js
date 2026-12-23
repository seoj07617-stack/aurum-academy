/* ============================================================
   ui.js — 视觉组件：现代极简图标 / 无底框直印徽标 / 环形进度 / 提示 / 金句
   ============================================================ */
"use strict";
const _svg = (p) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const ICONS = {
  home:    _svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.8V21h14V9.8"/><path d="M9.5 21v-6h5v6"/>'),
  map:     _svg('<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>'),
  zap:     _svg('<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>'),
  book:    _svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'),
  chart:   _svg('<path d="M3 3v18h18"/><path d="M7.5 14v3M12 9.5V17M16.5 12v5"/>'),
  shield:  _svg('<path d="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5l8-3z"/><path d="m9 12 2 2 4-4.5"/>'),
  flame:   _svg('<path d="M12 2.5c.8 3.4 4.6 4.6 4.6 9a4.6 4.6 0 0 1-9.2 0c0-2.4 1.6-3.5 1.6-6 1.2.9 2.4 1 3-3z"/>'),
  lock:    _svg('<path d="M8.5 9.5V7.2a3.5 3.5 0 0 1 7 0v2.3"/><path d="M6.2 9.5h11.6l1 8.4a1.9 1.9 0 0 1-1.9 2.1H7.1a1.9 1.9 0 0 1-1.9-2.1l1-8.4z"/><circle cx="12" cy="13.6" r="1.25"/><path d="M12 14.9v1.9"/>'),
  check:   _svg('<path d="m4.5 12.5 5 5L20 6.5"/>'),
  x:       _svg('<path d="M6 6l12 12M18 6 6 18"/>'),
  chevR:   _svg('<path d="m9 5.5 6.5 6.5L9 18.5"/>'),
  chevL:   _svg('<path d="M15 5.5 8.5 12l6.5 6.5"/>'),
  award:   _svg('<circle cx="12" cy="9" r="5.5"/><path d="m8.6 13.5-1.8 8 5.2-3 5.2 3-1.8-8"/>'),
  target:  _svg('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>'),
  clock:   _svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.4 2"/>'),
  refresh: _svg('<path d="M21 12a9 9 0 1 1-2.6-6.4"/><path d="M21 3v6h-6"/>'),
  brain:   _svg('<path d="M12 4a4 4 0 0 0-4 4 3.2 3.2 0 0 0 0 6.4V16a4 4 0 0 0 8 0v-1.6a3.2 3.2 0 0 0 0-6.4 4 4 0 0 0-4-4z"/><path d="M12 4v16"/>'),
  edit:    _svg('<path d="m4 20 .8-3.8L16.2 4.8a2 2 0 0 1 3 3L7.8 19.2 4 20z"/>'),
  trash:   _svg('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
  star:    _svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.2-5.4-2.9L6.6 20l1-6.2L3.2 9.5l6.1-.9L12 3z"/>'),
  scale:   _svg('<path d="M12 3v18M7 21h10M3 8l4-2 4 2M13 8l4-2 4 2"/><path d="M3 8c0 1.8 1.8 3.2 4 3.2S11 9.8 11 8M13 8c0 1.8 1.8 3.2 4 3.2s4-1.4 4-3.2"/>'),
  globe:   _svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z"/>'),
  layers:  _svg('<path d="m12 3 9 5-9 5-9-5 9-5z"/><path d="m3.5 12.5 8.5 4.7 8.5-4.7M3.5 16.5 12 21.2l8.5-4.7"/>'),
  trend:   _svg('<path d="m3 17 6-6 4 4 8-8"/><path d="M15 7h6v6"/>'),
  coins:   _svg('<ellipse cx="9" cy="7" rx="6" ry="3"/><path d="M3 7v4c0 1.7 2.7 3 6 3s6-1.3 6-3V7"/><path d="M3 11v4c0 1.7 2.7 3 6 3s6-1.3 6-3"/><path d="M15 9c3.3 0 6 1.3 6 3v5c0 1.7-2.7 3-6 3-2 0-3.8-.5-4.9-1.3"/>'),
  search:  _svg('<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'),
  menu:    _svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  compass: _svg('<circle cx="12" cy="12" r="9"/><polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5"/>'),
  calc:    _svg('<rect x="5" y="3" width="14" height="18" rx="2.5"/><path d="M8.5 7.5h7M8.5 12h2M13.5 12h2M8.5 16h2M13.5 16h2"/>')
};
const icon = (n, cls="") => `<span class="ic ${cls}">${ICONS[n]||""}</span>`;

/* SVG 渐变定义（拉丝香槟金箔 + 皇室紫金） */
const GOLD_DEFS = `<svg width="0" height="0" style="position:absolute"><defs>
<linearGradient id="aurum-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#A67B26"/>
  <stop offset="52%" stop-color="#D7B25B"/>
  <stop offset="100%" stop-color="#F5E5B8"/>
</linearGradient>
<linearGradient id="gold-grad-def" x1="0%" y1="0%" x2="100%" y2="100%">
  <stop offset="0%" stop-color="#9A7222"/>
  <stop offset="50%" stop-color="#CFA64C"/>
  <stop offset="100%" stop-color="#EAD296"/>
</linearGradient>
</defs></svg>`;

/* 高定无底框直印鎏金方孔钱徽标 */
const COIN_EMBLEM = `<svg viewBox="0 0 36 36" fill="none" aria-hidden="true">
  <circle cx="18" cy="18" r="15.5" stroke="#EAD296" stroke-width="1.7"/>
  <circle cx="18" cy="18" r="12.2" stroke="rgba(234,210,150,.42)" stroke-width="0.9"/>
  <rect x="13" y="13" width="10" height="10" rx="2.2" stroke="#FFFFFF" stroke-width="1.6"/>
  <path d="M18 2.5v3M18 30.5v3M2.5 18h3M30.5 18h3" stroke="#D7B25B" stroke-width="1.2" stroke-linecap="round"/>
  <circle cx="18" cy="18" r="1.6" fill="#EAD296"/>
</svg>`;
function coinEmblem(){ return COIN_EMBLEM; }

/* 极简精工表盘环形进度（dial=true 时渲染 12 刻度日内瓦表盘纹） */
function ring(pct, size=112, label="", sub="", sw=6.5, dial=false){
  const r = (size - sw)/2 - (dial ? 6 : 0), c = 2*Math.PI*r;
  const clamped = Math.max(0, Math.min(100, pct));
  const off = c * (1 - clamped/100);
  const cx = size/2;
  const fs = Math.max(18, Math.round(size * 0.23));
  let ticks = "";
  if(dial){
    const rOut = cx - 1.5, rIn = cx - 5.5, rInner = r - 7;
    const pts = [];
    for(let i = 0; i < 12; i++){
      const ang = (i * 30) * Math.PI / 180;
      const major = i % 3 === 0;
      const ri = major ? rIn - 1.5 : rIn;
      const x1 = (cx + Math.cos(ang) * rOut).toFixed(1), y1 = (cx + Math.sin(ang) * rOut).toFixed(1);
      const x2 = (cx + Math.cos(ang) * ri).toFixed(1),   y2 = (cx + Math.sin(ang) * ri).toFixed(1);
      pts.push(`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${major?"rgba(232,204,132,.62)":"rgba(232,204,132,.26)"}" stroke-width="${major?1.3:0.9}" stroke-linecap="round"/>`);
    }
    ticks = `<circle cx="${cx}" cy="${cx}" r="${rInner.toFixed(1)}" fill="none" stroke="rgba(232,204,132,.16)" stroke-width="0.9" stroke-dasharray="1.5 5"/>${pts.join("")}`;
  }
  return `
  <div class="ring-block">
    <div class="ring-wrap" style="width:${size}px;height:${size}px">
      <svg width="${size}" height="${size}">
        ${ticks}
        <circle class="ring-track" cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke-width="${sw}"/>
        <circle class="ring-val" cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke-width="${sw}"
          stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${off}"/>
      </svg>
      <div class="ring-num" style="font-size:${fs}px">
        <b class="countup" data-to="${Math.round(clamped)}">0</b>
        <small>%</small>
      </div>
    </div>
    ${(label||sub)?`<div class="ring-cap"><span>${label}</span>${sub?`<em>${sub}</em>`:""}</div>`:""}
  </div>`;
}

function mountAnimations(root=document){
  $$(".ring-val", root).forEach(el => requestAnimationFrame(()=>
    requestAnimationFrame(()=> el.style.strokeDashoffset = el.dataset.off )));
  $$(".countup", root).forEach(el => {
    const to = +el.dataset.to || 0, dur = 760, t0 = performance.now();
    const step = t => { const p = Math.min(1,(t-t0)/dur), e = 1-Math.pow(1-p,3);
      el.textContent = Math.round(to*e); if(p<1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
  $$(".bar>i", root).forEach(el => { const w = el.dataset.w;
    el.style.width = "0%"; requestAnimationFrame(()=>requestAnimationFrame(()=> el.style.width = w+"%")); });
}

/* Toast（克制单行胶囊，最多同时展示 2 条不堆叠遮挡） */
function toast(msg, type=""){
  const host = $("#toasts"); if(!host) return;
  while(host.children.length >= 2) host.firstElementChild.remove();
  const t = document.createElement("div");
  t.className = "toast "+type;
  t.innerHTML = `${icon(type==="gold"?"star":"check")}<span>${msg}</span>`;
  host.appendChild(t);
  setTimeout(()=>{ t.style.transition="all .32s"; t.style.opacity="0"; t.style.transform="translateY(6px)";
    setTimeout(()=>t.remove(), 340); }, 2200);
}
const UI = { toast };

/* 克制紫金微粒庆祝 */
function confetti(n=22){
  const colors = ["#1E1A16","#6F6457","#C4A259","#E6D3A3"];
  for(let i=0;i<n;i++){
    const d = document.createElement("i");
    const sz = 6 + Math.random()*6;
    d.style.cssText = `position:fixed;z-index:300;top:-4vh;left:${Math.random()*100}vw;width:${sz}px;height:${sz}px;
      border-radius:${i%2?99:2}px;background:${colors[i%colors.length]};opacity:.88;pointer-events:none;display:block;
      animation:fallDown ${1.4+Math.random()*1.4}s ${Math.random()*.5}s cubic-bezier(.3,.4,.6,1) forwards`;
    document.body.appendChild(d);
    setTimeout(()=>d.remove(), 3800);
  }
}

/* 每日金句 */
const QUOTES = [
  ["风险来自于你不知道自己在做什么。","沃伦 · 巴菲特"],
  ["市场先生每天都在报价，但你可以选择不理他。","本杰明 · 格雷厄姆"],
  ["截断亏损，让利润奔跑。","交易铁律"],
  ["价格是你付出的，价值是你得到的。","沃伦 · 巴菲特"],
  ["重要的不是对错频次，而是对时赚多少、错时亏多少。","乔治 · 索罗斯"],
  ["投资第一原则是不要亏损，第二原则是记住第一条。","沃伦 · 巴菲特"],
  ["市场保持非理性的时间，可能比你保持不破产的时间更长。","约翰 · 梅纳德 · 凯恩斯"],
  ["计划你的交易，交易你的计划。","交易铁律"],
  ["分散化是对无知的保护。","查理 · 芒格"],
  ["仓位决定心态，止损决定生死。","交易铁律"],
  ["知行合一：未有知而不行者，知而不行只是未知。","王阳明"],
  ["知道自己能力圈的边界，比圈大圈小重要得多。","查理 · 芒格"],
  ["市场短期是投票机，长期是称重机。","本杰明 · 格雷厄姆"],
  ["真正要防范的不是波动，而是不可挽回的永久损失。","霍华德 · 马克斯"],
  ["先想清楚会怎么输，再谈能怎么赢。","风控箴言"],
  ["把睡不着的仓位减到睡得着，是最高级的风控。","仓位箴言"],
  ["费率是确定的，收益是不确定的——先管住确定的。","基金箴言"],
  ["回撤 50% 要翻倍才能回本——风控永远排在收益前面。","复利箴言"],
  ["定投的真本事不在买，而在跌的时候拿得住。","基金箴言"],
  ["能管住手的人，才配谈眼光。","纪律箴言"],
  ["复利需要的不是聪明，是年复一年的在场。","投资箴言"],
  ["别人押注运气时，你押注纪律——运气会用完，纪律不会。","投资箴言"]
];
function quoteOfToday(){
  const d = new Date();
  const doy = Math.floor((d - new Date(d.getFullYear(),0,0)) / 864e5);
  return QUOTES[doy % QUOTES.length];
}

function greet(){
  const h = new Date().getHours();
  return h<5?"夜深了":h<9?"早上好":h<12?"上午好":h<14?"中午好":h<18?"下午好":h<23?"晚上好":"夜深了";
}

function stageBadge(st){
  const info = stageInfo(st.id);
  const locked = !stageUnlocked(st.id);
  const doneAll = info.done === info.total;
  return `<div class="mini-stage ${doneAll?"done-st":""} ${locked?"lock-st":""}" data-go="#/stage/${st.id}">
    <span class="dot">${st.cn||"章"}</span>
    <div style="flex:1;min-width:0">
      <div class="between" style="gap:8px">
        <b style="font-size:13.5px;font-weight:500">${st.title}</b>
        <span class="pct num">${locked?icon("lock"):info.pct+"%"}</span>
      </div>
      <div class="bar thin ${doneAll?"gold":""}" style="margin-top:5px"><i data-w="${info.pct}"></i></div>
    </div></div>`;
}

/* ---------- 统一二级模块切换条（知识库 / 练测复习） ---------- */
function hubTabs(group, active){
  if(group === "library"){
    const caseN = (window.CASEBOOK_DATA || []).length;
    const pbN = (window.PLAYBOOK || []).length;
    const termN = (window.CURRICULUM || []).reduce((a,st)=>a+(st.lessons||[]).reduce((b,l)=>b+(l.points||[]).length,0),0);
    const items = [
      { id:"cases",    href:"#/cases",    ic:"globe",   t:"金融史案例馆", badge:`${caseN} 场` },
      { id:"playbook", href:"#/playbook", ic:"compass", t:"实战路由",     badge:`${pbN} 场景` },
      { id:"glossary", href:"#/glossary", ic:"search",  t:"金融词典",     badge:`${termN} 词` }
    ];
    return `<nav class="hub-tabs" aria-label="知识库子模块">${items.map(x =>
      `<a class="hub-tab ${active===x.id?"on":""}" href="${x.href}">${icon(x.ic)}<span>${x.t}</span><em class="num">${x.badge}</em></a>`
    ).join("")}</nav>`;
  }
  if(group === "train"){
    const due = typeof SRS !== "undefined" ? SRS.dueCount() : 0;
    const wrongN = Object.keys((typeof S !== "undefined" && S.wrong) || {}).length;
    const items = [
      { id:"review",   href:"#/review",           ic:"zap",    t:"间隔复习", badge: due ? `${due} 待复` : "卡片" },
      { id:"practice", href:"#/practice/pattern", ic:"trend",  t:"实操训练", badge:"6 项" },
      { id:"daily",    href:"#/daily",            ic:"target", t:"每日一卷", badge:"5 题" },
      { id:"wrong",    href:"#/wrong",            ic:"book",   t:"错题本",   badge:`${wrongN} 题` }
    ];
    return `<nav class="hub-tabs" aria-label="练测复习子模块">${items.map(x =>
      `<a class="hub-tab ${active===x.id?"on":""}" href="${x.href}">${icon(x.ic)}<span>${x.t}</span><em class="num">${x.badge}</em></a>`
    ).join("")}</nav>`;
  }
  return "";
}

/* ---------- 全局快捷检索面板（Cmd/Ctrl + K） ---------- */
function initCommandPalette(){
  if($("#cmdMask")) return;
  const mask = document.createElement("div");
  mask.id = "cmdMask";
  mask.className = "cmd-mask";
  mask.setAttribute("role", "dialog");
  mask.setAttribute("aria-modal", "true");
  mask.setAttribute("aria-label", "全站快捷检索");
  mask.innerHTML = `
    <div class="cmd-box">
      <div class="cmd-head">
        ${icon("search")}
        <input id="cmdInp" type="text" placeholder="搜课程、金融史案例、计算器、实战场景或术语…" autocomplete="off">
        <button type="button" class="cmd-esc" id="cmdClose">ESC</button>
      </div>
      <div class="cmd-cats" id="cmdCats">
        <button type="button" data-c="all" class="on">全部</button>
        <button type="button" data-c="tool">工具</button>
        <button type="button" data-c="lesson">课程</button>
        <button type="button" data-c="case">案例</button>
        <button type="button" data-c="playbook">路由</button>
        <button type="button" data-c="term">词典</button>
      </div>
      <div class="cmd-list" id="cmdList"></div>
      <div class="cmd-foot">
        <span>↑↓ 选择 · Enter 直达 · ESC 关闭</span>
        <span id="cmdStat" class="num"></span>
      </div>
    </div>`;
  document.body.appendChild(mask);

  let pool = null, cat = "all", activeIdx = 0, visibleItems = [];
  function buildPool(){
    if(pool) return pool;
    const out = [
      { cat:"tool", ic:"coins",  t:"01 · 发薪日分账 & 公积金/个税测算器", s:"输入月薪与公积金，算清税后到手、个税、个人养老金与自动分账", go:"#/dojo/calc/payday", tag:"计算器" },
      { cat:"tool", ic:"shield", t:"02 · 四笔钱存量分桶配置器", s:"按家庭存款自动拆分应急活钱、保障预算、稳钱与可投长钱", go:"#/dojo/calc/bucket", tag:"计算器" },
      { cat:"tool", ic:"trend",  t:"03 · 定投复利 & 费率损耗模拟器", s:"可视化对比低费宽基与高费基金在长周期的复利差距", go:"#/dojo/calc/comp", tag:"计算器" },
      { cat:"tool", ic:"scale",  t:"04 · 房贷提前还 vs 投资剪刀差", s:"三道闸门一键测算省息金额与稳健投资复利利差", go:"#/dojo/calc/mortgage", tag:"计算器" },
      { cat:"tool", ic:"chart",  t:"05 · 杜邦 ROE 拆解 & 估值安全边际", s:"盈利能力×周转率×杠杆拆解 + PEG 与国债风险溢价", go:"#/dojo/calc/dupont", tag:"计算器" },
      { cat:"tool", ic:"globe",  t:"06 · 资产组合极端危机压力测试仪", s:"模拟 2008/2015/2022/滞胀四场危机下的最大回撤", go:"#/dojo/calc/stress", tag:"计算器" },
      { cat:"tool", ic:"target", t:"07 · 风险预算仓位 & 止损反推器", s:"按单笔最大亏损 ≤2% 铁律自动算出整百股上限与盈亏比", go:"#/dojo/calc/risk", tag:"计算器" },
      { cat:"tool", ic:"check",  t:"职场人 30 天发薪日财务落地清单", s:"4 周 12 项可勾选执行路线，按步跑通个人财务系统", go:"#/dojo/roadmap", tag:"落地" },
      { cat:"tool", ic:"award",  t:"个人投资宪法（7 问书面铁律）", s:"把仓位上限、止损与再平衡规则白纸黑字锁死", go:"#/dojo/constitution", tag:"纪律" },
      { cat:"tool", ic:"shield", t:"盘前十问清单 / 书面交易计划 / 交易日志", s:"开仓前核对纪律、记录七要素计划与情绪复盘", go:"#/dojo/check", tag:"纪律" },
      { cat:"tool", ic:"globe",  t:"金融史案例与危机复盘馆（12 场）", s:"2023 硅谷银行 / 2022 股债双杀 / 2008 次贷 / 黄金周期", go:"#/cases", tag:"案例馆" },
      { cat:"tool", ic:"trend",  t:"实操训练：K 线盘面 / 财报拆解 / 美林时钟", s:"交互式看盘与财报排雷实训", go:"#/practice/pattern", tag:"实操" },
      { cat:"tool", ic:"target", t:"每日一卷（5 题综合防遗忘混测）", s:"跨章节高频检错，强化长期留存", go:"#/daily", tag:"测验" }
    ];
    (window.CURRICULUM || []).forEach(st => {
      (st.lessons || []).forEach(l => {
        out.push({ cat:"lesson", ic:"book", t:l.title, s:`${st.title} · ${l.hook || ""}`, go:`#/lesson/${l.id}`, tag:"课程" });
        (l.points || []).forEach(p => {
          out.push({ cat:"term", ic:"search", t:p.t, s:p.d, go:`#/glossary/${encodeURIComponent(p.t)}`, tag:"词典" });
        });
      });
    });
    (window.CASEBOOK_DATA || []).forEach(c => {
      out.push({ cat:"case", ic:"globe", t:c.title, s:`${c.era} · ${c.summary}`, go:`#/cases/${c.id}`, tag:"案例" });
    });
    (window.PLAYBOOK || []).forEach(p => {
      out.push({ cat:"playbook", ic:"compass", t:p.scene, s:`${p.tag} · ${p.brief}`, go:"#/playbook", tag:"路由" });
    });
    pool = out;
    return pool;
  }

  const inp = $("#cmdInp", mask), listEl = $("#cmdList", mask), statEl = $("#cmdStat", mask);
  function renderList(){
    const all = buildPool();
    const kw = (inp.value || "").trim().toLowerCase();
    let matched = all.filter(it => (cat === "all" || it.cat === cat) && (!kw || (it.t + " " + it.s + " " + it.tag).toLowerCase().includes(kw)));
    const totalMatched = matched.length;
    visibleItems = matched.slice(0, 14);
    activeIdx = Math.min(activeIdx, Math.max(0, visibleItems.length - 1));
    statEl.textContent = `匹配 ${totalMatched} 项`;
    if(!visibleItems.length){
      listEl.innerHTML = `<div class="empty" style="padding:28px 16px">${icon("search")}<p>未找到「${esc(inp.value)}」，换个关键词如：个税、公积金、黄金、房贷、硅谷银行</p></div>`;
      return;
    }
    listEl.innerHTML = visibleItems.map((it, i) => `
      <button type="button" class="cmd-item ${i===activeIdx?"act":""}" data-ci="${i}">
        <span class="cmd-ic">${icon(it.ic)}</span>
        <span class="cmd-txt"><b>${esc(it.t)}</b><span>${esc(it.s)}</span></span>
        <span class="tag gray">${esc(it.tag)}</span>
      </button>`).join("");
    $$("[data-ci]", listEl).forEach(btn => {
      btn.addEventListener("mouseenter", () => {
        activeIdx = +btn.dataset.ci;
        $$("[data-ci]", listEl).forEach(x => x.classList.toggle("act", +x.dataset.ci === activeIdx));
      });
      btn.addEventListener("click", () => pick(visibleItems[+btn.dataset.ci]));
    });
  }
  function pick(item){
    if(!item) return;
    close();
    go(item.go);
  }
  function open(){
    mask.classList.add("open");
    document.body.classList.add("lock");
    activeIdx = 0;
    renderList();
    setTimeout(() => { inp.focus(); inp.select(); }, 20);
  }
  function close(){
    mask.classList.remove("open");
    document.body.classList.remove("lock");
  }

  const trigger = $("#cmdBtn");
  if(trigger) trigger.addEventListener("click", open);
  $("#cmdClose", mask).addEventListener("click", close);
  mask.addEventListener("click", e => { if(e.target === mask) close(); });
  $$("#cmdCats button", mask).forEach(b => b.addEventListener("click", () => {
    cat = b.dataset.c;
    $$("#cmdCats button", mask).forEach(x => x.classList.toggle("on", x === b));
    activeIdx = 0;
    renderList();
    inp.focus();
  }));
  inp.addEventListener("input", () => { activeIdx = 0; renderList(); });
  document.addEventListener("keydown", e => {
    if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"){
      e.preventDefault();
      mask.classList.contains("open") ? close() : open();
      return;
    }
    if(!mask.classList.contains("open")) return;
    if(e.key === "Escape"){ e.preventDefault(); close(); }
    else if(e.key === "ArrowDown"){
      e.preventDefault();
      if(visibleItems.length){ activeIdx = (activeIdx + 1) % visibleItems.length; renderList(); const cur = $(`[data-ci="${activeIdx}"]`, listEl); if(cur) cur.scrollIntoView({block:"nearest"}); }
    } else if(e.key === "ArrowUp"){
      e.preventDefault();
      if(visibleItems.length){ activeIdx = (activeIdx - 1 + visibleItems.length) % visibleItems.length; renderList(); const cur = $(`[data-ci="${activeIdx}"]`, listEl); if(cur) cur.scrollIntoView({block:"nearest"}); }
    } else if(e.key === "Enter" && visibleItems[activeIdx]){
      e.preventDefault(); pick(visibleItems[activeIdx]);
    }
  });
  window.openQuickSearch = open;
}

/* ---------- 滚动微交互：顶栏阴影层次 + 返回顶部鎏金悬浮按钮 ---------- */
function initScrollUX(){
  const nav = $(".topnav"), bt = $("#backTop");
  if(bt){
    bt.innerHTML = icon("chevR");
    bt.addEventListener("click", () => window.scrollTo({ top:0, behavior:"smooth" }));
  }
  const onScroll = () => {
    const y = window.scrollY || 0;
    if(nav) nav.classList.toggle("scrolled", y > 18);
    if(bt) bt.classList.toggle("show", y > 420);
  };
  window.addEventListener("scroll", onScroll, { passive:true });
  onScroll();
}
