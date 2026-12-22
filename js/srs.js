/* ============================================================
   srs.js — 主动回忆记忆引擎（SM-2 改良 + 掌握度循环）
   升级：将关键词卡片转为「主动提问式回忆」，附带出处课程便于一键溯源
   ============================================================ */
"use strict";
const SRS = {
  CARDS: Object.create(null),

  buildCards(){
    CURRICULUM.forEach(st => (st.lessons||[]).forEach(l => {
      (l.points||[]).forEach((p,i) => {
        this.CARDS[`${l.id}.p${i}`] = {
          id:`${l.id}.p${i}`, lesson:l.id, lessonTitle:l.title, stageTitle:st.title, kind:"point",
          front:`如何用自己的话解释「${p.t}」？它在实战中怎么用？`,
          term:p.t,
          back:p.d
        };
      });
      (l.traps||[]).forEach((t,i) => {
        this.CARDS[`${l.id}.t${i}`] = {
          id:`${l.id}.t${i}`, lesson:l.id, lessonTitle:l.title, stageTitle:st.title, kind:"trap",
          front:`反驳这条常见误区：「${t.w}」`,
          term:"逆向辨析",
          back:t.c
        };
      });
    }));
    /* 恢复已有错题卡映射 */
    Object.keys(S.wrong || {}).forEach(k => {
      const w = S.wrong[k];
      if(w && LESSON[w.lesson]){
        const q = quizOf(w.lesson, w.qi);
        if(q){
          const id = `${w.lesson}.q${w.qi}`;
          this.CARDS[id] = {
            id, lesson:w.lesson, lessonTitle:LESSON[w.lesson].title,
            stageTitle:(STAGE[LESSON[w.lesson].stage]||{}).title || "",
            kind:"quiz", term:"错题回溯",
            front:q.q, back:`正确答案：${q.opts[q.a]}。${q.why}`
          };
        }
      }
    });
  },

  card(id){ return S.srs[id] || (S.srs[id] = { ease:2.5, ivl:0, due:dayKey(), reps:0, lapses:0 }); },

  seedLesson(lessonId){
    const l = LESSON[lessonId]; if(!l) return;
    (l.points||[]).forEach((_,i)=>{ const id=`${lessonId}.p${i}`;
      if(!S.srs[id]){ const c=this.card(id); c.due = addDays(dayKey(),1); } });
    (l.traps||[]).forEach((_,i)=>{ const id=`${lessonId}.t${i}`;
      if(!S.srs[id]){ const c=this.card(id); c.due = addDays(dayKey(),2); } });
    save();
  },

  addWrongCard(lessonId, qi){
    if(!LESSON[lessonId]) return;
    const q = quizOf(lessonId, qi); if(!q) return;
    const id = `${lessonId}.q${qi}`;
    this.CARDS[id] = {
      id, lesson:lessonId, lessonTitle:LESSON[lessonId].title,
      stageTitle:(STAGE[LESSON[lessonId].stage]||{}).title || "",
      kind:"quiz", term:"错题回溯",
      front:q.q, back:`正确答案：${q.opts[q.a]}。${q.why}`
    };
    const c = this.card(id); c.lapses = (c.lapses||0)+1; c.due = addDays(dayKey(),1);
    save();
  },

  removeWrongCard(lessonId, qi){
    const id = `${lessonId}.q${qi}`;
    if(S.srs[id] && S.srs[id].reps > 0) delete S.srs[id];
    else if(S.srs[id]) S.srs[id].due = addDays(dayKey(),7);
    save();
  },

  grade(id, g){
    const c = this.card(id);
    if(g === 0){ c.lapses++; c.ease = Math.max(1.3, c.ease - .2); c.ivl = 1; }
    else {
      if(g === 5) c.ease = Math.min(3.2, c.ease + .08);
      c.ivl = c.ivl === 0 ? (g===5 ? 2 : 1) : Math.max(1, Math.round(c.ivl * c.ease * (g===5 ? 1.25 : .9)));
      c.ivl = Math.min(c.ivl, 240);
    }
    c.reps++;
    c.due = addDays(dayKey(), c.ivl);
    S.lastReviewDay = dayKey();
    const card = this.CARDS[id];
    if(card && card.lesson && card.kind !== "quiz"){
      const st = LState(card.lesson);
      st.mastery = Math.max(4, Math.min(100, st.mastery + (g===0 ? -12 : g===3 ? 4 : 9)));
      st.stab = Math.max(1, st.stab * (g===0 ? .85 : 1.06));
      st.last = dayKey();
    }
    save();
  },

  dueList(){ const t = dayKey();
    return Object.keys(S.srs).filter(id => S.srs[id].due <= t && this.CARDS[id]); },

  dueCount(){ return this.dueList().length; },

  forecast(){
    const out = []; const t = dayKey();
    for(let i=0;i<7;i++){ const d = addDays(t,i);
      out.push(Object.keys(S.srs).filter(id => S.srs[id].due === d && this.CARDS[id]).length); }
    return out;
  },

  health(){
    const total = Object.keys(S.srs).filter(id=>this.CARDS[id]).length;
    if(!total) return 0;
    const due = this.dueCount();
    return Math.max(0, Math.min(100, Math.round(100 * (1 - due/Math.max(6,total*0.5)))));
  }
};
