/* ============================================================
   views/lesson.js — 科学分层阅读页
   四步微闭环：本课目标 → 学前直觉热身 → 分层清爽精读 → 现实微行动 → 5 题核心检验
   ============================================================ */
"use strict";
VIEWS.lesson = function(lid){
  if(!lid || !LESSON[lid]){ go("#/map"); return document.createElement("div"); }
  const l = LESSON[lid], st = STAGE[l.stage];
  const ls = LState(lid);
  const meta = (window.LESSON_META && LESSON_META[lid]) || null;
  const order = trackLessonOrder();
  const pos = order.indexOf(lid);
  const prev = pos > 0 ? order[pos - 1] : null;
  const next = (pos >= 0 && pos < order.length - 1) ? order[pos + 1] : null;
  const actDone = !!(S.actions && S.actions[lid]);
  const readClean = S.readMode === "clean";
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
      <article class="glass lesson-main ${readClean?"mode-clean":""}" id="lessonMain">
        <div class="between" style="flex-wrap:wrap;gap:8px">
          <div class="crumb"><a href="#/map">课程体系</a>${icon("chevR")}<a href="#/stage/${l.stage}">${esc(st.title)}</a>${icon("chevR")}第 ${l.order+1} 课</div>
          <div class="seg" id="readModeSeg">
            <button data-m="full" class="${!readClean?"on":""}">深度精读</button>
            <button data-m="clean" class="${readClean?"on":""}">速览框架</button>
          </div>
        </div>

        <h1>${esc(l.title)}</h1>
        <p class="hook">${esc(l.hook)}</p>

        <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0 12px">
          <span class="tag gold-foil">${l.mins} 分钟</span>
          ${ls.done ? `<span class="tag done">${icon("check")} 已过关 ${ls.best}%</span>` : `<span class="tag gray">待过关</span>`}
          <span class="tag gray">掌握度 ${Math.round(ls.mastery)}%</span>
          ${actDone ? `<span class="tag done">${icon("check")} 微行动已打卡</span>` : ""}
        </div>

        ${meta ? `
        <div class="goal-banner">
          <span class="gb-k">本课目标</span>
          <p>${esc(meta.goal)}</p>
        </div>` : ""}

        ${window.LOGIC && LOGIC[lid] ? `
        <div class="logic-box">
          <span class="ltag">逻辑主线</span>
          <p>${esc(LOGIC[lid])}</p>
        </div>` : ""}

        ${formula ? `
        <div class="formula-card">
          <div class="fc-head">
            <span class="tag gold-foil">${esc(formula.tag)}</span>
            <span class="fc-title">${esc(formula.title)}</span>
          </div>
          <div class="fc-expr">${esc(formula.expr)}</div>
          <p class="fc-ex">${esc(formula.example)}</p>
        </div>` : ""}

        ${pretest ? `
        <div class="pretest-card" id="pretestCard">
          <div class="pretest-head">
            <span class="kicker" style="margin:0">PRE-TEST · 学前 10 秒直觉热身</span>
            <span class="tiny">先猜再读，记忆留存提升 40%</span>
          </div>
          <div class="pretest-q">${esc(pretest.q)}</div>
          <div class="pretest-opts">
            ${pretest.opts.map((o, i) => `<button class="pt-opt" data-pi="${i}"><span class="num" style="color:var(--purple);font-weight:600">${"ABC"[i]}</span><span>${esc(o)}</span></button>`).join("")}
          </div>
          <div id="pretestWhy"></div>
        </div>` : ""}

        <div class="toc-pills" aria-label="本课目录">
          ${l.sections.map((s,i) => `<button class="toc-pill" data-sec="sec-${i}">${String(i+1).padStart(2,"0")} · ${esc(s.h)}</button>`).join("")}
        </div>

        <hr class="divider">

        ${l.sections.map((s,i)=>{
          const ex = (window.ENRICH && ENRICH[lid] ? ENRICH[lid][s.h] : null) || {};
          const fig = s.fig || ex.fig, steps = s.steps || ex.steps, kase = s.case || ex.case;
          return `
        <section class="sec" id="sec-${i}">
          <div class="sec-head"><span class="no">${String(i+1).padStart(2,"0")}</span><h3>${esc(s.h)}</h3></div>
          ${s.p?`<p>${s.p}</p>`:""}
          ${fig&&window.FIGS&&FIGS[fig]?`<div class="fig-wrap">${FIGS[fig]}</div>${window.FIGHOW&&FIGHOW[fig]?`<div class="fig-how">${icon("map")} 怎么看这张图：${FIGHOW[fig]}</div>`:""}`:""}
          ${steps?`<div class="steps-box"><span class="stag">操作分步</span><ol>${steps.map(x=>`<li><b>${esc(x[0])}</b>${esc(x.slice(1))}</li>`).join("")}</ol></div>`:""}
          ${s.list?`<ul>${s.list.map(x=>`<li>${x}</li>`).join("")}</ul>`:""}
          ${kase?`<div class="case-box"><span class="ctag">实战案例</span><p>${kase}</p></div>`:""}
          ${s.plain?`<div class="plain-box"><span class="ptag">白话直译</span><p>${s.plain}</p></div>`:""}
          ${(window.MIX && MIX[lid+"|"+s.h]) ? (() => { const mx = MIX[lid+"|"+s.h]; return `
          <div class="mix-box"><span class="mtag">易混辨析</span>
            <table class="mix-table"><thead><tr>${mx.head.map(h=>`<th>${esc(h)}</th>`).join("")}</tr></thead>
            <tbody>${mx.rows.map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>
          </div>`; })() : ""}
          ${window.DEEP&&DEEP[s.h]?`<details class="deep-box"><summary><span class="dtag">延伸深讲</span>展开看底层原理与进阶应用</summary><div class="deep-body">${DEEP[s.h].split("\n").filter(Boolean).map(x=>`<p>${esc(x)}</p>`).join("")}</div></details>`:""}
        </section>`;
        }).join("")}

        <div class="trap-box">
          <b>逆向避坑 · 常见误区</b>
          ${l.traps.map(t=>`<p><b>「${esc(t.w)}」</b><br>${esc(t.c)}</p>`).join("")}
        </div>

        ${meta && meta.action ? `
        <div class="action-box ${actDone?"done":""}" id="actionBox" role="button" tabindex="0">
          <div class="ab-row">
            <span class="ab-chk">${icon("check")}</span>
            <div style="flex:1">
              <div class="between" style="margin-bottom:3px">
                <b style="font-size:14px;color:var(--purple)">本课现实微行动（2 分钟落地）</b>
                <span class="tag ${actDone?"gold-foil":""}" id="actionTag">${actDone?"已打卡":"+5 XP"}</span>
              </div>
              <p class="small" style="color:var(--body-ink);line-height:1.7">${esc(meta.action)}</p>
            </div>
          </div>
        </div>` : ""}

        ${relCases.length ? `
        <div class="rel-cases">
          <div class="rel-cases-head">
            <span class="kicker" style="margin:0">CASEBOOK · 与本课直接相关的历史复盘</span>
            <a href="#/cases" class="tiny" style="color:var(--gold-deep);font-weight:600">全部案例 →</a>
          </div>
          <div class="rel-case-list">
            ${relCases.map(c => `
            <a class="rel-case-item" href="#/cases/${esc(c.id)}">
              <span class="tiny" style="color:var(--gold-deep);font-weight:600">${esc(c.era)} · ${esc(c.cat)}</span>
              <b>${esc(c.title)}</b>
              <span>${esc(c.summary)}</span>
            </a>`).join("")}
          </div>
        </div>` : ""}

        <div class="lesson-cta">
          <button class="btn btn-gold" id="toQuiz">${icon("target")} 开始 5 题核心检验（≥75% 通过）</button>
          <button class="btn btn-ghost" data-go="#/stage/${l.stage}">返回阶段</button>
        </div>

        <div class="pn-nav">
          <a href="#/lesson/${prev||lid}" style="${prev?"":"visibility:hidden"}">${icon("chevL")} 上一课</a>
          <a href="#/lesson/${next||lid}" style="${next?"":"visibility:hidden"}">下一课 ${icon("chevR")}</a>
        </div>
      </article>

      <aside class="lesson-aside">
        <div class="glass glass-pad">
          <div class="card-title">${icon("star")} 本课要点卡 <span class="tiny" style="margin-left:auto">自动进入复习</span></div>
          <div class="pt-list">${l.points.map(p=>{
            const g = (window.GUIDE && GUIDE[p.t]) || null;
            return `<div class="pt"><b>${esc(p.t)}</b><span>${esc(p.d)}</span>
            ${g?`<div class="pt-guide">
              <div><i>在哪看</i>${esc(g.where)}</div>
              <div><i>怎么看</i>${esc(g.how)}</div>
              <div><i>怎么用</i>${esc(g.use)}</div>
              ${window.GUIDE_RISK && GUIDE_RISK[p.t] ? `<div><i class="rk">时效</i>${esc(GUIDE_RISK[p.t])}</div>` : ""}
            </div>`:""}</div>`;
          }).join("")}</div>
        </div>
        <div class="glass glass-pad">
          <div class="card-title">${icon("brain")} 阅读小贴士</div>
          <p class="small muted" style="line-height:1.75">默认「深度精读」完整呈现公式推演、实战案例与白话直译；若只需 3 分钟快速过框架，可点击顶部切换「速览框架」。</p>
        </div>
      </aside>
    </div>
  </div>`;

  /* 阅读模式切换（局部无刷切换） */
  $$("#readModeSeg button", el).forEach(b => b.addEventListener("click", () => {
    S.readMode = b.dataset.m; save();
    $$("#readModeSeg button", el).forEach(x => x.classList.toggle("on", x === b));
    $("#lessonMain", el).classList.toggle("mode-clean", S.readMode === "clean");
  }));

  /* 目录平滑动跳转 */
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
      $("#pretestWhy", el).innerHTML = `<div class="pretest-why"><b>${ok?"直觉很准 ✓":"直觉掉坑了 · 带着疑问往下读"}</b><br>${esc(pretest.why)}</div>`;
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
        const tag = $("#actionTag", el); if(tag){ tag.textContent = "已打卡"; tag.classList.add("done"); }
        award(5, "完成本课现实微行动");
      } else {
        delete S.actions[lid];
        save();
        actBox.classList.remove("done");
        const tag = $("#actionTag", el); if(tag){ tag.textContent = "+5 XP"; tag.classList.remove("done"); }
      }
    };
    actBox.addEventListener("click", toggleAct);
  }

  $("#toQuiz", el).addEventListener("click", () => go(`#/quiz/${lid}`));
  $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));

  /* 专业术语自动标注 */
  try{
    if(window.annotateTerms){
      annotateTerms(el);
      bindTermEvents(el);
    }
  }catch(e){}

  /* 顶部极细阅读进度条 + 实时章节浮标（路由离开时由 App.cleanupOverlays 自动销毁） */
  try{
    const bar = document.createElement("div"); bar.id = "readProg"; document.body.appendChild(bar);
    const bub = document.createElement("button"); bub.id = "secBubble"; bub.type = "button";
    bub.title = "点击返回本课目录";
    bub.addEventListener("click", () => {
      const toc = $(".toc-pills", el);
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
      const secs = $$(".sec", el);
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
