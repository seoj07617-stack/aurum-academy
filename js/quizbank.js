/* ============================================================
   quizbank.js — 高质量举一反三题库 + 选项随机防背答案引擎
   升级点：
     1. 干扰项优先从「同阶段」概念/误区抽取，形成有辨别力的对比
     2. 提供 shuffleQuizOpts(q, seed) 彻底消除「全是 A / 全是 B」偏向
     3. qi < 100 保留原题，qi >= 100 对应稳定生成题，兼容错题本历史键
   ============================================================ */
"use strict";

/* 选项打乱器：返回新对象 { ...q, opts, a }，保留原对象不变 */
function shuffleQuizOpts(q, seed){
  if(!q || !Array.isArray(q.opts) || q.opts.length < 2 || typeof q.a !== "number") return q;
  const idx = q.opts.map((_, i) => i);
  const rnd = seed != null ? mulberry32(seed >>> 0) : Math.random;
  for(let i = idx.length - 1; i > 0; i--){
    const j = Math.floor(rnd() * (i + 1));
    [idx[i], idx[j]] = [idx[j], idx[i]];
  }
  return {
    ...q,
    opts: idx.map(i => q.opts[i]),
    a: idx.indexOf(q.a)
  };
}

const bankOf = (function(){
  let built = null;
  const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
  const hash = s => { let x = 0; for(let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) | 0; return x >>> 0; };
  function pick(arr, n, rnd){
    const a = arr.slice();
    for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, n);
  }
  /* 优先同阶段干扰项，不足再补跨阶段，避免荒诞送分选项 */
  function pickSmart(samePool, otherPool, n, rnd){
    const a = pick(samePool, Math.min(n, samePool.length), rnd);
    if(a.length < n){
      const need = n - a.length;
      a.push(...pick(otherPool, need, rnd));
    }
    return a;
  }
  function place(correct, distractors, pos){
    const opts = distractors.slice();
    const at = Math.min(pos, opts.length);
    opts.splice(at, 0, correct);
    return { opts, a: at };
  }
  function build(){
    const defPool = [], trapPool = [];
    CURRICULUM.forEach(st => st.lessons.forEach(l => {
      (l.points || []).forEach(p => { if(p.t && p.d) defPool.push({ t:p.t, d:p.d, lid:l.id, sid:st.id }); });
      (l.traps || []).forEach(tr => { if(tr.w && tr.c) trapPool.push({ w:tr.w, c:tr.c, lid:l.id, sid:st.id }); });
    }));
    const out = {};
    CURRICULUM.forEach(st => st.lessons.forEach(l => {
      const rnd = mulberry32(hash(l.id));
      const qs = [];
      const sameDef = defPool.filter(p => p.lid !== l.id && p.sid === st.id);
      const otherDef = defPool.filter(p => p.sid !== st.id);
      const sameTrap = trapPool.filter(p => p.lid !== l.id && p.sid === st.id);
      const otherTrap = trapPool.filter(p => p.sid !== st.id);
      const pts = l.points || [], trs = l.traps || [];
      /* 优先生成「误区辨析题」（实战价值最高） */
      trs.forEach((tr, ti) => {
        const c = pickSmart(sameTrap, otherTrap, 3, rnd);
        if(c.length === 3){
          const { opts, a } = place(cut(tr.c, 64), c.map(o => cut(o.c, 64)), (ti * 3 + hash(l.id)) % 4);
          qs.push({ q: "有人说：「" + cut(tr.w, 46) + "」——对此最准确的判断是？", opts, a, why: tr.c, bank: true, kind:"trap" });
        }
      });
      pts.forEach((p, pi) => {
        const d = pickSmart(sameDef, otherDef, 3, rnd);
        if(d.length === 3){
          const { opts, a } = place(cut(p.d, 60), d.map(o => cut(o.d, 60)), (pi * 7 + hash(l.id) + 1) % 4);
          qs.push({ q: "关于「" + p.t + "」，最准确的解释是？", opts, a, why: p.t + "：" + p.d, bank: true, kind:"def" });
        }
      });
      out[l.id] = qs;
    }));
    return out;
  }
  return function(lid){
    if(!built) built = build();
    const arr = built[lid] || [];
    const l = LESSON[lid];
    if(!l) return arr;
    const own = new Set((l.quiz || []).map(q => String(q.q).trim()));
    const seen = new Set();
    return arr.filter(q => {
      const t = String(q.q).trim();
      if(own.has(t) || seen.has(t)) return false;
      seen.add(t);
      return true;
    });
  };
})();

function quizOf(lid, qi){
  const l = LESSON[lid];
  if(!l) return null;
  if(qi >= 100) return bankOf(lid)[qi - 100] || null;
  return l.quiz[qi] || null;
}
