// 8. Kanıt: dört stratejinin 18 sezonluk sonucu. Yatay eksen yıllık enerji, dikey eksen dane oranı;
// dikey çizgi 18 sezonun en düşük-en yüksek aralığı. Rakamlar ürünün çok yıllı analizinden (eski sitenin
// "18 sezon, dört senaryo" bölümü) birebir; yeni sayı eklenmez. Renk paleti dataviz doğrulayıcısından geçti.

import { t, fmt } from "../i18n.js";

const NS = "http://www.w3.org/2000/svg";
const DATA = [
  { id: "smart", color: "#3f7a2e", mwh: 6145, tl: 10.3, med: 91.9, lo: 88.5, hi: 95.9, lead: true, dx: 14, dy: -16, anchor: "start" },
  { id: "trad", color: "#6b3e8f", mwh: 5633, tl: 9.93, med: 92.0, lo: 89.6, hi: 95.8, dx: 14, dy: 22, anchor: "start" },
  { id: "track", color: "#158fd0", mwh: 6792, tl: 10.96, med: 73.1, lo: 70.6, hi: 76.6, dx: -14, dy: -14, anchor: "end" },
  { id: "fixed", color: "#e08a3c", mwh: 6005, tl: 9.69, med: 63.4, lo: 55.1, hi: 70.5, dx: 14, dy: 5, anchor: "start" },
];
const TARGET = 80; // Japonya (MAFF) koruma profili hedefi, %
const BOX = { l: 64, r: 24, t: 34, b: 56, w: 760, h: 470 };
const X = { min: 5400, max: 7000, ticks: [5500, 6000, 6500, 7000] };
const Y = { min: 50, max: 100, ticks: [50, 60, 70, 80, 90, 100] };

// Adlar ve metin kalıpları sözlükten (js.proof.*); sayılar dile göre biçimlenir.
const nameOf = (d) => t(`js.proof.m.${d.id}.name`);
const shortOf = (d) => t(`js.proof.m.${d.id}.short`);
const pct = (v, d = 0) => t("js.fmt.pct", { v: fmt(v, d) });
const sx = (v) => BOX.l + ((v - X.min) / (X.max - X.min)) * (BOX.w - BOX.l - BOX.r);
const sy = (v) => BOX.t + (1 - (v - Y.min) / (Y.max - Y.min)) * (BOX.h - BOX.t - BOX.b);
function el(name, attrs, text) {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text != null) node.textContent = text;
  return node;
}

function drawAxes(svg) {
  const g = svg.appendChild(el("g", { class: "proof__axes" }));
  Y.ticks.forEach((t) => {
    g.appendChild(el("line", { x1: BOX.l, x2: BOX.w - BOX.r, y1: sy(t), y2: sy(t), class: "grid" }));
    g.appendChild(el("text", { x: BOX.l - 10, y: sy(t) + 4, class: "tick", "text-anchor": "end" }, pct(t)));
  });
  X.ticks.forEach((t) => g.appendChild(el("text", { x: sx(t), y: BOX.h - BOX.b + 22, class: "tick", "text-anchor": "middle" }, fmt(t))));
  g.appendChild(el("text", { x: BOX.w - BOX.r, y: BOX.h - 8, class: "axis-title", "text-anchor": "end" }, t("js.proof.axisX")));
  g.appendChild(el("text", { x: BOX.l, y: 12, class: "axis-title", "text-anchor": "start" }, t("js.proof.axisY")));
  g.appendChild(el("line", { x1: BOX.l, x2: BOX.w - BOX.r, y1: sy(TARGET), y2: sy(TARGET), class: "target" }));
  g.appendChild(el("text", { x: BOX.w - BOX.r, y: sy(TARGET) - 8, class: "target-label", "text-anchor": "end" }, t("js.proof.target")));
}

