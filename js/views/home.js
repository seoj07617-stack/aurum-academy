/* ============================================================
   views/home.js — 首页大改：零基础一眼看懂的 4 层清晰架构
   1. 双卡主视觉（Hero + 今日闭环表盘）
   2. 「我是第一次来 / 从哪开始？」三张小白情景直达卡（发工资怎么管 / 14天入门 / 金融防骗）
   3. 今日 15 分钟三步行动单 + 四大核心模块索引
   4. 学习路线选择 & 能力进度看板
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
  const nextPlain = nl && window.PLAIN_LESSONS && PLAIN_LESSONS[nl];
  const tasks = [
    {
      no:"STEP 01", ic:"book", t:"读懂 1 节人话金融课（约 8 分钟）",
      s: nl ? `下一课：《${LESSON[nl].title.split("：")[0]}》—— ${nextPlain ? nextPlain.gist : LESSON[nl].hook}` : "当前路线已学完，可切换路线或巩固复习",
      done: lessonDoneToday || !nl,
      go: nl ? `#/lesson/${nl}` : "#/map"
    },
    {
      no:"STEP 02", ic:"zap", t:"花 3 分钟唤醒旧记忆",
      s: reinforceSub,
      done: reviewDoneToday,
      go: reinforceGo
    },
    {
      no:"STEP 03", ic:"shield", t:"顺手做 1 件护钱小动作（约 2 分钟）",
      s: actionDoneToday
        ? "今日已落地微行动，知行合一 +1"
        : (nextMeta ? nextMeta.action : "去工具台算一次工资分账与个税省钱方案"),
      done: actionDoneToday,
      go: nl ? `#/lesson/${nl}` : "#/dojo/calc/payday"
    }
  ];
  const loopDone = tasks.filter(x => x.done).length;
  const loopPct = Math.round(loopDone / tasks.length * 100);

  /* 新手零门槛情景直达（专门解决“内容多不知道先看哪个”的痛点） */
  const starterScenes = [
    {
      tag:"上班族首选",
      ic:"coins",
      title:"刚发工资 / 有公积金，钱该怎么分？",
      desc:"1 分钟算清税后真实到手、7 项个税怎么省、年终奖怎么选、每月存多少钱定投最舒服。",
      btn:"去算工资与分账",
      go:"#/dojo/calc/payday"
    },
    {
      tag:"零基础破冰",
      ic:"shield",
      title:"完全不懂金融，怕被骗、怕买亏怎么办？",
      desc:"不用啃枯燥教材！直接从「30 秒人话导读」第一课开始，先装好防骗和保本安全带。",
      btn:"从第 1 课人话读起",
      go:"#/lesson/s0l1"
    },
    {
      tag:"遇到具体问题",
      ic:"compass",
      title:"基金套了 / 纠结提前还房贷 / 怕暴雷？",
      desc:`直接打开 ${pbCount} 个真实生活场景行动单 + ${caseCount} 场历史崩盘大白话警钟，对号入座查做法。`,
      btn:"去查实战场景单",
      go:"#/playbook"
    }
  ];

  const rmDone = Object.keys(S.roadmap || {}).length;
  const pillars = [
    { ic:"map",   t:"课程体系",   s:"每课配「30秒人话总纲」与生活比喻", stat:`${CURRICULUM.length} 阶 · ${ORDER.length} 课`, go:"#/map", accent:true },
    { ic:"calc",  t:"财务工具台", s:"算工资个税 · 算房贷 · 30 天打卡单", stat:`12 项工具 · 已落 ${rmDone}/12`, go:"#/dojo/calc/payday" },
    { ic:"globe", t:"知识库",     s:"历史崩盘白话警钟 · 遇事反查 · 词典", stat:`${caseCount} 案例 · ${pbCount} 场景`, go:"#/cases" },
    { ic:"trend", t:"练测复习",   s:"记忆翻卡 · 看图实操 · 每日 5 题", stat: due ? `${due} 张待复习` : `${termCount} 个核心词`, go:"#/review" }
  ];

  const trackCards = Object.values(window.TRACKS || {}).map(tk => {
    const isOn = tk.id === tr.id;
    return `
    <button type="button" class="track-card ${isOn?"on":""}" data-track="${tk.id}">
      <div class="tc-head">
        <b>${esc(tk.name)}</b>
        <span class="tag ${isOn?"gold-foil":""}">${isOn?"当前使用":esc(tk.badge)}</span>
      </div>
      <p>${esc(tk.sub)}</p>
      <span class="tc-meta">${esc(tk.meta)}</span>
    </button>`;
  }).join("");

  el.innerHTML = `
  <div class="wrap st home-v5">
    <!-- 1. 主视觉：白话定位 + 今日闭环表盘 -->
    <div class="hero">
      <div class="glass hero-main">
        <div class="kicker">AURUM ACADEMY · 把复杂金融翻译成人话</div>
        <h1>${greet()}，先守住钱袋子，再稳稳滚雪球</h1>
        <p class="hero-sub">全站 53 节课已全部重编<b>「30 秒人话总纲 + 生活比喻」</b>。当前「${esc(tr.name)}」已完成 <b class="num purple-text">${doneInTrack}/${order.length}</b> 课 · 平均掌握度 <b class="num gold-text">${masteryAvg}%</b></p>
        <div class="row" style="margin-top:20px;flex-wrap:wrap;gap:10px">
          ${nl ? `<button type="button" class="btn btn-gold" data-go="#/lesson/${nl}">${icon("book")} 继续学习：${esc(LESSON[nl].title.split("：")[0])}</button>`
               : `<button type="button" class="btn btn-gold" data-go="#/map">${icon("map")} 浏览全部课程</button>`}
          <button type="button" class="btn btn-primary" data-go="#/dojo/calc/payday">${icon("coins")} 算算我的工资与分账</button>
        </div>
        <div class="quote-card">
          <p>${esc(qt)}</p>
          <cite>—— ${esc(qa)}</cite>
        </div>
      </div>

      <div class="hero-side">
        <div class="glass today-ring">
          <span class="medallion-kicker">TODAY'S 15-MIN LOOP</span>
          ${ring(loopPct, 138, "今日微闭环", `${loopDone} / ${tasks.length} 步已完成`, 6, true)}
          <div class="med-stats">
            <div class="ms-col"><b class="num">${S.streak.n} <small>天</small></b><span>连续学习</span></div>
            <div class="ms-col"><b class="num">${S.xpToday}<small>/25</small></b><span>今日经验</span></div>
          </div>
        </div>
      </div>
    </div>

    <!-- 2. 新手零迷茫：你现在最想解决哪件事？ -->
    <section class="home-sec">
      <div class="sec-bar">
        <div>
          <span class="sec-eyebrow">QUICK START · 零门槛直达</span>
          <h2>不用到处找，按你眼下的需求直接点</h2>
        </div>
        <span class="tiny">没有晦涩黑话 · 点进去就能看懂能用</span>
      </div>
      <div class="starter-grid">
        ${starterScenes.map(sc => `
        <button type="button" class="starter-card glass" data-go="${sc.go}">
          <div class="sc-top">
            <span class="sc-ic">${icon(sc.ic)}</span>
            <span class="tag gold-foil">${sc.tag}</span>
          </div>
          <b>${sc.title}</b>
          <p>${sc.desc}</p>
          <span class="sc-cta">${sc.btn} ${icon("chevR")}</span>
        </button>`).join("")}
      </div>
    </section>

    <!-- 3. 今日 15 分钟行动单 -->
    <section class="home-sec">
      <div class="glass loop-card">
        <div class="loop-head">
          <div class="card-title" style="margin:0">${icon("target")} 今日 15 分钟三步走</div>
          <span class="tiny">每天只做这 3 件小事，比周末突击啃书管用十倍</span>
        </div>
        ${tasks.map(tk=>`
        <div class="task-row ${tk.done?"done":""}" data-go="${tk.go}">
          <div class="task-ic">${icon(tk.done?"check":tk.ic)}</div>
          <div class="t">
            <div class="row" style="gap:8px"><span class="task-step num">${tk.no}</span><b>${esc(tk.t)}</b></div>
            <span>${esc(tk.s)}</span>
          </div>
          <span class="go">${tk.done?"已完成 ✓":`去完成 ${icon("chevR")}`}</span>
        </div>`).join("")}
      </div>
    </section>

    <!-- 4. 全院四大分区总览（与顶栏 1:1 对应） -->
    <section class="home-sec">
      <div class="sec-bar">
        <div>
          <span class="sec-eyebrow">FOUR MODULES · 全站四大清晰分区</span>
          <h2>整个学院只有这 4 块，分工一清二楚</h2>
        </div>
      </div>
      <div class="pillar-grid" aria-label="学院四大核心模块">
        ${pillars.map((p, idx) => `
        <button type="button" class="pillar-card ${p.accent?"accent":""}" data-go="${p.go}">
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
    </section>

    <!-- 5. 学习路线 & 个人进度 -->
    <section class="home-sec">
      <div class="glass glass-pad">
        <div class="between" style="flex-wrap:wrap;gap:8px">
          <div>
            <div class="card-title" style="margin:0">${icon("compass")} 选一条适合你时间的学习路线</div>
            <p class="tiny" style="margin-top:3px">嫌内容多太难？点选中间的<b>「14 天极速落地线」</b>，只学最救命实用的 14 节课！切换路线不会丢进度。</p>
          </div>
        </div>
        <div class="track-grid">${trackCards}</div>
      </div>

      <div class="home-grid" style="margin-top:18px">
        <div class="glass glass-pad">
          <div class="between" style="margin-bottom:10px">
            <div class="card-title" style="margin:0">${icon("map")} 当前路线阶段进度</div>
            <a href="#/map" class="tiny" style="color:var(--gold-deep);font-weight:600">查看全部 ${CURRICULUM.length} 阶段 →</a>
          </div>
          <div class="mini-stages">${trackStages().map(stageBadge).join("")}</div>
        </div>

        <div class="glass glass-pad stack">
          <div class="between">
            <div class="card-title" style="margin:0">${icon("chart")} 我的成长档案</div>
            <a href="#/stats" class="tiny" style="color:var(--gold-deep);font-weight:600">备份与同步 →</a>
          </div>
          <div class="stat-grid" style="grid-template-columns:1fr 1fr;gap:10px;margin-bottom:0">
            <div class="calc-kpi gold"><b>${S.xp}</b><span>累计经验 XP</span></div>
            <div class="calc-kpi"><b>${doneAll}<small style="font-size:13px;color:var(--ink3)">/${ORDER.length}</small></b><span>已读懂课程</span></div>
            <div class="calc-kpi gold"><b>${Object.keys(S.actions||{}).length}</b><span>已落地微行动</span></div>
            <div class="calc-kpi"><b>${SRS.health()}<small style="font-size:13px;color:var(--ink3)">/100</small></b><span>记忆稳固度</span></div>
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
    </section>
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
