/* ============================================================
   charts.js — 轻量图表渲染器（纯 SVG，紫金克制配色）
   阳线：香槟金 (#C4A259) | 阴线：皇家紫 (#4C1D95)
   ============================================================ */
"use strict";
function klineSVG(cs, w=360, h=200){
  const pad = 18, cw = (w - 2*pad) / cs.length;
  const his = cs.flatMap(c => [c.h, c.l]);
  const lo = Math.min(...his), hi = Math.max(...his);
  const span = (hi - lo) || 1;
  const Y = v => Math.round((pad + (h - 2*pad) * (1 - (v - lo) / span)) * 10) / 10;
  let s = `<svg viewBox="0 0 ${w} ${h}" class="kchart" role="img" aria-label="K线图">`;
  for(let i = 1; i <= 3; i++){
    const y = Math.round(pad + (h - 2*pad) * i / 4);
    s += `<line class="kgrid" x1="${pad}" x2="${w-pad}" y1="${y}" y2="${y}"/>`;
  }
  cs.forEach((c, i) => {
    const x = Math.round(pad + cw*i + cw/2);
    const up = c.c >= c.o;
    const col = up ? "#B8903E" : "#4C1D95";
    const fill = up ? "#E6D3A3" : "#4C1D95";
    const bw = Math.max(5, Math.round(cw * 0.54));
    const y1 = Y(Math.max(c.o, c.c)), y2 = Y(Math.min(c.o, c.c));
    s += `<line x1="${x}" x2="${x}" y1="${Y(c.h)}" y2="${Y(c.l)}" stroke="${col}" stroke-width="1.6"/>`;
    s += `<rect x="${x - bw/2}" y="${y1}" width="${bw}" height="${Math.max(2.5, y2 - y1)}" fill="${fill}" stroke="${col}" stroke-width="1.3" rx="1.5"/>`;
  });
  s += `<text x="${w-pad}" y="${h-4}" text-anchor="end" font-size="9.5" fill="#89849B">金阳（涨） · 紫阴（跌）</text>`;
  s += `</svg>`;
  return s;
}

function finTable(rows, unit="亿元"){
  return `<div class="fin-t"><table><thead><tr><th>项目</th><th>金额（${unit}）</th></tr></thead>
  <tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td class="num">${esc(String(r[1]))}</td></tr>`).join("")}</tbody></table></div>`;
}

function lineSVG(series, labels, w=360, h=190){
  const padL = 22, padR = 22, padT = 22, padB = 30;
  const lo = Math.min(...series), hi = Math.max(...series);
  const span = (hi - lo) || 1;
  const n = series.length;
  const X = i => Math.round(padL + (w - padL - padR) * i / Math.max(1, n - 1));
  const Y = v => Math.round(padT + (h - padT - padB) * (1 - (v - lo) / span));
  let s = `<svg viewBox="0 0 ${w} ${h}" class="kchart" role="img" aria-label="收益率曲线">`;
  for(let i = 1; i <= 3; i++){
    const y = Math.round(padT + (h - padT - padB) * i / 4);
    s += `<line class="kgrid" x1="${padL}" x2="${w-padR}" y1="${y}" y2="${y}"/>`;
  }
  const pts = series.map((v,i) => `${X(i)},${Y(v)}`).join(" ");
  s += `<polyline points="${pts}" fill="none" stroke="#4C1D95" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  series.forEach((v,i) => {
    s += `<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="#FFFFFF" stroke="#C4A259" stroke-width="2"/>`;
    if(labels[i]) s += `<text x="${X(i)}" y="${h-10}" text-anchor="middle" font-size="11" fill="#524E63">${esc(labels[i])}</text>`;
    s += `<text x="${X(i)}" y="${Y(v)-10}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#4C1D95">${v}%</text>`;
  });
  s += `</svg>`;
  return s;
}
