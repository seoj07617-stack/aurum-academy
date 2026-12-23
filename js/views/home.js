/* ============================================================
   views/home.js — 首页：学习路线 / 科学方法 / 今日 15 分钟微闭环
   彻底修复首日假完成问题，聚焦「今天下一步该做什么」
   ============================================================ */
"use strict";
VIEWS.home = function(){
  const el = document.createElement("div");
  const t = dayKey();
  const tr = activeTrack();
  const order = trackLessonOrder();
  const nl = nextLessonId();
  const due = SRS.dueCount();
  const wrongN = Object.keys(S.wrong).length;
  const lv = levelInfo();
  const [qt, qa] = quoteOfToday();
  const doneInTrack = order.filter(id => LState(id).done).length;
  const doneAll = ORDER.filter(id => LState(id).done).length;
  const masteryAvg = Math.round(ORDER.reduce((a,id)=>a+LState(id).mastery,0)/Math.max(1,ORDER.length));
  const pbCount = (window.PLAYBOOK || []).length;
  const caseCount = (window.CASEBOOK_DATA || []).length;
  const termCount = CURRICULUM.reduce((a, st) => a + st.lessons.reduce((b, l) => b + l.points.length, 0), 0);

  /* 今日 15 分钟真实微闭环（3 项硬核动作，绝不首日误报完成） */
  const lessonDoneToday = S.lastLessonDay === t;
  const dailyDoneToday = !!(S.dailyMix && S.dailyMix.date === t);
  const reviewDoneToday = S.lastReviewDay === t || dailyDoneToday;
  const actionDoneToday = todayActionDone();

  let reinforceSub = "完成第 1 课测验后，自动激活间隔复习与每日 5 题混测";
  let reinforceGo = nl ? `#/lesson/${nl}` : "#/daily";
  if(due > 0){
    reinforceSub = `${due} 张记忆卡片今日到期（约 3 分钟）`;
    reinforceGo = "#/review";
  } else if(wrongN > 0){
    reinforceSub = `错题本还有 ${wrongN} 道薄弱题待消灭`;
    reinforceGo = "#/wrong";
  } else if(doneAll > 0){
    reinforceSub = dailyDoneToday
      ? `今日一卷已完成（${S.dailyMix.score}/${S.dailyMix.total}）`
      : "今日无到期卡，去做 5 题「每日一卷」防遗忘";
    reinforceGo = "#/daily";
  }

  const nextMeta = nl && window.LESSON_META && LESSON_META[nl];
  const tasks = [
    {
      ic:"book", t:"1. 攻克 1 节新课（约 8 分钟）",
      s: nl ? `推荐：《${LESSON[nl].title}》 · ${LESSON[nl].mins} 分钟` : "当前路线课程已全部学完，可切换路线或巩固复习",
      done: lessonDoneToday || !nl,
      go: nl ? `#/lesson/${nl}` : "#/map"
    },
    {
      ic:"zap", t:"2. 巩固旧记忆（约 3 分钟）",
      s: reinforceSub,
      done: reviewDoneToday,
      go: reinforceGo
    },
    {
      ic:"shield", t:"3. 完成 1 个现实微行动（约 2 分钟）",
      s: actionDoneToday
        ? "今日已落地微行动，知行合一 +1"
        : (nextMeta ? `课后行动：${nextMeta.action}` : "用财务计算台算一次四笔钱或填一份盘前清单"),
      done: actionDoneToday,
      go: nl ? `#/lesson/${nl}` : "#/dojo/calc"
    }
  ];
  const loopDone = tasks.filter(x => x.done).length;
  const loopPct = Math.round(loopDone / tasks.length * 100);

  const rmDone = Object.keys(S.roadmap || {}).length;
  const pillars = [
    { ic:"map",   t:"课程体系",   s:"四篇章系统阶梯 · 路线切换", stat:`${CURRICULUM.length} 阶 · ${ORDER.length} 课`, go:"#/map", accent:true },
    { ic:"calc",  t:"财务工具台", s:"7 大计算器 · 30 天落地与纪律", stat:`12 项 · 已落 ${rmDone}/12`, go:"#/dojo/calc/payday" },
    { ic:"globe", t:"知识库",     s:"金融史案例 · 实战路由 · 词典", stat:`${caseCount} 案例 · ${pbCount} 场景`, go:"#/cases" },
    { ic:"trend", t:"练测复习",   s:"间隔卡片 · 实操看盘 · 错题本", stat: due ? `${due} 张待复习` : `${termCount} 条核心点`, go:"#/review" }
  ];

  const trackCards = Object.values(window.TRACKS || {}).map(tk => {
    const isOn = tk.id === tr.id;
    return `
    <button class="track-card ${isOn?"on":""}" data-track="${tk.id}">
      <div class="tc-head">
        <b>${esc(tk.name)}</b>
        <span class="tag ${isOn?"gold-foil":""}">${isOn?"当前路线":esc(tk.badge)}</span>
      </div>
      <p>${esc(tk.sub)}</p>
      <span class="tc-meta">${esc(tk.meta)}</span>
    </button>`;
  }).join("");

  el.innerHTML = `
  <div class="wrap st">
    <div class="hero">
      <div class="glass hero-main">
        <div class="kicker">AURUM ACADEMY · ${esc(tr.name)}</div>
        <h1>${greet()}，今天稳步精进一课</h1>
        <p class="hero-sub">当前路线已完成 <b class="num purple-text">${doneInTrack}/${order.length}</b> 课（全库 ${doneAll}/${ORDER.length} 课）· 平均掌握度 <b class="num gold-text">${masteryAvg}%</b></p>
        <div class="row" style="margin-top:18px;flex-wrap:wrap;gap:10px">
          ${nl ? `<button class="btn btn-gold" data-go="#/lesson/${nl}">${icon("book")} 开始下一课：${esc(LESSON[nl].title.split("：")[0])}</button>`
               : `<button class="btn btn-gold" data-go="#/map">${icon("map")} 查看全部课程</button>`}
          <button class="btn btn-primary" data-go="#/dojo/calc/payday">${icon("calc")} 打开财务工具台</button>
        </div>
        <div class="quote-card">
          <p>${esc(qt)}</p>
          <cite>—— ${esc(qa)}</cite>
        </div>
      </div>

      <div class="hero-side">
        <div class="glass today-ring">
          <span class="medallion-kicker">DAILY SOVEREIGN LOOP</span>
          ${ring(loopPct, 138, "今日微闭环", `${loopDone} / ${tasks.length} 项完成`, 6, true)}
          <div class="med-stats">
            <div class="ms-col"><b class="num">${S.streak.n} <small>天</small></b><span>连续打卡</span></div>
            <div class="ms-col"><b class="num">${S.xpToday}<small>/25</small></b><span>今日 XP</span></div>
          </div>
        </div>
      </div>
    </div>

    <div class="glass loop-card" style="margin-bottom:18px">
      <div class="loop-head">
        <div class="card-title" style="margin:0">${icon("target")} 今日 15 分钟行动单</div>
        <span class="tiny">小步高频 · 每天只做这 3 件事，绝不贪多</span>
      </div>
      ${tasks.map(tk=>`
      <div class="task-row ${tk.done?"done":""}" data-go="${tk.go}">
        <div class="task-ic">${icon(tk.done?"check":tk.ic)}</div>
        <div class="t"><b>${esc(tk.t)}</b><span>${esc(tk.s)}</span></div>
        <span class="go">${tk.done?"已完成":`前往 ${icon("chevR")}`}</span>
      </div>`).join("")}
    </div>

    <div class="pillar-grid" aria-label="学院四大核心模块">
      ${pillars.map((p, idx) => `
      <button class="pillar-card ${p.accent?"accent":""}" data-go="${p.go}">
        <div class="pc-head">
          <span class="pc-ic">${icon(p.ic)}</span>
          <span class="pc-idx num">0${idx+1}</span>
        </div>
        <b>${p.t}</b>
        <span>${p.s}</span>
        <div class="pc-foot">
          <em class="pc-stat" style="font-style:normal">${p.stat}</em>
          <span class="pc-arr">→</span>
        </div>
      </button>`).join("")}
    </div>

    <div class="glass glass-pad" style="margin-top:18px">
      <div class="between" style="flex-wrap:wrap;gap:8px">
        <div class="card-title" style="margin:0">${icon("compass")} 学习路线（三选一）</div>
        <span class="tiny">切换路线完全保留历史进度</span>
      </div>
      <div class="track-grid">${trackCards}</div>
      <details class="deep-box" style="margin-top:14px">
        <summary><span class="dtag">学习法</span>为什么这样设计？点击查看「15 分钟四步防放弃法」</summary>
        <div class="deep-body" style="padding-top:12px">
          <p style="margin-top:0;color:var(--ink2);font-size:13px">传统教材上来就讲宏观，新手还没理清应急金和风控就被劝退。这里改为<b>「先保底、税务与防骗 → 再学宽基配置、稳健增强与红利实战 → 最后进阶全球视野、历史危机、财报估值与技术纪律」</b>，每课拆成四步：</p>
          <div class="method-grid">
            ${(window.STUDY_METHOD||[]).map(m=>`
            <div class="method-step">
              <span class="ms-no">STEP ${m.step}</span>
              <b>${esc(m.title)}</b>
              <p>${esc(m.desc)}</p>
            </div>`).join("")}
          </div>
        </div>
      </details>
    </div>

    <div class="home-grid" style="margin-top:18px">
      <div class="glass glass-pad">
        <div class="between" style="margin-bottom:10px">
          <div class="card-title" style="margin:0">${icon("map")} 当前路线进度</div>
          <a href="#/map" class="tiny" style="color:var(--gold-deep);font-weight:600">全部 ${CURRICULUM.length} 阶段 →</a>
        </div>
        <div class="mini-stages">${trackStages().map(stageBadge).join("")}</div>
      </div>

      <div class="glass glass-pad stack">
        <div class="between">
          <div class="card-title" style="margin:0">${icon("chart")} 能力仪表盘</div>
          <a href="#/stats" class="tiny" style="color:var(--gold-deep);font-weight:600">数据与同步 →</a>
        </div>
        <div class="stat-grid" style="grid-template-columns:1fr 1fr;gap:10px;margin-bottom:0">
          <div class="calc-kpi gold"><b>${S.xp}</b><span>累计经验 XP</span></div>
          <div class="calc-kpi"><b>${doneAll}<small style="font-size:13px;color:var(--ink3)">/${ORDER.length}</small></b><span>全库已完成</span></div>
          <div class="calc-kpi gold"><b>${Object.keys(S.actions||{}).length}</b><span>已落地微行动</span></div>
          <div class="calc-kpi"><b>${SRS.health()}<small style="font-size:13px;color:var(--ink3)">/100</small></b><span>记忆健康度</span></div>
        </div>
        <div style="margin-top:auto">
          <div class="between" style="margin-bottom:6px">
            <span class="tiny">当前段位：<b style="color:var(--obsidian)">${lv.name}</b></span>
            <span class="tiny num">${lv.nextAt?`${S.xp} / ${lv.nextAt} XP`:"已满级"}</span>
          </div>
          <div class="bar"><i data-w="${Math.round(lv.pct*100)}"></i></div>
        </div>
      </div>
    </div>
  </div>`;

  $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
  $$("[data-track]", el).forEach(b => b.addEventListener("click", () => {
    const id = b.dataset.track;
    if(id === S.track) return;
    setTrack(id);
    toast(`已切换至「${TRACKS[id].name}」`, "gold");
    App.route();
  }));
  mountAnimations(el);
  return el;
};
