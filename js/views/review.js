/* ============================================================
   views/review.js — 主动回忆记忆复习（3D 翻卡 + SM-2 调度）
   ============================================================ */
"use strict";
VIEWS.review = function(){
  const el = document.createElement("div");
  let queue = SRS.dueList();
  let mode = queue.length ? "due" : "none";
  if(!queue.length){
    const all = Object.keys(S.srs).filter(id=>SRS.CARDS[id]);
    if(all.length){ queue = sampleItems(all, Math.min(10, all.length), Date.now()%100000); mode = "free"; }
  }
  let idx = 0, graded = {0:0,3:0,5:0};

  function renderEmpty(){
    el.innerHTML = `
    <div class="wrap st">${hubTabs("train", "review")}</div>
    <div class="wrap rev-wrap">
      <div class="glass glass-pad" style="padding:44px 28px">
        ${icon("brain","empty")}
        <h2 style="margin:6px 0">记忆队列已清空</h2>
        <p class="muted small" style="max-width:46ch;margin:0 auto">完成任意课程核心检验后，该课要点卡与逆向误区卡会自动进入遗忘曲线调度；系统会在你即将遗忘前提醒你回想。</p>
        <div class="row" style="justify-content:center;margin-top:20px;flex-wrap:wrap">
          <button class="btn btn-primary" data-go="#/map">${icon("map")} 去学一节新课</button>
          <button class="btn btn-ghost" data-go="#/practice/pattern">${icon("trend")} 做实操训练</button>
        </div>
      </div>
    </div>`;
    $$("[data-go]",el).forEach(n=>n.addEventListener("click",()=>go(n.dataset.go)));
    App.navChips();
  }

  function renderCard(){
    if(idx >= queue.length){ return renderSummary(); }
    const id = queue[idx];
    const c = SRS.CARDS[id];
    const st = S.srs[id];
    const kindTag = c.kind==="point"?"要点主动回忆":c.kind==="trap"?"逆向辨析":"错题回溯";
    el.innerHTML = `
    <div class="wrap">${hubTabs("train", "review")}</div>
    <div class="wrap rev-wrap">
      <div class="rev-meta">
        <span class="tag done">${icon("zap")} ${mode==="due"?"到期复习":"自主巩固"}</span>
        <span class="tag">${kindTag}</span>
        <span class="tag gray num">${idx+1}/${queue.length}</span>
        ${st&&st.ivl?`<span class="tag gray num">当前间隔 ${st.ivl} 天</span>`:""}
      </div>
      <div class="flip-scene">
        <div class="flip-card" id="fc">
          <div class="face front">
            <span class="fk">主动回想 · 点击翻面核对</span>
            <div class="fq">${esc(c.front)}</div>
            <span class="tiny">${c.lessonTitle ? `出处：《${esc(c.lessonTitle)}》` : "先在脑中组织一遍答案，再翻面"}</span>
          </div>
          <div class="face back">
            <span class="fk" style="color:var(--purple)">标准核心答案</span>
            <div class="fa">${esc(c.back)}</div>
            ${c.lesson ? `<a href="#/lesson/${c.lesson}" class="pb-go" style="margin-top:6px" onclick="event.stopPropagation()">${icon("book")} 回到原课深化理解</a>` : ""}
          </div>
        </div>
      </div>
      <div class="grade-row" id="grades">
        <button class="gbtn g-forgot" data-g="0">忘了（明天见）</button>
        <button class="gbtn g-fuzzy" data-g="3">模糊</button>
        <button class="gbtn g-know" data-g="5">清晰记得</button>
      </div>
      <p class="tiny" style="margin-top:14px">快捷键：空格翻面 · 1 忘了 / 2 模糊 / 3 清晰记得</p>
    </div>`;
    const fc = $("#fc", el);
    fc.addEventListener("click",()=>{
      fc.classList.toggle("flipped");
      $("#grades", el).classList.add("show");
    });
    $$(".gbtn", el).forEach(b=>b.addEventListener("click",()=>{
      const g = +b.dataset.g;
      SRS.grade(id, g); graded[g]++;
      idx++; renderCard(); App.navChips();
    }));
    if(window.__revKey) document.removeEventListener("keydown", window.__revKey);
    window.__revKey = e => {
      if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const card = document.getElementById("fc");
      if(!card) return;
      const grades = document.getElementById("grades");
      if(e.code === "Space" || e.key === "Enter"){
        e.preventDefault();
        if(!card.classList.contains("flipped")){ card.classList.add("flipped"); grades.classList.add("show"); }
      } else if(["1","2","3"].includes(e.key) && grades && grades.classList.contains("show")){
        grades.querySelectorAll(".gbtn")[["1","2","3"].indexOf(e.key)].click();
      }
    };
    document.addEventListener("keydown", window.__revKey);
  }

  function renderSummary(){
    const tot = graded[0]+graded[3]+graded[5];
    if(tot) award(10, "完成主动回忆复习");
    el.innerHTML = `
    <div class="wrap st">${hubTabs("train", "review")}</div>
    <div class="wrap rev-wrap">
      <div class="glass glass-pad" style="padding:38px 28px">
        <div class="kicker" style="justify-content:center">复习完成</div>
        <h2 style="margin:10px 0 16px">${tot} 张记忆卡已巩固</h2>
        <div class="row" style="justify-content:center;gap:10px;flex-wrap:wrap">
          <span class="tag done">${icon("check")} 清晰记得 ${graded[5]}</span>
          <span class="tag">${icon("clock")} 模糊 ${graded[3]}</span>
          <span class="tag rose">${icon("refresh")} 忘了 ${graded[0]}</span>
        </div>
        <p class="muted small" style="margin-top:14px">「忘了」的卡片明天会优先回到队首——在遗忘边缘拉回来，才是长期记忆生长的时刻。</p>
        <div class="row" style="justify-content:center;margin-top:18px;gap:10px;flex-wrap:wrap">
          <button class="btn btn-primary" data-go="#/home">返回首页</button>
          <button class="btn btn-ghost" data-go="#/stats">查看记忆曲线</button>
        </div>
      </div>
    </div>`;
    $$("[data-go]",el).forEach(n=>n.addEventListener("click",()=>go(n.dataset.go)));
    App.navChips();
  }

  if(!queue.length) renderEmpty(); else renderCard();
  return el;
};
