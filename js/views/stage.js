/* ============================================================
   views/stage.js — 阶段详情：课程列表 / 微行动状态 / 阶段测验 / 实战大作业
   ============================================================ */
"use strict";
VIEWS.stage = function(sid){
  if(!sid || !STAGE[sid]){ go("#/map"); return document.createElement("div"); }
  const st = STAGE[sid];
  const info = stageInfo(sid);
  const ex = S.exams[sid];
  const allDone = info.done === info.total;
  const isLast = st.id === "s9";
  const otherStages = CURRICULUM.filter(s => s.id !== "s9");
  const gradReady = otherStages.every(s => S.exams[s.id] && S.exams[s.id].pass)
                    && STAGE.s9.lessons.every(l => LState(l.id).done);
  const hasMission = !!(window.STAGE_MISSIONS && STAGE_MISSIONS[sid]);

  const el = document.createElement("div");
  el.innerHTML = `
  <div class="wrap st">
    <div class="glass stage-hero">
      <div class="between" style="align-items:flex-start;flex-wrap:wrap">
        <div style="flex:1;min-width:240px">
          <div class="crumb"><a href="#/map">课程体系</a> ${icon("chevR")} ${esc(st.num)}</div>
          <h1 style="font-size:25px;margin-top:8px">${esc(st.title)}</h1>
          <p class="muted small" style="max-width:64ch;margin-top:6px;line-height:1.75">${esc(st.intro)}</p>
          ${window.STAGE_BRIDGE && STAGE_BRIDGE[sid] ? `
          <div class="bridge-box">
            <span class="btag">为什么学这一阶</span>
            <p>${esc(STAGE_BRIDGE[sid])}</p>
          </div>` : ""}
        </div>
        <div style="text-align:center;flex:none;margin:0 auto">
          ${ring(info.pct, 96, "本阶进度", info.mastery>0?`掌握 ${info.mastery}%`:"")}
        </div>
      </div>
    </div>

    <div style="margin:6px 0 18px">
      ${st.lessons.map((l,i)=>{
        const ls = LState(l.id);
        const actDone = !!(S.actions && S.actions[l.id]);
        const pm = window.PLAIN_LESSONS && PLAIN_LESSONS[l.id];
        const meta = window.LESSON_META && LESSON_META[l.id];
        return `
        <div class="lesson-row ${ls.done?"done":""}" data-lesson="${l.id}">
          <div class="idx">${String(i+1).padStart(2,"0")}</div>
          <div class="inf">
            <b>${esc(l.title)}</b>
            <span>${esc(pm ? "人话总结：" + pm.gist : (meta ? meta.goal : l.hook))}</span>
          </div>
          <div class="row" style="gap:6px;flex:none">
            ${actDone ? `<span class="tag">已行动</span>` : ""}
            ${ls.done
              ? `<span class="tag done">${icon("check")} ${ls.best}%</span>`
              : `<span class="tag gray">${l.mins} 分钟</span>`}
          </div>
        </div>`;
      }).join("")}
    </div>

    ${isLast ? `
      <div class="glass glass-pad" style="border-color:var(--gbrd2)">
        <div class="between" style="flex-wrap:wrap">
          <div class="card-title" style="margin:0">${icon("award")} 综合毕业考 · 知行合一</div>
          ${S.grad ? `<span class="tag done">${icon("star")} 已毕业</span>` : `<span class="tag">${gradReady?"可以应考":"未达成条件"}</span>`}
        </div>
        <p class="muted small" style="margin:8px 0 14px">${esc(st.gradIntro||"")}</p>
        <div class="row" style="flex-wrap:wrap;gap:10px">
          <button class="btn btn-primary" id="gradBtn" ${gradReady&&!S.grad?"":"disabled"}>进入综合毕业考</button>
          <button class="btn btn-ghost" data-go="#/dojo/constitution">${icon("edit")} 编写个人投资宪法</button>
        </div>
        ${!gradReady?`<p class="tiny" style="margin-top:10px">条件：前面 ${otherStages.length} 个阶段测验全部通过，且本阶段两课完成。</p>`:""}
      </div>` : `
      <div class="glass glass-pad">
        <div class="between" style="flex-wrap:wrap">
          <div class="card-title" style="margin:0">${icon("target")} 阶段认证测验</div>
          ${ex&&ex.pass?`<span class="tag done">${icon("check")} 已认证 ${ex.best}%</span>`
            :`<span class="tag ${allDone?"":"gray"}">${allDone?"已就绪":"需先完成本阶全部课程"}</span>`}
        </div>
        <p class="muted small" style="margin:8px 0 14px">从本阶段抽取 8 道综合题（选项随机），答对 75% 以上（≥6 题）即获得认证并解锁下一阶段。</p>
        <button class="btn ${ex&&ex.pass?"btn-ghost":"btn-primary"}" id="examBtn" ${allDone?"":"disabled"}>
          ${ex&&ex.pass?"再测一次":"开始阶段测验"}</button>
      </div>`}

    ${hasMission && (ex && ex.pass || S.free) ? `
      <div class="glass glass-pad" style="margin-top:14px">
        <div class="between" style="flex-wrap:wrap">
          <div class="card-title" style="margin:0">${icon("award")} 阶段实战大作业 · 综合推演</div>
          ${S.missions&&S.missions[sid]&&S.missions[sid].done
            ?`<span class="tag done">${icon("check")} 最佳 ${S.missions[sid].best}/${S.missions[sid].total}</span>`
            :`<span class="tag">综合应用</span>`}
        </div>
        <p class="muted small" style="margin:8px 0 14px">把本阶段学到的知识放进真实案例里演练一遍——检验「会不会用」，而不只是「背没背过」。首次通过 +40 XP。</p>
        <button class="btn btn-primary" id="missionBtn">进入实战大作业</button>
      </div>` : ""}
  </div>`;

  $$(".lesson-row", el).forEach(n => n.addEventListener("click", () => go(`#/lesson/${n.dataset.lesson}`)));
  $$("[data-go]", el).forEach(n => n.addEventListener("click", () => go(n.dataset.go)));
  const examBtn = $("#examBtn", el);
  if(examBtn) examBtn.addEventListener("click", () => go(`#/quiz/exam-${sid}`));
  const missionBtn = $("#missionBtn", el);
  if(missionBtn) missionBtn.addEventListener("click", () => go(`#/mission/${sid}`));
  const gradBtn = $("#gradBtn", el);
  if(gradBtn) gradBtn.addEventListener("click", () => go("#/quiz/grad"));
  mountAnimations(el);
  return el;
};
