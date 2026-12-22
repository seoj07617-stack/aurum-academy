/* ============================================================
   views/dojo.js — 工具与纪律工坊
   五大模块：财务计算台 / 个人投资宪法 / 盘前清单 / 交易计划 / 交易日志
   全部采用局部无刷重绘，彻底解决旧版点击跳转回顶部的卡顿问题
   ============================================================ */
"use strict";
const CHECKLIST = [
  "今天有没有必须执行的书面交易计划？（没有计划 = 今天不交易）",
  "这笔操作的核心理由是什么？能否一句话写清？",
  "止损位设好了吗？这笔的最大亏损是否 ≤ 总资金 2%？",
  "盈亏比算过了吗？是否 ≥ 2:1？",
  "当前总仓位与单标的仓位是否超出纪律上限？",
  "我现在的情绪：愤怒 / 兴奋 / 报复心 / FOMO？（任一为是 → 暂停 24 小时）",
  "这是计划内的入场位，还是盘中的追涨冲动？",
  "最坏结果我能承受吗？会影响睡眠吗？",
  "标的是否在我的能力圈内？逻辑破坏的条件写下了吗？",
  "今天收盘后留出 10 分钟写交易日志了吗？"
];

const CONST_FIELDS = [
  { k:"goal", t:"01 · 目标与期限", p:"这笔长钱多久确定不用？合理年化目标与能睡得着的最大回撤是多少？", ph:"例：5 年以上闲钱；长期年化目标 7%~10%，可承受最大回撤 20%。" },
  { k:"alloc", t:"02 · 资产配置骨架", p:"我的「权益 / 固收债底 / 黄金或现金」基准比例是多少？何时再平衡？", ph:"例：60% 宽基权益 + 30% 纯债/固收 + 10% 黄金/货币；每年 1 月或偏离超 5% 再平衡。" },
  { k:"pool", t:"03 · 能力圈与「绝不碰」清单", p:"只投什么？坚决划出能力圈绝不碰什么？", ph:"例：只投低费率宽基 ETF、红利与纯债；绝不碰杠杆两融、期货期权、高息消费贷与朋友推荐题材股。" },
  { k:"buy", t:"04 · 买入与定投规则", p:"什么条件出现才买？定投频率与大额闲钱分批纪律是什么？", ph:"例：发薪日次日自动定投宽基；大额资金分 6 期入场，估值低于历史 40% 分位时适度加档。" },
  { k:"sell", t:"05 · 卖出、止损与止盈规则", p:"只允许在哪三种正当理由下卖出？单笔止损线与定投止盈线如何定？", ph:"例：仅因逻辑破坏 / 极端高估（PE>80%分位分批止盈）/ 再平衡卖出；个股/卫星仓跌破止损线无条件离场。" },
  { k:"pos", t:"06 · 仓位与风险上限", p:"单笔最大亏损上限、单只行业/个股上限是多少？", ph:"例：卫星仓单笔最大风险 ≤ 总资金 2%；单只行业 ETF 不超权益仓 20%；全程 0 杠杆。" },
  { k:"rev", t:"07 · 复盘节奏与修订设闸", p:"多久复盘一次？什么情况下才允许修改这份宪法？", ph:"例：每周六复盘记录，每季度核查一次偏离；绝不在市场暴跌暴涨当周临时改规则，每年 1 月统一修订。" }
];