function drawPoints(svg, tip) {
  return DATA.map((d) => {
    const g = svg.appendChild(el("g", { class: `proof__pt${d.lead ? " is-lead" : ""}`, tabindex: 0, "aria-label": t("js.proof.ptAria", { name: nameOf(d), mwh: fmt(d.mwh), med: fmt(d.med, 1) }) }));
    const range = g.appendChild(el("line", { x1: sx(d.mwh), x2: sx(d.mwh), y1: sy(d.lo), y2: sy(d.hi), stroke: d.color, class: "range" }));
    g.appendChild(el("line", { x1: sx(d.mwh) - 6, x2: sx(d.mwh) + 6, y1: sy(d.lo), y2: sy(d.lo), stroke: d.color, class: "cap" }));
    g.appendChild(el("line", { x1: sx(d.mwh) - 6, x2: sx(d.mwh) + 6, y1: sy(d.hi), y2: sy(d.hi), stroke: d.color, class: "cap" }));
    const dot = g.appendChild(el("circle", { cx: sx(d.mwh), cy: sy(d.med), r: d.lead ? 11 : 8, fill: d.color, class: "dot" }));
    g.appendChild(el("circle", { cx: sx(d.mwh), cy: sy(d.med), r: 22, class: "hit" }));
    const label = g.appendChild(el("text", { x: sx(d.mwh) + d.dx, y: sy(d.med) + d.dy, "text-anchor": d.anchor, class: "label" }, shortOf(d)));
    const show = () => {
      tip.innerHTML = `<b>${nameOf(d)}</b><span>${t("js.proof.tip1", { mwh: fmt(d.mwh), tl: fmt(d.tl, 2) })}</span><span>${t("js.proof.tip2", { med: fmt(d.med, 1), lo: fmt(d.lo, 1), hi: fmt(d.hi, 1) })}</span>`;
      tip.style.left = `${(sx(d.mwh) / BOX.w) * 100}%`;
      tip.style.top = `${(sy(d.med) / BOX.h) * 100}%`;
      tip.hidden = false;
    };
    const hide = () => { tip.hidden = true; };
    g.addEventListener("pointerenter", show);
    g.addEventListener("pointerleave", hide);
    g.addEventListener("focus", show);
    g.addEventListener("blur", hide);
    return { range, dot, label };
  });
}

function setCounter(node, v) {
  const d = Number(node.dataset.decimals || 0);
  node.textContent = t(`js.stat.${node.dataset.stat}`, { v: fmt(v, d) });
}

// Tablo gövdesi aynı veriden üretilir (sayılar dile göre biçimlenir; HTML'deki Türkçe satırlar yalnız JavaScript'siz yedektir).
function buildTable(section) {
  const body = section.querySelector(".proof__table tbody");
  body.innerHTML = DATA.map(
    (d) =>
      `<tr><td>${nameOf(d)}</td><td>${fmt(d.mwh)}</td><td>${fmt(d.tl, 2)}</td><td>${pct(d.med, 1)}</td><td>${t("js.proof.range", { lo: fmt(d.lo, 1), hi: fmt(d.hi, 1) })}</td></tr>`,
  ).join("");
}

let marks;

// GSAP'tan bağımsız: grafik çizilir (lejant ve tablo index.html'de statik). Dar ekranda tablo açık gelir.
export function prepare({ mobile }) {
  const section = document.querySelector("#s8");
  const svg = section.querySelector(".proof__svg");
  drawAxes(svg);
  buildTable(section);
  section.querySelectorAll("[data-count]").forEach((node) => setCounter(node, Number(node.dataset.count)));
  marks = drawPoints(svg, section.querySelector(".proof__tip"));
  if (mobile && window.matchMedia("(max-width: 640px)").matches) section.querySelector(".proof__table").open = true;
}

export function init({ gsap, reduced }) {
  const section = document.querySelector("#s8");
  const svg = section.querySelector(".proof__svg");
  const counters = [...section.querySelectorAll("[data-count]")];
  const texts = section.querySelectorAll("[data-anim]");

  if (reduced) {
    gsap.set(texts, { autoAlpha: 1 });
    return;
  }

  texts.forEach((t) => gsap.from(t, { y: 28, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }));
  const tl = gsap.timeline({ scrollTrigger: { trigger: svg, start: "top 75%" } });
  marks.forEach((m, i) => {
    const base = sy(Y.min);
    tl.from(m.dot, { attr: { cy: base }, duration: 1, ease: "power3.out" }, i * 0.12)
      .from(m.range, { scaleY: 0, transformOrigin: "50% 50%", autoAlpha: 0, duration: 0.6 }, 0.6 + i * 0.12)
      .from(m.label, { autoAlpha: 0, duration: 0.5 }, 0.8 + i * 0.12);
  });
  counters.forEach((node) => {
    const obj = { v: 0 };
    setCounter(node, 0);
    gsap.to(obj, {
      v: Number(node.dataset.count),
      duration: 1.6,
      ease: "power2.out",
      onUpdate: () => setCounter(node, obj.v),
      scrollTrigger: { trigger: node, start: "top 88%" },
    });
  });
}
