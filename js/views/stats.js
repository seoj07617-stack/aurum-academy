/* ============================================================
   views/stats.js — 学习数据、记忆曲线、热力图与云端同步（aurum-sync）
   ============================================================ */
"use strict";
VIEWS.stats = function(){
  const el = document.createElement("div");
  const doneLessons = ORDER.filter(id=>LState(id).done).length;
  const cardsTotal = Object.keys(S.srs).filter(id=>SRS.CARDS[id]).length;
  const actionsCnt = Object.keys(S.actions || {}).length;
  const fc = SRS.forecast();
  const maxF = Math.max(1, ...fc);

  const today = new Date();
  const startD = new Date(today.getTime() - 83*864e5);
  const weekOff = (startD.getDay() + 6) % 7;
  const cells = ['<i class="hblank"></i>'.repeat(weekOff)];
  for(let i=83;i>=0;i--){
    const d = new Date(today.getTime() - i*864e5);
    const k = dayKey(d);
    const xp = S.days[k]||0;
    const cls = xp===0?"":xp<15?"h1":xp<25?"h2":xp<60?"h3":"h4";
    cells.push(`<i class="${cls}" title="${k} · ${xp} XP"></i>`);
  }

  el.innerHTML = `
  <div class="wrap st">
    <div style="margin-bottom:20px">
      <div class="kicker">ANALYTICS · 学习数据</div>
      <h1 style="font-size:26px;margin-top:8px">进度、记忆曲线与云端备份</h1>
      <p class="muted small" style="margin-top:4px">掌握度会随时间自然衰减，主动回忆让它回升——保持节奏比单日爆肝更有效。</p>
    </div>

    <div class="stat-grid">
      <div class="glass stat-cell"><b>${S.xp}</b><span>累计经验 XP</span></div>
      <div class="glass stat-cell"><b>${doneLessons}<span style="font-size:15px;color:var(--ink3)">/${ORDER.length}</span></b><span>已完成课程</span></div>
      <div class="glass stat-cell"><b>${S.streak.n}<span style="font-size:14px;color:var(--ink3)"> · 最佳 ${S.streak.best}</span></b><span>连续打卡（天）</span></div>
      <div class="glass stat-cell"><b style="color:var(--gold)">${actionsCnt}</b><span>现实微行动</span></div>
      <div class="glass stat-cell"><b>${cardsTotal}<span style="font-size:14px;color:var(--ink3)"> · 到期 ${SRS.dueCount()}</span></b><span>记忆卡片</span></div>
      <div class="glass stat-cell"><b>${SRS.health()}</b><span>记忆健康度</span></div>
    </div>

    <div class="grid g2">
      <div class="glass glass-pad">
        <div class="card-title">${icon("trend")} 未来 7 天复习压力预报</div>
        <p class="tiny" style="margin-bottom:4px">点击柱体查看当日到期卡片。坚持复习，复习间隔会越拉越长。</p>
        <div class="forecast">
          ${fc.map((n,i)=>`<div class="fcol" data-day="${i}" title="点击查看当天到期卡片">
            <span class="fn">${n||""}</span>
            <div class="fbar" style="height:${Math.max(4, n/maxF*100)}%;animation-delay:${i*0.06}s"></div>
            <span class="fd">${i===0?"今天":addDays(dayKey(),i).slice(5)}</span>
          </div>`).join("")}
        </div>
      </div>

      <div class="glass glass-pad">
        <div class="card-title">${icon("flame")} 学习日历（近 12 周）</div>
        <p class="tiny" style="margin-bottom:4px">每日获得 25 XP 即点亮打卡。</p>
        <div class="heat">${cells.join("")}</div>
        <div class="row" style="gap:6px;margin-top:12px">
          <span class="tiny">少</span>
          <i style="width:11px;height:11px;border-radius:3.5px;background:rgba(76,29,149,.07);display:inline-block"></i>
          <i style="width:11px;height:11px;border-radius:3.5px;background:rgba(76,29,149,.22);display:inline-block"></i>
          <i style="width:11px;height:11px;border-radius:3.5px;background:rgba(76,29,149,.45);display:inline-block"></i>
          <i style="width:11px;height:11px;border-radius:3.5px;background:rgba(76,29,149,.72);display:inline-block"></i>
          <i style="width:11px;height:11px;border-radius:3.5px;background:#4C1D95;display:inline-block"></i>
          <span class="tiny">多</span>
        </div>
      </div>
    </div>

    <div class="glass glass-pad" style="margin-top:18px">
      <div class="card-title">${icon("layers")} 各阶段完成与记忆掌握度</div>
      <div class="stack" style="gap:12px;margin-top:8px">
        ${trackStages().map(st=>{ const info = stageInfo(st.id);
          return `<div>
            <div class="between" style="margin-bottom:5px">
              <span style="font-size:13.5px;font-weight:500">${esc(st.cn)} · ${esc(st.title)}
                ${stageUnlocked(st.id)?"":`<span class="tag gray" style="margin-left:6px">${icon("lock")}</span>`}</span>
              <span class="tiny num">课程 ${info.done}/${info.total} · 掌握 ${info.mastery}%</span>
            </div>
            <div class="bar thin"><i data-w="${info.pct}" style="opacity:.45"></i></div>
            <div class="bar thin gold" style="margin-top:3px;height:3px"><i data-w="${info.mastery}"></i></div>
          </div>`;
        }).join("")}
      </div>
      <p class="tiny" style="margin-top:10px">紫条 = 课程完成度，香槟金细条 = 记忆掌握度（随时间衰减、靠复习维持）。</p>
    </div>

    <div class="glass glass-pad" style="margin-top:18px">
      <div class="card-title">${icon("edit")} 本地数据管理</div>
      <div class="row" style="flex-wrap:wrap;gap:10px;margin-top:8px">
        <button class="btn btn-ghost btn-sm" id="exportBtn">导出 JSON 备份</button>
        <button class="btn btn-ghost btn-sm" id="importBtn">导入备份</button>
        <input type="file" id="importFile" accept=".json" style="display:none">
        <button class="btn btn-ghost btn-sm" id="freeBtn">${S.free?"✓ 自由浏览已开启（全部解锁）":"开启自由浏览（解锁全部阶段）"}</button>
        <button class="btn btn-ghost btn-sm" id="resetBtn" style="color:var(--warn)">重置全部数据</button>
      </div>
      <p class="tiny" style="margin-top:10px">所有进度、微行动与个人投资宪法保存在本机浏览器（<code>aurum_academy_v1</code>），换设备可导出导入或使用下方云端同步。</p>
    </div>

    <div class="glass glass-pad" style="margin-top:18px">
      <div class="card-title">${icon("coins")} 云端同步（GitHub 私有仓库 aurum-sync）</div>
      <p class="tiny" style="margin:4px 0 10px">进度加密写入你 GitHub 账号下的私有仓库 <b>aurum-sync</b>（仅自己可见）。令牌仅保存在本机浏览器，不上传备份文件。</p>
      <div class="row" style="flex-wrap:wrap;gap:10px">
        <input class="inp" id="syncToken" type="password" placeholder="${Sync.token() ? "令牌已配置（重新粘贴可替换）" : "粘贴 GitHub Token（需 repo 权限）"}" style="max-width:300px">
        <button class="btn btn-ghost btn-sm" id="syncSave">保存令牌</button>
        <button class="btn btn-ghost btn-sm" id="syncClear">清除</button>
      </div>
      <div class="row" style="flex-wrap:wrap;gap:10px;margin-top:10px">
        <button class="btn btn-primary btn-sm" id="syncPush">${icon("coins")} 备份到云端</button>
        <button class="btn btn-ghost btn-sm" id="syncPull">${icon("refresh")} 从云端恢复</button>
        <span class="tiny" id="syncInfo">${S.lastSync ? "最近备份：" + S.lastSync.d + " " + S.lastSync.at : (Sync.token() ? "令牌就绪" : "未设置令牌")}</span>
      </div>
    </div>
  </div>`;

  $$(".fcol", el).forEach(n=>n.addEventListener("click",()=>{
    const i = +n.dataset.day;
    const d = addDays(dayKey(), i);
    const ids = Object.keys(S.srs).filter(id => S.srs[id].due === d && SRS.CARDS[id]);
    modal(`<h3>${i===0?"今天":d} 到期 · ${ids.length} 张</h3>
      <div style="max-height:52vh;overflow:auto;margin-top:10px;display:flex;flex-direction:column;gap:8px">
      ${ids.length ? ids.map(id=>{
        const c = SRS.CARDS[id];
        const kind = c.kind==="point"?"要点":c.kind==="trap"?"辨析":"错题";
        return `<div class="jr-item"><div class="between"><b style="font-size:13.5px">${esc(c.front)}</b>
          <span class="tag gray">${kind}</span></div></div>`;
      }).join("") : `<p class="muted small" style="text-align:center;padding:18px 0">这一天没有到期的记忆卡片。</p>`}
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:14px">
        <button class="btn btn-primary btn-sm" id="mGo">去复习</button></div>`);
    const g = $("#mGo", document); if(g) g.addEventListener("click",()=>{ location.hash = "#/review"; });
  }));

  $("#exportBtn", el).addEventListener("click",()=>{
    const blob = new Blob([JSON.stringify(S,null,2)], {type:"application/json"});
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `aurum-backup-${dayKey()}.json`;
    a.click(); toast("已导出学习数据","gold");
  });
  $("#importBtn", el).addEventListener("click",()=>$("#importFile", el).click());
  $("#importFile", el).addEventListener("change",(e)=>{
    const f = e.target.files[0]; if(!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const data = JSON.parse(rd.result);
        if(!data || typeof data!=="object" || !("lessons" in data)) throw new Error("bad");
        localStorage.setItem(Store.KEY, JSON.stringify(data));
        toast("导入成功，即将刷新","gold");
        setTimeout(()=>location.reload(), 700);
      } catch(err){ toast("文件格式不正确，导入失败"); }
    };
    rd.readAsText(f);
  });
  $("#freeBtn", el).addEventListener("click",()=>{
    S.free = !S.free; save(); App.route(); toast(S.free?"已开启自由浏览":"已恢复循序闯关模式","");
  });
  $("#resetBtn", el).addEventListener("click",()=>{
    const m = modal(`<h3>重置全部数据？</h3><p>所有学习进度、记忆卡、错题、日志与个人投资宪法都将被清空且无法恢复。</p>
      <div class="row" style="justify-content:flex-end;margin-top:18px">
      <button class="btn btn-ghost btn-sm" id="mCancel">取消</button>
      <button class="btn btn-sm" id="mOk" style="background:var(--warn);color:#fff">确认重置</button></div>`);
    $("#mOk", m).addEventListener("click",()=>{ localStorage.removeItem(Store.KEY); location.reload(); });
  });

  $("#syncSave", el).addEventListener("click", async () => {
    const v = $("#syncToken", el).value.trim();
    if(!v){ toast("请先粘贴 Token"); return; }
    Sync.setToken(v);
    try { const login = await Sync.login();
      $("#syncInfo", el).textContent = "令牌有效 · " + login;
      toast("令牌已保存：" + login, "gold");
    } catch(err){ $("#syncInfo", el).textContent = "令牌校验失败"; toast("校验失败：" + err.message); }
  });
  $("#syncClear", el).addEventListener("click", () => {
    Sync.setToken(""); $("#syncInfo", el).textContent = "未设置令牌"; toast("令牌已清除");
  });
  $("#syncPush", el).addEventListener("click", async () => {
    if(!Sync.token()){ toast("请先保存令牌"); return; }
    $("#syncInfo", el).textContent = "备份中…";
    try { const login = await Sync.push();
      $("#syncInfo", el).textContent = "最近备份：" + (S.lastSync ? S.lastSync.d + " " + S.lastSync.at : dayKey());
      toast("已备份到云端（" + login + "/aurum-sync）", "gold");
    } catch(err){ $("#syncInfo", el).textContent = "备份失败"; toast("备份失败：" + err.message); }
  });
  $("#syncPull", el).addEventListener("click", async () => {
    if(!Sync.token()){ toast("请先保存令牌"); return; }
    const m = modal(`<h3>从云端恢复？</h3><p>将用云端备份<b>覆盖</b>本机当前进度，此操作不可撤销。</p>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
      <button class="btn btn-ghost btn-sm" id="spNo">取消</button>
      <button class="btn btn-primary btn-sm" id="spYes">确认恢复</button></div>`);
    $("#spNo", m).addEventListener("click", ()=>m.remove());
    $("#spYes", m).addEventListener("click", async () => {
      m.remove(); $("#syncInfo", el).textContent = "恢复中…";
      try { await Sync.pull(); toast("恢复成功，即将刷新", "gold");
        setTimeout(()=>location.reload(), 700);
      } catch(err){ $("#syncInfo", el).textContent = "恢复失败";
        toast(err.message.includes("NOT_FOUND") ? "云端暂无备份，请先在旧设备备份一次" : "恢复失败：" + err.message); }
    });
  });
  mountAnimations(el);
  return el;
};

function modal(html){
  const mask = document.createElement("div");
  mask.className = "modal-mask";
  mask.innerHTML = `<div class="modal">${html}</div>`;
  document.body.appendChild(mask);
  mask.addEventListener("click",e=>{ if(e.target===mask) mask.remove(); });
  const c = $("#mCancel", mask); if(c) c.addEventListener("click",()=>mask.remove());
  return mask;
}
