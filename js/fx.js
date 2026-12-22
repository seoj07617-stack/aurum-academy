/* ============================================================
   fx.js — 轻量交互反馈：答对抛物线微星
   ============================================================ */
"use strict";
const FX = (() => {
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FLY_SVG = `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#4C1D95" stroke="#E6D3A3" stroke-width="1.4"/><path d="m7.5 12.4 2.9 2.9 6.1-6.5" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const FLY_MS = 620;
  let flying = null;

  function flyTarget(){
    const chip = $(".streak-chip");
    if(chip){
      const r = chip.getBoundingClientRect();
      if(r.width > 0 && r.height > 0) return { x: r.left + r.width/2, y: r.top + r.height/2, el: chip };
    }
    return { x: innerWidth - 36, y: 32, el: null };
  }

  function fly(fromEl){
    if(reduceMotion) return;
    const r = fromEl && fromEl.isConnected ? fromEl.getBoundingClientRect() : null;
    const x0 = r ? r.left + r.width/2 : innerWidth/2;
    const y0 = r ? r.top + r.height/2 : innerHeight/2;
    const t = flyTarget();
    if(flying){ flying.node.remove(); clearTimeout(flying.timer); flying = null; }

    const node = document.createElement("span");
    node.className = "fx-fly";
    node.style.left = x0 + "px"; node.style.top = y0 + "px";
    node.innerHTML = `<span class="fx-fly-y">${FLY_SVG}</span>`;
    document.body.appendChild(node);

    const dx = t.x - x0, dy = t.y - y0;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      node.style.transition = `transform ${FLY_MS}ms linear`;
      node.style.transform = `translateX(${dx.toFixed(1)}px)`;
      const yy = node.firstElementChild;
      yy.style.transition = `transform ${FLY_MS}ms cubic-bezier(.16,.84,.32,1)`;
      yy.style.transform = `translateY(${dy.toFixed(1)}px)`;
    }));
    const timer = setTimeout(() => {
      node.remove();
      if(flying && flying.timer === timer) flying = null;
      if(t.el){
        t.el.classList.remove("fx-pulse");
        void t.el.offsetWidth;
        t.el.classList.add("fx-pulse");
        setTimeout(() => t.el.classList.remove("fx-pulse"), 360);
      }
    }, FLY_MS + 30);
    flying = { node, timer };
  }

  return { fly };
})();
window.FX = FX;
