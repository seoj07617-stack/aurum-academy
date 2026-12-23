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
    { ic:"map",     t:"课程体系",   s:"四篇章系统阶梯",   stat:`${CURRICULUM.length} 阶 · ${ORDER.length} 课`, go:"#/map", accent:true },
    { ic:"calc",    t:"财务计算台", s:"发薪分账·个税·压力测", stat:"7 大交互模型", go:"#/dojo/calc" },
    { ic:"check",   t:"30 天落地",  s:"职场人执行清单",   stat:`已完成 ${rmDone}/12 项`, go:"#/dojo/roadmap" },
    { ic:"globe",   t:"金融史案例馆", s:"危机与泡沫复盘",   stat:`${caseCount} 场深度档案`, go:"#/cases" },
    { ic:"compass", t:"实战路由",   s:"遇事反查动作单",   stat:`${pbCount} 个真实场景`, go:"#/playbook" },
    { ic:"search",  t:"金融词典",   s:"定义·案例·误区",   stat:`${termCount} 条核心词`, go:"#/glossary" }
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
          <button class="btn btn-primary" data-go="#/dojo/calc">${icon("calc")} 7 大计算台</button>
          <button class="btn btn-ghost" data-go="#/dojo/roadmap">${icon("target")} 30 天职场落地</button>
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

    <div class="pillar-grid" aria-label="学院六大核心模块">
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

    <div class="glass loop-card">
      <div class="loop-head">
        <div class="card-title" style="margin:0">${icon("target")} 今日 15 分钟学习清单</div>
        <span class="tiny">小步高频 · 每天只做这 3 件事，绝不贪多</span>
      </div>
      ${tasks.map(tk=>`
      <div class="task-row ${tk.done?"done":""}" data-go="${tk.go}">
        <div class="task-ic">${icon(tk.done?"check":tk.ic)}</div>
        <div class="t"><b>${esc(tk.t)}</b><span>${esc(tk.s)}</span></div>
        <span class="go">${tk.done?"已完成":`前往 ${icon("chevR")}`}</span>
      </div>`).join("")}
    </div>

    <div class="glass glass-pad" style="margin-top:18px">
      <div class="between" style="flex-wrap:wrap;gap:8px">
        <div class="card-title" style="margin:0">${icon("compass")} 怎么学最有效：三选一学习路线</div>
        <span class="tiny">切换路线完全保留历史进度</span>
      </div>
      <div class="track-grid">${trackCards}</div>
      <details class="deep-box" style="margin-top:14px">
        <summary><span class="dtag">学习法</span>为什么这样重构？点击看「15 分钟四步防放弃法」</summary>
        <div class="deep-body" style="padding-top:12px">
          <p style="margin-top:0;color:var(--ink2);font-size:13px">旧版按教科书从宏观经济学讲起，新手还没理清应急金和风控就被 6 节宏观劝退。新版改为<b>「先保底、税务与防骗 → 再学宽基配置、稳健增强与红利实战 → 最后进阶全球视野、历史危机、财报估值与技术纪律」</b>，每课拆成四步：</p>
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

    <div class="glass loop-card" style="margin-top:16px">
      <div class="between" style="align-items:center;gap:12px;flex-wrap:wrap">
        <div class="row" style="gap:12px;align-items:center">
          <span class="task-ic" style="width:38px;height:38px">${icon("globe")}</span>
          <div>
            <b style="font-size:14.5px;display:block">金融史案例馆 × 实战路由双库联动</b>
            <span class="tiny" style="color:var(--ink2)">${caseCount} 场百年危机与暴雷复盘 + ${pbCount} 个遇事反查动作场景，读懂历史周期，遇事不再拍脑袋</span>
          </div>
        </div>
        <div class="row" style="gap:8px;flex-wrap:wrap">
          <button class="btn btn-gold btn-sm" data-go="#/cases">进入案例馆 ${icon("chevR")}</button>
          <button class="btn btn-ghost btn-sm" data-go="#/playbook">实战路由 ${icon("chevR")}</button>
        </div>
      </div>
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
        <div class="card-title" style="margin:0">${icon("chart")} 能力仪表盘</div>
        <div class="stat-grid" style="grid-template-columns:1fr 1fr;gap:10px;margin-bottom:0">
          <div class="calc-kpi gold"><b>${S.xp}</b><span>累计经验 XP</span></div>
          <div class="calc-kpi"><b>${doneAll}<small style="font-size:13px;color:var(--ink3)">/${ORDER.length}</small></b><span>全库已完成</span></div>
          <div class="calc-kpi gold"><b>${Object.keys(S.actions||{}).length}</b><span>已落地微行动</span></div>
          <div class="calc-kpi"><b>${SRS.health()}<small style="font-size:13px;color:var(--ink3)">/100</small></b><span>记忆健康度</span></div>
        </div>
        <div>
          <div class="between" style="margin-bottom:6px">
            <span class="tiny">当前段位：<b style="color:var(--purple)">${lv.name}</b></span>
            <span class="tiny num">${lv.nextAt?`${S.xp} / ${lv.nextAt} XP`:"已满级"}</span>
          </div>
          <div class="bar"><i data-w="${Math.round(lv.pct*100)}"></i></div>
        </div>
        <div class="row" style="flex-wrap:wrap;gap:8px;margin-top:auto">
          <button class="btn btn-primary btn-sm" data-go="#/map">${icon("map")} 进入课程</button>
          <button class="btn btn-ghost btn-sm" data-go="#/practice/pattern">${icon("trend")} 实操训练</button>
          <button class="btn btn-ghost btn-sm" data-go="#/dojo/constitution">${icon("award")} 投资宪法</button>
          <button class="btn btn-ghost btn-sm" data-go="#/stats">${icon("chart")} 数据同步</button>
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
