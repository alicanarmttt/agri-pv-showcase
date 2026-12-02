// 6. Karar üçgeni: bitki, ışık ve fiyat köşeleri. Her saat için karar noktası ağırlıkların ağırlık merkezine kayar,
// panel simgesi açıya döner, gerekçe satırı değişir. Masaüstünde sahne sabitlenir (pin) ve kaydırma = saat;
// 1024 px altında sabitleme yok, sahne görünürken gün kendiliğinden oynar. Veri: assets/data/karar-gunu.json.

import { t as tr } from "../i18n.js";

const V = { bitki: [300, 48], isik: [52, 486], fiyat: [548, 486] };
const CENTER = [300, 340];
const SHRINK = 0.82; // nokta köşe dairelerine değmesin

function pointFor(h) {
  const sum = h.bitki + h.isik + h.fiyat || 1;
  const x = (h.bitki * V.bitki[0] + h.isik * V.isik[0] + h.fiyat * V.fiyat[0]) / sum;
  const y = (h.bitki * V.bitki[1] + h.isik * V.isik[1] + h.fiyat * V.fiyat[1]) / sum;
  return [CENTER[0] + (x - CENTER[0]) * SHRINK, CENTER[1] + (y - CENTER[1]) * SHRINK];
}

const lerp = (a, b, t) => a + (b - a) * t;

function makeRenderer(section, day) {
  const hours = day.saatler;
  const pts = hours.map(pointFor);
  const dot = section.querySelector(".triangle__dot");
  const panel = section.querySelector(".triangle__panel");
  const trail = section.querySelector(".triangle__trail");
  const hourEl = section.querySelector(".triangle__hour");
  const modeEl = section.querySelector(".triangle__mode");
  const reasonEl = section.querySelector(".triangle__reason");
  const ticks = section.querySelector(".triangle__ticks");
  const vertices = {
    bitki: section.querySelector(".triangle__vertex--leaf"),
    isik: section.querySelector(".triangle__vertex--sun"),
    fiyat: section.querySelector(".triangle__vertex--panel"),
  };
  ticks.innerHTML = hours.map((h) => `<span title="${h.saat}"></span>`).join("");
  const tickEls = [...ticks.children];
  let shown = -1;

  return (t) => {
    const i = Math.min(Math.floor(t), hours.length - 1);
    const j = Math.min(i + 1, hours.length - 1);
    const f = t - i;
    const x = lerp(pts[i][0], pts[j][0], f);
    const y = lerp(pts[i][1], pts[j][1], f);
    const angle = lerp(hours[i].aci, hours[j].aci, f);
    dot.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    panel.setAttribute("transform", `rotate(${angle.toFixed(1)})`);
    const path = pts.slice(0, i + 1).map((p) => p.join(" "));
    path.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
    trail.setAttribute("d", `M${path.join(" L")}`);

    const k = Math.round(t);
    if (k === shown) return;
    shown = k;
    const h = hours[k];
    hourEl.textContent = h.saat;
    modeEl.textContent = tr(`day.mode.${h.mod}`, {}, h.mod);
    modeEl.dataset.mode = h.mod; // CSS ve "Gece" denetimi dilden bağımsız Türkçe kodla çalışır
    reasonEl.textContent = tr(`day.reason.${h.saat}`, {}, h.gerekce);
    tickEls.forEach((el, n) => el.classList.toggle("is-on", n <= k));
    const lead = ["bitki", "isik", "fiyat"].reduce((a, b) => (h[b] > h[a] ? b : a));
    Object.entries(vertices).forEach(([key, node]) => node.classList.toggle("is-lead", key === lead && h.mod !== "Gece"));
  };
}

let day;
let render;

// GSAP'tan bağımsız: veri yüklenir, öğle saati çizilir.
export async function prepare() {
  const section = document.querySelector("#s6");
  const res = await fetch("./assets/data/karar-gunu.json");
  if (!res.ok) throw new Error(`karar günü yüklenemedi: ${res.status}`);
  day = await res.json();
  render = makeRenderer(section, day);
  section.querySelector(".triangle__tag").textContent = day.temsili
    ? tr("js.tri.tagRep")
    : tr("js.tri.tagRun");
  render(Math.max(0, day.saatler.findIndex((h) => h.saat === "12:00")));
}

export function init({ gsap, reduced, mobile }) {
  const section = document.querySelector("#s6");
  const last = day.saatler.length - 1;
  const texts = section.querySelectorAll("[data-anim]");

  if (reduced) {
    gsap.set(texts, { autoAlpha: 1 });
    return;
  }

  texts.forEach((t) => gsap.from(t, { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }));
  const state = { t: 0 };
  render(0);

  if (mobile) {
    gsap.to(state, {
      t: last,
      duration: last * 1.1,
      ease: "none",
      repeat: -1,
      repeatDelay: 1.8,
      onUpdate: () => render(state.t),
      scrollTrigger: { trigger: section, start: "top 70%", end: "bottom 20%", toggleActions: "play pause resume pause" },
    });
    return;
  }

  gsap.to(state, {
    t: last,
    ease: "none",
    onUpdate: () => render(state.t),
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${Math.round(window.innerHeight * 2.4)}`,
      pin: true,
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
}
