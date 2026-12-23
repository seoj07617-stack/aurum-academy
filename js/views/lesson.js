/* ============================================================
   views/lesson.js — 「先说人话 · 再看案例 · 专业深读按需展开」零门槛阅读页
   三档无刷阅读模式：
     1. 通俗白话（默认推荐）：30秒人话总纲 + 每节白话大白话置顶 + 故事案例 + 图解，专业教材原理解释折叠不吓人
     2. 完整专业：白话 + 教材严谨定义 + 公式符号 + 对比表全部展开
     3. 3分钟速览：只看人话总纲 + 核心结论骨架，3分钟快速过课
   ============================================================ */
"use strict";
VIEWS.lesson = function(lid){
  if(!lid || !LESSON[lid]){ go("#/map"); return document.createElement("div"); }
  const l = LESSON[lid], st = STAGE[l.stage];
  const ls = LState(lid);
  const meta = (window.LESSON_META && LESSON_META[lid]) || null;
  const pm = (window.PLAIN_LESSONS && PLAIN_LESSONS[lid]) || null;
  const fPlain = (window.FORMULA_PLAIN && FORMULA_PLAIN[lid]) || "";
  const order = trackLessonOrder();
  const pos = order.indexOf(lid);
  const prev = pos > 0 ? order[pos - 1] : null;
  const next = (pos >= 0 && pos < order.length - 1) ? order[pos + 1] : null;
  const actDone = !!(S.actions && S.actions[lid]);
  const mode = ["plain","full","clean"].includes(S.readMode) ? S.readMode : "plain";
  const formula = (window.FORMULA_CARDS && FORMULA_CARDS[lid]) || null;
  const relCases = (window.CASEBOOK_DATA || []).filter(c => c.lessons && c.lessons.includes(lid));

  /* 课前直觉热身题（稳定打乱选项） */
  const pretest = meta && meta.pretest
    ? shuffleQuizOpts(meta.pretest, lid.split("").reduce((a,c)=>a*31+c.charCodeAt(0), 7))
    : null;
  const savedPre = S.pretests && S.pretests[lid];

  const el = document.createElement("div");
  el.innerHTML = `
  <div class="wrap">
    <div class="lesson-layout">
      <article class="glass lesson-main mode-${mode}" id="lessonMain">
        <div class="lesson-topbar">
          <div class="crumb"><a href="#/map">课程体系</a>${icon("chevR")}<a href="#/stage/${l.stage}">${esc(st.title)}</a>${icon("chevR")}<span>第 ${l.order+1} 课</span></div>
          <div class="seg" id="readModeSeg" aria-label="阅读难度切换">
            <button type="button" data-m="plain" class="${mode==="plain"?"on":""}">通俗白话</button>
            <button type="button" data-m="full" class="${mode==="full"?"on":""}">完整专业</button>
            <button type="button" data-m="clean" class="${mode==="clean"?"on":""}">3分钟速览</button>
          </div>
        </div>

        <header class="lesson-hero-head">
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
            <span class="tag gold-foil">${esc(st.title)} · ${l.mins} 分钟</span>
            ${ls.done ? `<span class="tag done">${icon("check")} 已过关 ${ls.best}%</span>` : `<span class="tag gray">零基础友好</span>`}
            ${actDone ? `<span class="tag done">${icon("check")} 微行动已打卡</span>` : ""}
          </div>
          <h1>${esc(l.title)}</h1>
          <p class="hook">${esc(l.hook)}</p>
        </header>

        ${pm ? `
        <section class="plain-hero" aria-label="30秒人话总纲">
          <div class="ph-badge"><span>30 秒听懂本课 · 人话总纲</span><em>不懂金融术语也能一秒看明白</em></div>
          <p class="ph-gist">${esc(pm.gist)}</p>
          <div class="ph-grid">
            <div class="ph-cell">
              <i>生活打比方</i>
              <p>${esc(pm.life)}</p>
            </div>
            <div class="ph-cell gold">
              <i>学完怎么用</i>
              <p>${esc(pm.use)}</p>
            </div>
          </div>
        </section>` : (meta ? `
        <div class="goal-banner">
          <span class="gb-k">本课目标</span>
          <p>${esc(meta.goal)}</p>
        </div>` : "")}

        ${pretest ? `
        <div class="pretest-card" id="pretestCard">
          <div class="pretest-head">
            <span class="kicker" style="margin:0">10 秒直觉小测试 · 先猜一下答案</span>
            <span class="tiny">不用怕猜错，带着好奇往下看记得最牢</span>
          </div>
          <div class="pretest-q">${esc(pretest.q)}</div>
          <div class="pretest-opts">
            ${pretest.opts.map((o, i) => `<button type="button" class="pt-opt" data-pi="${i}"><span class="num" style="color:var(--gold-deep);font-weight:600">${"ABC"[i]}</span><span>${esc(o)}</span></button>`).join("")}
          </div>
          <div id="pretestWhy"></div>
        </div>` : ""}

        <nav class="toc-bar" aria-label="本课目录">
          <span class="toc-lbl">本课小节</span>
          <div class="toc-pills">
            ${l.sections.map((s,i) => `<button type="button" class="toc-pill" data-sec="sec-${i}"><b>${String(i+1).padStart(2,"0")}</b> ${esc(s.h)}</button>`).join("")}
          </div>
        </nav>

        <div class="sec-stream">
        ${l.sections.map((s,i)=>{
          const ex = (window.ENRICH && ENRICH[lid] ? ENRICH[lid][s.h] : null) || {};
          const fig = s.fig || ex.fig, steps = s.steps || ex.steps, kase = s.case || ex.case;
          const hasPro = !!(s.p || (s.list && s.list.length));
          return `
          <section class="sec-card" id="sec-${i}">
            <div class="sec-head">
              <span class="no">${String(i+1).padStart(2,"0")}</span>
              <h3>${esc(s.h)}</h3>
            </div>

            ${s.plain ? `
            <div class="plain-lead">
              <span class="pl-kicker">人话大白话</span>
              <p>${s.plain}</p>
            </div>` : ""}

            ${kase ? `
            <div class="case-box">
              <span class="ctag">身边真实算账 / 案例</span>
              <p>${kase}</p>
            </div>` : ""}

            ${fig && window.FIGS && FIGS[fig] ? `
            <div class="fig-block">
              <div class="fig-wrap">${FIGS[fig]}</div>
              ${window.FIGHOW && FIGHOW[fig] ? `<div class="fig-how">${icon("compass")} <b>一张图看懂：</b>${FIGHOW[fig]}</div>` : ""}
            </div>` : ""}

            ${steps ? `
            <div class="steps-box">
              <span class="stag">照着做 · 实操三步走</span>
              <ol>${steps.map(x=>`<li><b>${esc(x[0])}</b>${esc(x.slice(1))}</li>`).join("")}</ol>
            </div>` : ""}

            ${hasPro ? `
            <div class="pro-wrap">
              <div class="pro-label">专业原理解析 <small>（带下划线术语点一下即出大白话解释）</small></div>
              ${s.p ? `<p class="pro-p">${s.p}</p>` : ""}
              ${s.list ? `<ul class="pro-list">${s.list.map(x=>`<li>${x}</li>`).join("")}</ul>` : ""}
            </div>` : ""}

            ${(window.MIX && MIX[lid+"|"+s.h]) ? (() => { const mx = MIX[lid+"|"+s.h]; return `
            <div class="mix-box"><span class="mtag">别搞混了 · 一张表分清</span>
              <table class="mix-table"><thead><tr>${mx.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
              <tbody>${mx.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
            </div>`; })() : ""}

            ${window.DEEP && DEEP[s.h] ? `
            <details class="deep-box">
              <summary><span class="dtag">进阶选读</span>想刨根问底？展开看机构级底层推演</summary>
              <div class="deep-body">${DEEP[s.h].split("\n").filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join("")}</div>
            </details>` : ""}
          </section>`;
        }).join("")}
        </div>

        ${formula ? `
        <div class="formula-card">
          <div class="fc-head">
            <span class="tag gold-foil">${esc(formula.tag)} · 算账口诀</span>
            <span class="fc-title">${esc(formula.title)}</span>
          </div>
          ${fPlain ? `<p class="fc-plain">${esc(fPlain)}</p>` : ""}
          <div class="fc-expr">${esc(formula.expr)}</div>
          <p class="fc-ex">${esc(formula.example)}</p>
        </div>` : ""}

        <div class="trap-box">
          <div class="tb-head">${icon("shield")} <b>新手最容易踩的坑（千万避开）</b></div>
          <div class="tb-list">
            ${l.traps.map(t=>`
            <div class="tb-item">
              <div class="tb-wrong"><span>常见错觉</span><b>“${esc(t.w)}”</b></div>
              <div class="tb-right"><span>真相拆解</span><p>${esc(t.c)}</p></div>
            </div>`).join("")}
          </div>
        </div>

        ${meta && meta.action ? `
        <div class="action-box ${actDone?"done":""}" id="actionBox" role="button" tabindex="0">
          <div class="ab-row">
            <span class="ab-chk">${icon("check")}</span>
            <div style="flex:1">
              <div class="between" style="margin-bottom:4px;flex-wrap:wrap;gap:6px">
                <b style="font-size:14.5px;color:var(--obsidian)">今天就能做的 2 分钟小行动（点击整框打卡）</b>
                <span class="tag ${actDone?"gold-foil":""}" id="actionTag">${actDone?"已完成打卡 ✓":"+5 XP"}</span>
              </div>
              <p class="small" style="color:var(--body-ink);line-height:1.72">${esc(meta.action)}</p>
            </div>
          </div>
        </div>` : ""}

        ${relCases.length ? `
        <div class="rel-cases">
          <div class="rel-cases-head">
            <span class="kicker" style="margin:0">真实历史血泪教训 · 点击看复盘</span>
            <a href="#/cases" class="tiny" style="color:var(--gold-deep);font-weight:600">全部 12 场案例 →</a>
          </div>
          <div class="rel-case-list">
            ${relCases.map(c => `
            <a class="rel-case-item" href="#/cases/${esc(c.id)}">
              <span class="tiny" style="color:var(--gold-deep);font-weight:600">${esc(c.era)} · ${esc(c.cat)}</span>
              <b>${esc(c.title)}</b>
              <span>${esc((window.CASE_PLAIN && CASE_PLAIN[c.id]) || c.summary)}</span>
            </a>`).join("")}
          </div>
        </div>` : ""}

        <div class="lesson-cta">
          <button type="button" class="btn btn-gold" id="toQuiz">${icon("target")} 做 5 道题检验一下（答对 4 题即过关）</button>
          <button type="button" class="btn btn-ghost" data-go="#/stage/${l.stage}">返回本阶段目录</button>
        </div>

        <div class="pn-nav">
          <a href="#/lesson/${prev||lid}" style="${prev?"":"visibility:hidden"}">${icon("chevL")} 上一课${prev?`：${esc(LESSON[prev].title.split("：")[0])}`:""}</a>
          <a href="#/lesson/${next||lid}" style="${next?"":"visibility:hidden"}">${next?`下一课：${esc(LESSON[next].title.split("：")[0])} `:"下一课 "}${icon("chevR")}</a>
        </div>
      </article>

      <aside class="lesson-aside">
        <div class="glass glass-pad aside-card">
          <div class="card-title">${icon("star")} 本课 3 个核心词 <span class="tiny" style="margin-left:auto">过关自动加入复习</span></div>
          <p class="tiny" style="margin-bottom:8px;color:var(--ink2)">看不懂正文里的金色虚线词？直接点它就会弹出人话解释。</p>
          <div class="pt-list">${l.points.map(p=>{
            const g = (window.GUIDE && GUIDE[p.t]) || null;
            return `<div class="pt"><b>${esc(p.t)}</b><span>${esc(p.d)}</span>
            ${g?`<div class="pt-guide">
              <div><i>在哪看</i>${esc(g.where)}</div>
              <div><i>怎么看</i>${esc(g.how)}</div>
              <div><i>怎么用</i>${esc(g.use)}</div>
            </div>`:""}</div>`;
          }).join("")}</div>
        </div>

        ${window.LOGIC && LOGIC[lid] ? `
        <div class="glass glass-pad aside-card">
          <div class="card-title">${icon("compass")} 为什么现在学这课？</div>
          <p class="small muted" style="line-height:1.76">${esc(LOGIC[lid])}</p>
        </div>` : ""}
      </aside>
    </div>
  </div>`;

  /* 阅读模式无刷切换（通俗白话 / 完整专业 / 3分钟速览） */
  $$("#readModeSeg button", el).forEach(b => b.addEventListener("click", () => {
    const m = b.dataset.m;
    S.readMode = m; save();
    $$("#readModeSeg button", el).forEach(x => x.classList.toggle("on", x === b));
    const art = $("#lessonMain", el);
    art.classList.remove("mode-plain","mode-full","mode-clean");
    art.classList.add("mode-" + m);
    const tips = {
      plain: "已切至「通俗白话」：先看人话大白话与生活案例",
      full:  "已切至「完整专业」：同时展示人话直译、严谨定义与公式",
      clean: "已切至「3分钟速览」：只保留人话总纲与核心结论"
    };
    toast(tips[m] || "已切换阅读模式", "gold");
  }));

  /* 目录平滑跳转 */
  $$(".toc-pill", el).forEach(b => b.addEventListener("click", () => {
    const t = $("#" + b.dataset.sec, el);
    if(t) t.scrollIntoView({ behavior:"smooth", block:"start" });
  }));

  /* 课前热身交互 */
  if(pretest){
    let preAnswered = false;
    const applyPre = (pickIdx, silent) => {
      if(preAnswered) return;
      preAnswered = true;
      const ok = pickIdx === pretest.a;
      $$(".pt-opt", el).forEach(btn => {
        const i = +btn.dataset.pi;
        if(i === pretest.a) btn.classList.add("right");
        else if(i === pickIdx) btn.classList.add("wrong");
        else btn.classList.add("dim");
      });
      $("#pretestWhy", el).innerHTML = `<div class="pretest-why"><b>${ok?"直觉很准 ✓":"猜错完全正常 · 看完下面人话拆解就通了"}</b><br>${esc(pretest.why)}</div>`;
      if(!silent){
        S.pretests = S.pretests || {};
        S.pretests[lid] = { pick: pickIdx, ok };
        save();
      }
    };
    $$(".pt-opt", el).forEach(btn => btn.addEventListener("click", () => applyPre(+btn.dataset.pi, false)));
    if(savedPre && typeof savedPre.pick === "number") applyPre(savedPre.pick, true);
  }

  /* 课后微行动打卡 */
  const actBox = $("#actionBox", el);
  if(actBox){
    const toggleAct = () => {
      S.actions = S.actions || {};
      const already = !!S.actions[lid];
      if(!already){
        S.actions[lid] = dayKey();
        markActionDone();
        actBox.classList.add("done");
        const tag = $("#actionTag", el); if(tag){ tag.textContent = "已完成打卡 ✓"; tag.classList.add("gold-foil"); }
        award(5, "完成本课现实微行动");
      } else {
        delete S.actions[lid];
        save();
        actBox.classList.remove("done");
        const tag = $("#actionTag", el); if(tag){ tag.textContent = "+5 XP"; tag.classList.remove("gold-foil"); }
      }
    };
    actBox.addEventListener("click", toggleAct);
  }

  $("#toQuiz", el).addEventListener("click", () => go(`#/quiz/${lid}`));
  $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));

  /* 专业术语自动标注（点一下立刻出人话卡片） */
  try{
    if(window.annotateTerms){
      annotateTerms(el);
      bindTermEvents(el);
    }
  }catch(e){}

  /* 顶部阅读进度条 + 当前小节浮标 */
  try{
    const bar = document.createElement("div"); bar.id = "readProg"; document.body.appendChild(bar);
    const bub = document.createElement("button"); bub.id = "secBubble"; bub.type = "button";
    bub.title = "点击回到本课目录";
    bub.addEventListener("click", () => {
      const toc = $(".toc-bar", el);
      if(toc) toc.scrollIntoView({ behavior:"smooth", block:"center" });
      else window.scrollTo({ top:0, behavior:"smooth" });
    });
    document.body.appendChild(bub);

    const onScroll = () => {
      if(!document.body.contains(bar)){ window.removeEventListener("scroll", onScroll); return; }
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, window.scrollY / total * 100)) : 0;
      bar.style.width = pct.toFixed(1) + "%";
      if(window.scrollY < 260 || !bub.textContent.trim()) bub.classList.remove("show");
    };
    window.addEventListener("scroll", onScroll, { passive:true });
    onScroll();

    if("IntersectionObserver" in window){
      const secs = $$(".sec-card", el);
      const io = new IntersectionObserver(entries => {
        if(!document.body.contains(bub)){ io.disconnect(); return; }
        entries.forEach(en => {
          if(en.isIntersecting && window.scrollY >= 260){
            const no = $(".no", en.target), h = $("h3", en.target);
            const txt = (no && h) ? `${no.textContent} · ${h.textContent.slice(0, 18)}` : "";
            if(txt){
              bub.textContent = txt;
              bub.classList.add("show");
            }
          }
        });
      }, { rootMargin:"-20% 0px -65% 0px", threshold:0.01 });
      secs.forEach(s => io.observe(s));
    }
  }catch(e){}
  return el;
};