VIEWS.dojo = function(tab){
  tab = ["calc","constitution","check","plan","journal"].includes(tab) ? tab : "calc";
  const el = document.createElement("div");

  el.innerHTML = `
  <div class="wrap st">
    <div class="between" style="margin-bottom:16px;flex-wrap:wrap;gap:12px">
      <div>
        <div class="kicker">WORKBENCH · 工具与纪律</div>
        <h1 style="font-size:26px;margin-top:8px">把认知落成工具与铁律</h1>
        <p class="muted small" style="margin-top:4px">用工具替代意志力：先算清四笔钱、复利与赔率，再用清单、计划与宪法锁住动作。</p>
      </div>
      <div class="seg" id="dojoTabs">
        <button data-t="calc" class="${tab==="calc"?"on":""}">财务计算台</button>
        <button data-t="constitution" class="${tab==="constitution"?"on":""}">投资宪法</button>
        <button data-t="check" class="${tab==="check"?"on":""}">盘前清单</button>
        <button data-t="plan" class="${tab==="plan"?"on":""}">交易计划</button>
        <button data-t="journal" class="${tab==="journal"?"on":""}">交易日志</button>
      </div>
    </div>
    <div id="dojoBody"></div>
  </div>`;
  const body = $("#dojoBody", el);
  $$("#dojoTabs button", el).forEach(b => b.addEventListener("click", () => go(`#/dojo/${b.dataset.t}`)));

  /* ================= 1. 财务计算台 ================= */
  if(tab === "calc"){
    body.innerHTML = `
    <div class="stack" style="gap:18px">
      <!-- A. 四笔钱分桶配置器 -->
      <div class="glass glass-pad">
        <div class="card-title">${icon("shield")} 四笔钱分桶配置器（先算清真正能进市场的长钱）</div>
        <p class="small muted" style="margin-bottom:14px">输入你的个人或家庭现金流，立即算出应急活钱、保障预算红线、刚需稳钱与真正可投长钱。</p>
        <div class="grid g2" style="gap:14px">
          <div><label class="fld">每月必要固定开支（元）</label><input class="inp num" id="bExp" type="number" value="6000" min="0" step="500"></div>
          <div><label class="fld">现有可支配金融存款（元）</label><input class="inp num" id="bCash" type="number" value="150000" min="0" step="5000"></div>
          <div><label class="fld">1~3 年内确定大额支出（元，如学费/首付/购车）</label><input class="inp num" id="bShort" type="number" value="30000" min="0" step="5000"></div>
          <div><label class="fld">家庭税后年收入（元，用于核算保费上限）</label><input class="inp num" id="bInc" type="number" value="180000" min="0" step="10000"></div>
        </div>
        <div id="bucketOut" style="margin-top:14px"></div>
      </div>

      <!-- B. 定投复利 & 费率损耗模拟器 -->
      <div class="glass glass-pad">
        <div class="card-title">${icon("trend")} 定投复利 & 费率损耗模拟器</div>
        <p class="small muted" style="margin-bottom:14px">拖动参数，亲眼看见「时间复利」和「1% 年费率」在长周期里的巨大差距。</p>
        <div class="grid g2" style="gap:14px">
          <div>
            <div class="between"><label class="fld" style="margin:0">初始本金</label><b class="num purple-text" id="vInit">2 万元</b></div>
            <input class="rng" id="cInit" type="range" min="0" max="50" step="1" value="2">
          </div>
          <div>
            <div class="between"><label class="fld" style="margin:0">每月定投</label><b class="num purple-text" id="vMon">3,000 元</b></div>
            <input class="rng" id="cMon" type="range" min="0" max="20000" step="500" value="3000">
          </div>
          <div>
            <div class="between"><label class="fld" style="margin:0">预期毛年化收益</label><b class="num purple-text" id="vRate">8.0%</b></div>
            <input class="rng" id="cRate" type="range" min="2" max="15" step="0.5" value="8">
          </div>
          <div>
            <div class="between"><label class="fld" style="margin:0">定投年限 / 对比费率</label><b class="num purple-text" id="vYr">20 年 · 1.5%</b></div>
            <div class="row" style="gap:10px">
              <input class="rng" id="cYr" type="range" min="5" max="35" step="1" value="20">
              <input class="rng" id="cFee" type="range" min="0.2" max="2.5" step="0.1" value="1.5">
            </div>
          </div>
        </div>
        <div id="compOut" style="margin-top:14px"></div>
      </div>

      <!-- C. 单笔仓位 & 止损反推计算器 -->
      <div class="glass glass-pad">
        <div class="card-title">${icon("target")} 风险预算仓位反推器（先定止损，再算买多少）</div>
        <p class="small muted" style="margin-bottom:14px">按「单笔最大亏损 ≤ 总资金 1%~2%」铁律，自动按 A 股整百股算出最大可买股数与盈亏比。</p>
        <div class="grid g3" style="gap:12px">
          <div><label class="fld">投资账户总资金（元）</label><input class="inp num" id="rCap" type="number" value="200000" step="10000"></div>
          <div><label class="fld">单笔风险上限（%）</label><input class="inp num" id="rPct" type="number" value="2" step="0.5" min="0.5" max="5"></div>
          <div><label class="fld">计划入场价（元）</label><input class="inp num" id="rIn" type="number" value="40" step="0.1"></div>
          <div><label class="fld">硬止损价（元）</label><input class="inp num" id="rSl" type="number" value="37.6" step="0.1"></div>
          <div><label class="fld">预期目标价（元）</label><input class="inp num" id="rTp" type="number" value="45.6" step="0.1"></div>
        </div>
        <div id="riskOut" style="margin-top:14px"></div>
      </div>
    </div>`;

    const fmtW = n => n >= 10000 ? (n/10000).toFixed(1) + " 万" : Math.round(n).toLocaleString() + " 元";

    function calcBucket(){
      const exp = Math.max(0, +$("#bExp", body).value || 0);
      const cash = Math.max(0, +$("#bCash", body).value || 0);
      const shortNeed = Math.max(0, +$("#bShort", body).value || 0);
      const inc = Math.max(0, +$("#bInc", body).value || 0);
      const liveNeed = exp * 6;
      const insCap = inc * 0.06;
      const liveAlloc = Math.min(cash, liveNeed);
      const rem1 = Math.max(0, cash - liveAlloc);
      const steadyAlloc = Math.min(rem1, shortNeed);
      const longAlloc = Math.max(0, rem1 - steadyAlloc);
      const tot = Math.max(1, cash);
      const p1 = liveAlloc/tot*100, p2 = steadyAlloc/tot*100, p3 = longAlloc/tot*100;
      const gap = Math.max(0, liveNeed - cash);
      $("#bucketOut", body).innerHTML = `
        <div class="bucket-bars">
          <div style="width:${p1.toFixed(1)}%;background:#C4A259" title="活钱"></div>
          <div style="width:${p2.toFixed(1)}%;background:#8B5CF6" title="稳钱"></div>
          <div style="width:${p3.toFixed(1)}%;background:#4C1D95" title="长钱"></div>
        </div>
        <div class="bucket-legend">
          <div class="bl-item"><b>01 · 应急活钱：${fmtW(liveAlloc)}</b><span class="muted">建议留足 6 个月刚性支出 ${fmtW(liveNeed)}${gap>0?`（当前还差 ${fmtW(gap)}，先补满再重仓权益）`:"（已达安全垫标准 ✓）"}</span></div>
          <div class="bl-item"><b>02 · 保障年预算上限：${fmtW(insCap)} / 年</b><span class="muted">按年收入 5%~8% 红线测算，优先医保 + 百万医疗 + 意外 + 定寿</span></div>
          <div class="bl-item"><b>03 · 1~3 年稳钱：${fmtW(steadyAlloc)}</b><span class="muted">匹配定期存款 / 短债 / 同业存单，严防刚需用钱时遇市场回撤</span></div>
          <div class="bl-item" style="border-color:var(--purple);background:var(--purple-soft)"><b style="color:var(--purple)">04 · 可投长钱：${fmtW(longAlloc)}</b><span class="muted">${longAlloc>0?"这笔钱确定 3~5 年不用，可按股债配置骨架分批投入宽基 ETF":"先补齐应急金与短期刚需后，再用每月新增结余开始定投"}</span></div>
        </div>`;
    }

    function calcComp(){
      const init = (+$("#cInit", body).value || 0) * 10000;
      const mon = +$("#cMon", body).value || 0;
      const rGross = (+$("#cRate", body).value || 8) / 100;
      const yrs = +$("#cYr", body).value || 20;
      const feeHigh = (+$("#cFee", body).value || 1.5) / 100;
      const feeLow = 0.002;
      $("#vInit", body).textContent = `${(init/10000).toFixed(0)} 万元`;
      $("#vMon", body).textContent = `${mon.toLocaleString()} 元`;
      $("#vRate", body).textContent = `${(rGross*100).toFixed(1)}%`;
      $("#vYr", body).textContent = `${yrs} 年 · ${(feeHigh*100).toFixed(1)}%`;

      const sim = (rNet) => {
        const pts = [init];
        let v = init;
        const rm = rNet / 12;
        for(let y = 1; y <= yrs; y++){
          for(let m = 0; m < 12; m++) v = v * (1 + rm) + mon;
          pts.push(v);
        }
        return pts;
      };
      const lowPts = sim(Math.max(0, rGross - feeLow));
      const highPts = sim(Math.max(0, rGross - feeHigh));
      const prinPts = Array.from({length: yrs+1}, (_, y) => init + mon * 12 * y);
      const endLow = lowPts[yrs], endHigh = highPts[yrs], endPrin = prinPts[yrs];
      const feeLost = Math.max(0, endLow - endHigh);

      const W = 620, H = 190, pL = 56, pR = 16, pT = 18, pB = 26;
      const maxV = Math.max(10000, endLow);
      const X = i => pL + (W - pL - pR) * i / yrs;
      const Y = v => pT + (H - pT - pB) * (1 - v / maxV);
      const pathOf = arr => arr.map((v,i) => (i?"L":"M") + X(i).toFixed(1) + "," + Y(v).toFixed(1)).join(" ");
      $("#compOut", body).innerHTML = `
        <div class="calc-kpis">
          <div class="calc-kpi"><b>${fmtW(endLow)}</b><span>低费宽基终值（费率 0.2%）</span></div>
          <div class="calc-kpi gold"><b>${fmtW(endLow - endPrin)}</b><span>复利净赚收益（本金 ${fmtW(endPrin)}）</span></div>
          <div class="calc-kpi"><b style="color:var(--warn)">−${fmtW(feeLost)}</b><span>高费率（${(feeHigh*100).toFixed(1)}%）${yrs} 年吞噬金额</span></div>
        </div>
        <div class="chart-card" style="padding:10px 8px 6px">
          <svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block">
            <line class="kgrid" x1="${pL}" x2="${W-pR}" y1="${Y(maxV)}" y2="${Y(maxV)}"/>
            <line class="kgrid" x1="${pL}" x2="${W-pR}" y1="${Y(maxV/2)}" y2="${Y(maxV/2)}"/>
            <text x="6" y="${Y(maxV)+4}" font-size="10">${fmtW(maxV)}</text>
            <text x="6" y="${Y(maxV/2)+4}" font-size="10">${fmtW(maxV/2)}</text>
            <text x="${X(0)}" y="${H-6}" font-size="10">0年</text>
            <text x="${X(Math.round(yrs/2))}" y="${H-6}" text-anchor="middle" font-size="10">${Math.round(yrs/2)}年</text>
            <text x="${X(yrs)}" y="${H-6}" text-anchor="end" font-size="10">${yrs}年</text>
            <path d="${pathOf(prinPts)}" fill="none" stroke="#89849B" stroke-width="1.6" stroke-dasharray="4 4"/>
            <path d="${pathOf(highPts)}" fill="none" stroke="#C4A259" stroke-width="2.2"/>
            <path d="${pathOf(lowPts)}" fill="none" stroke="#4C1D95" stroke-width="2.8"/>
          </svg>
          <div class="row tiny" style="justify-content:center;gap:16px;margin-top:4px">
            <span><b style="color:#4C1D95">━</b> 低费率 0.2%</span>
            <span><b style="color:#C4A259">━</b> 高费率 ${(feeHigh*100).toFixed(1)}%</span>
            <span><b style="color:#89849B">┅</b> 累计纯本金</span>
          </div>
        </div>`;
    }

    function calcRisk(){
      const cap = Math.max(0, +$("#rCap", body).value || 0);
      const pct = Math.max(0.1, +$("#rPct", body).value || 2);
      const en = +$("#rIn", body).value || 0;
      const sl = +$("#rSl", body).value || 0;
      const tp = +$("#rTp", body).value || 0;
      const riskPer = Math.abs(en - sl);
      if(!cap || !en || !sl || riskPer <= 0){
        $("#riskOut", body).innerHTML = `<div class="q-why">请输入有效的入场价与止损价（二者不可相等）。</div>`;
        return;
      }
      const budget = cap * (pct / 100);
      const rawShares = budget / riskPer;
      const shares = Math.floor(rawShares / 100) * 100;
      const posVal = shares * en;
      const posPct = cap > 0 ? (posVal / cap * 100) : 0;
      const rr = tp > 0 ? Math.abs(tp - en) / riskPer : null;
      const rrOk = rr !== null && rr >= 2;
      $("#riskOut", body).innerHTML = `
        <div class="calc-kpis">
          <div class="calc-kpi"><b>${shares.toLocaleString()} 股</b><span>最大可买（整百股向下取整）</span></div>
          <div class="calc-kpi"><b>${fmtW(posVal)}（${posPct.toFixed(1)}%）</b><span>对应仓位（最大亏 ${fmtW(budget)}）</span></div>
          <div class="calc-kpi ${rrOk?"gold":""}"><b style="${rr!==null && !rrOk?"color:var(--warn)":""}">${rr!==null ? rr.toFixed(2)+" : 1" : "—"}</b><span>${rr===null?"填入目标价算盈亏比":rrOk?"盈亏比达标（≥2:1）✓":"未达 2:1，建议放弃 ✕"}</span></div>
        </div>`;
    }

    ["bExp","bCash","bShort","bInc"].forEach(id => $("#"+id, body).addEventListener("input", calcBucket));
    ["cInit","cMon","cRate","cYr","cFee"].forEach(id => $("#"+id, body).addEventListener("input", calcComp));
    ["rCap","rPct","rIn","rSl","rTp"].forEach(id => $("#"+id, body).addEventListener("input", calcRisk));
    calcBucket(); calcComp(); calcRisk();
  }

  /* ================= 2. 个人投资宪法 ================= */
  if(tab === "constitution"){
    S.constitution = S.constitution || {};
    const filledCnt = CONST_FIELDS.filter(f => (S.constitution[f.k]||"").trim().length > 0).length;
    body.innerHTML = `
    <div class="glass glass-pad">
      <div class="between" style="flex-wrap:wrap;gap:10px;margin-bottom:14px">
        <div>
          <div class="card-title" style="margin:0">${icon("award")} 我的个人投资宪法（七问书面规则）</div>
          <p class="small muted" style="margin-top:3px">白纸黑字对抗记忆美化：每次准备加仓或情绪波动时，先打开对照一遍。</p>
        </div>
        <div class="row" style="gap:8px">
          <span class="tag done num" id="constCount">已填 ${filledCnt}/7</span>
          <button class="btn btn-ghost btn-sm" id="constExport">导出 Markdown</button>
          <button class="btn btn-primary btn-sm" id="constSave">保存宪法</button>
        </div>
      </div>
      <div class="stack" style="gap:14px">
        ${CONST_FIELDS.map(f => `
        <div>
          <label class="fld" style="color:var(--purple);font-size:13px">${f.t}</label>
          <div class="tiny" style="margin:-3px 0 6px 2px">${f.p}</div>
          <textarea class="inp const-inp" data-k="${f.k}" placeholder="${esc(f.ph)}">${esc(S.constitution[f.k] || "")}</textarea>
        </div>`).join("")}
      </div>
    </div>`;

    const doSave = (showToast) => {
      S.constitution = S.constitution || {};
      let n = 0;
      $$(".const-inp", body).forEach(ta => {
        const v = ta.value.trim();
        S.constitution[ta.dataset.k] = v;
        if(v) n++;
      });
      S.constitution.updatedAt = dayKey();
      save();
      $("#constCount", body).textContent = `已填 ${n}/7`;
      if(showToast){
        markActionDone();
        award(10, "更新个人投资宪法");
      }
    };
    $("#constSave", body).addEventListener("click", () => doSave(true));
    $("#constExport", body).addEventListener("click", () => {
      doSave(false);
      const md = `# 我的个人投资宪法\n\n更新日期：${dayKey()}\n\n` +
        CONST_FIELDS.map(f => `## ${f.t}\n${S.constitution[f.k] || "（待补充）"}\n`).join("\n");
      const blob = new Blob([md], { type:"text/markdown;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `my-investment-constitution-${dayKey()}.md`;
      a.click();
      toast("已导出个人投资宪法 Markdown", "gold");
    });
  }

  /* ================= 3. 盘前清单（局部更新，不跳顶） ================= */
  if(tab === "check"){
    function renderCheck(){
      const doneCnt = CHECKLIST.filter((_,i)=>S.checklist.items[i]).length;
      body.innerHTML = `
      <div class="glass glass-pad">
        <div class="between" style="margin-bottom:14px;flex-wrap:wrap">
          <div class="card-title" style="margin:0">${icon("shield")} 盘前十问 · ${dayKey()}</div>
          <span class="tag ${doneCnt===10?"done":""}">${doneCnt}/10 ${doneCnt===10?"· 纪律满分":doneCnt>=7?"· 可按计划执行":"· 未达开仓条件"}</span>
        </div>
        ${doneCnt===10?`<div class="q-why good" style="margin:0 0 14px"><b>✓ 今日纪律检查通过</b><br>清单的价值是让违规之前，你必须先亲手划掉一条。</div>`:""}
        ${CHECKLIST.map((c,i)=>`
        <div class="chk ${S.checklist.items[i]?"on":""}" data-i="${i}">
          <span class="box">${icon("check")}</span>
          <span class="txt">${esc(c)}</span>
        </div>`).join("")}
      </div>`;
      $$(".chk", body).forEach(n => n.addEventListener("click", () => {
        const i = +n.dataset.i;
        S.checklist.items[i] = !S.checklist.items[i];
        const cnt = CHECKLIST.filter((_,j)=>S.checklist.items[j]).length;
        save();
        if(cnt === 10){ markActionDone(); award(10, "盘前清单满分"); }
        renderCheck();
      }));
    }
    renderCheck();
  }

  /* ================= 4. 交易计划（局部更新） ================= */
  if(tab === "plan"){
    body.innerHTML = `
    <div class="dojo-grid">
      <div class="glass glass-pad">
        <div class="card-title">${icon("edit")} 新建交易计划（七要素）</div>
        <div class="stack" style="gap:12px;margin-top:8px">
          <div class="g2" style="gap:12px;display:grid">
            <div><label class="fld">标的 / 代码</label><input class="inp" id="pSym" placeholder="如：沪深300ETF"></div>
            <div><label class="fld">方向</label><select class="inp" id="pDir"><option>做多</option><option>定投加仓</option><option>观望</option></select></div>
          </div>
          <div><label class="fld">核心逻辑与逻辑破坏条件</label><textarea class="inp" id="pLogic" placeholder="一句话写清买入依据，以及出现什么情况就证明逻辑失效"></textarea></div>
          <div class="g2" style="gap:12px;display:grid">
            <div class="g2" style="gap:10px;display:grid">
              <div><label class="fld">入场价</label><input class="inp num" id="pIn" type="number" step="any"></div>
              <div><label class="fld">止损价</label><input class="inp num" id="pSl" type="number" step="any"></div>
            </div>
            <div class="g2" style="gap:10px;display:grid">
              <div><label class="fld">目标价</label><input class="inp num" id="pTp" type="number" step="any"></div>
              <div><label class="fld">仓位 %</label><input class="inp num" id="pPos" type="number" step="any" placeholder="如 20"></div>
            </div>
          </div>
          <div class="q-why" id="rrBox"><b>盈亏比自动校核</b><br>填入入场 / 止损 / 目标价后实时计算，盈亏比 ≥ 2:1 才出手。</div>
          <button class="btn btn-primary" id="addPlan">${icon("check")} 生成书面计划</button>
        </div>
      </div>
      <div class="glass glass-pad">
        <div class="card-title">${icon("book")} 计划清单 <span class="tag gray" id="planCnt" style="margin-left:auto">${S.plans.length} 份</span></div>
        <div id="planList" style="margin-top:8px"></div>
      </div>
    </div>`;

    const calcRR = () => {
      const i=+$("#pIn",body).value, s=+$("#pSl",body).value, t=+$("#pTp",body).value;
      const box = $("#rrBox", body);
      if(i && s && t && i !== s){
        const risk = Math.abs(i-s), rew = Math.abs(t-i), rr = rew/risk, ok = rr >= 2;
        box.className = "q-why " + (ok ? "good" : "bad");
        box.innerHTML = `<b>盈亏比 ${rr.toFixed(2)} : 1 ${ok?"· 达标 ✓":"· 未达 2:1，慎重 ✕"}</b><br>每承担 1 单位风险，预期回报 ${rr.toFixed(2)} 单位。`;
      }
    };
    ["pIn","pSl","pTp"].forEach(id => $("#"+id, body).addEventListener("input", calcRR));
    $("#addPlan", body).addEventListener("click", () => {
      const sym = $("#pSym",body).value.trim(), logic = $("#pLogic",body).value.trim();
      if(!sym || !logic){ toast("标的与核心逻辑必填"); return; }
      const i=+$("#pIn",body).value, s=+$("#pSl",body).value, t=+$("#pTp",body).value;
      S.plans.unshift({ id:Date.now(), sym, dir:$("#pDir",body).value, logic,
        in:i||null, sl:s||null, tp:t||null, pos:+$("#pPos",body).value||null,
        date:dayKey(), open:true, result:null, review:"" });
      save(); markActionDone(); award(15, "制定交易计划");
      ["pSym","pLogic","pIn","pSl","pTp","pPos"].forEach(id => { $("#"+id, body).value = ""; });
      renderPlanList(body);
    });
    renderPlanList(body);
  }

  /* ================= 5. 交易日志（局部更新） ================= */
  if(tab === "journal"){
    body.innerHTML = `
    <div class="dojo-grid">
      <div class="glass glass-pad">
        <div class="card-title">${icon("edit")} 今日一记</div>
        <div class="stack" style="gap:12px;margin-top:8px">
          <div><label class="fld">今天最重要的理财/交易决策与观察</label><textarea class="inp" id="jText" placeholder="执行了什么？克制了什么冲动？发现了什么偏差？"></textarea></div>
          <div class="g2" style="gap:12px;display:grid">
            <div><label class="fld">情绪状态</label><select class="inp" id="jMood">
              <option>平静 · 按计划执行</option><option>兴奋 · 想追涨加仓</option><option>恐惧 · 想低位割肉</option>
              <option>懊悔 · 踏空或卖飞</option><option>愤怒 · 想急于回本</option><option>观望 · 严守空仓</option></select></div>
            <div><label class="fld">今日纪律合规自评</label><select class="inp" id="jScore">
              <option value="100">满分 · 完全遵守系统</option><option value="70">良好 · 轻微偏差</option>
              <option value="40">警示 · 有情绪违规</option><option value="10">失控 · 严重违背纪律</option></select></div>
          </div>
          <button class="btn btn-primary" id="addJ">${icon("check")} 写入日志（+10 XP）</button>
        </div>
      </div>
      <div class="glass glass-pad">
        <div class="card-title">${icon("book")} 复盘时间线 <span class="tag gray" id="jCnt" style="margin-left:auto">${S.journal.length} 条</span></div>
        <div id="jList" style="margin-top:8px"></div>
      </div>
    </div>`;

    function renderJ(){
      $("#jCnt", body).textContent = S.journal.length + " 条";
      $("#jList", body).innerHTML = S.journal.length ? S.journal.slice(0,30).map(j => `
        <div class="jr-item">
          <div class="between"><span class="d">${j.date} · ${esc(j.mood)}</span>
          <span class="tag ${j.score>=70?"done":"rose"}">合规 ${j.score}</span></div>
          <div style="margin-top:5px;line-height:1.68">${esc(j.text)}</div>
        </div>`).join("") : `<div class="empty">${icon("book")}<p>日志为空。<br>复盘过程而非结果：正确的亏损要重复，错误的盈利要警惕。</p></div>`;
    }
    $("#addJ", body).addEventListener("click", () => {
      const t = $("#jText",body).value.trim();
      if(!t){ toast("写一句今天的观察再保存"); return; }
      S.journal.unshift({ date:dayKey(), text:t, mood:$("#jMood",body).value, score:+$("#jScore",body).value });
      save(); markActionDone(); award(10, "记录交易日志");
      $("#jText", body).value = "";
      renderJ();
    });
    renderJ();
  }
  return el;
};

function renderPlanList(body){
  const list = $("#planList", body); if(!list) return;
  const cnt = $("#planCnt", body); if(cnt) cnt.textContent = S.plans.length + " 份";
  if(!S.plans.length){
    list.innerHTML = `<div class="empty">${icon("book")}<p>还没有书面计划。<br>记住第一条铁律：无计划，不开仓。</p></div>`;
    return;
  }
  list.innerHTML = S.plans.map(p => {
    const rr = (p.in&&p.sl&&p.tp&&p.in!==p.sl) ? Math.abs(p.tp-p.in)/Math.abs(p.in-p.sl) : null;
    return `<div class="plan-card" style="${p.open?"":"opacity:.68"}">
      <div class="ph">
        <b>${esc(p.sym)}</b><span class="tag">${esc(p.dir)}</span>
        ${rr?`<span class="tag ${rr>=2?"done":"rose"} num">盈亏比 ${rr.toFixed(1)}:1</span>`:""}
        ${p.open?`<span class="tag gray">进行中</span>`:`<span class="tag done">已结算</span>`}
        <button class="btn btn-ghost btn-sm" style="margin-left:auto" data-del="${p.id}" aria-label="删除">${icon("trash")}</button>
      </div>
      <div class="logic">逻辑：${esc(p.logic)}</div>
      <div class="nums">
        ${p.in?`<span>入场 ${p.in}</span>`:""}${p.sl?`<span>止损 ${p.sl}</span>`:""}
        ${p.tp?`<span>目标 ${p.tp}</span>`:""}${p.pos?`<span>仓位 ${p.pos}%</span>`:""}
        <span>${p.date}</span>
      </div>
      ${p.open?`
      <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap">
        <button class="btn btn-sm btn-ghost" data-close="${p.id}" data-r="win">按计划盈利</button>
        <button class="btn btn-sm btn-ghost" data-close="${p.id}" data-r="loss">按计划止损</button>
        <button class="btn btn-sm btn-ghost" data-close="${p.id}" data-r="violate">违规操作</button>
      </div>`:`
      <div class="q-why ${p.result==="violate"?"bad":"good"}" style="margin:8px 0 0"><b>${p.result==="win"?"✓ 正确的执行":p.result==="loss"?"✓ 正确的止损（系统的正常成本）":"✕ 违规操作——即使盈利也要警惕"}</b>${p.review?`<br>${esc(p.review)}`:""}</div>`}
    </div>`;
  }).join("");
  $$("[data-close]", list).forEach(b => b.addEventListener("click", () => {
    const p = S.plans.find(x => x.id === +b.dataset.close);
    if(!p) return;
    p.open = false; p.result = b.dataset.r;
    p.review = b.dataset.r === "violate" ? "记入周末复盘：排查违规诱因" : "";
    save(); award(8, "计划结算");
    renderPlanList(body);
  }));
  $$("[data-del]", list).forEach(b => b.addEventListener("click", () => {
    S.plans = S.plans.filter(x => x.id !== +b.dataset.del); save();
    renderPlanList(body);
  }));
}
