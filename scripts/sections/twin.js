// 5. Dijital ikiz: yandaki adımlar ekranın ortasından geçtikçe sahneye katman eklenir (konum, hava, fiyat, bitki).
// Altında sezon şeridi: bir buğday sırası; her başak sezonda kendi tarihini temsil eder (solda fide, sağda olgun),
// kaydırma o tarihi geçince belirir. Sabitleme yok; sahne CSS sticky ile yanda durur.

import { stickyStage } from "./_util.js";

const NS = "http://www.w3.org/2000/svg";
// Şematik saatlik fiyat profili (0–1, birimsiz): sahnede "Şematik gün" etiketiyle gösterilir, veri değildir.
const PRICE_SHAPE = [0.55, 0.5, 0.46, 0.44, 0.45, 0.5, 0.62, 0.78, 0.74, 0.6, 0.48, 0.4, 0.38, 0.4, 0.46, 0.56, 0.7, 0.88, 1, 0.96, 0.86, 0.76, 0.66, 0.6];
const FIELD = "M150 190 L640 150 L690 610 L190 660 Z";

function svgEl(name, attrs) {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function buildStage(section) {
  const svg = section.querySelector(".twin__svg");
  const defs = svg.insertBefore(svgEl("defs", {}), svg.firstChild);
  const clip = defs.appendChild(svgEl("clipPath", { id: "twinField" }));
  clip.appendChild(svgEl("path", { d: FIELD }));

  const strips = section.querySelector(".twin__strips");
  strips.setAttribute("clip-path", "url(#twinField)");
  const greens = ["#7fb35a", "#9ccc6f", "#6fa14b", "#a9d47d", "#86b960", "#9fcd72", "#74a850", "#b2da87"];
  greens.forEach((fill, i) => strips.appendChild(svgEl("rect", { x: 100, y: 150 + i * 64, width: 640, height: 40, fill, opacity: 0.8, transform: "rotate(-4.6 420 400)" })));

  const rows = section.querySelector(".twin__rows");
  rows.setAttribute("clip-path", "url(#twinField)");
  for (let i = 0; i < 8; i += 1) {
    rows.appendChild(svgEl("rect", { x: 100, y: 190 + i * 64, width: 640, height: 12, rx: 2, transform: "rotate(-4.6 420 400)" }));
  }

  const bars = section.querySelector(".twin__bars");
  PRICE_SHAPE.forEach((v) => {
    const bar = document.createElement("span");
    bar.style.height = `${Math.round(v * 100)}%`;
    bars.appendChild(bar);
  });
}

function setLayer(section, name, on) {
  section.querySelectorAll(`.twin__layer[data-layer="${name}"]`).forEach((n) => n.classList.toggle("is-on", on));
}

const EAR_AT = 0.6; // çiçeklenme: başak görünür
const RIPE_AT = 0.85; // olgunluk: renk sararır

// Buğday sırası: N başak, her biri sezonun bir anı. Boy o anın gelişimine göre (şematik evreler, değer taşımaz).
function buildRow(section) {
  const row = section.querySelector(".season__row");
  const n = window.matchMedia("(max-width: 640px)").matches ? 14 : 28;
  row.innerHTML = "";
  for (let i = 0; i < n; i += 1) {
    const at = (i + 0.5) / n;
    const stalk = document.createElementNS(NS, "svg");
    stalk.setAttribute("viewBox", "0 0 40 120");
    stalk.setAttribute("class", `stalk${at >= EAR_AT ? " has-ear" : ""}${at >= RIPE_AT ? " is-ripe" : ""}`);
    stalk.dataset.at = at.toFixed(4);
    stalk.style.left = `${(at * 100).toFixed(2)}%`;
    stalk.style.setProperty("--h", (0.22 + 0.78 * Math.min(at / RIPE_AT, 1)).toFixed(3));
    stalk.innerHTML =
      '<path class="stem" d="M20 120 C20 92 21 62 20 30"/>' +
      '<path class="leaf" d="M20 96 C10 88 6 78 4 66 C14 70 19 80 20 96 Z"/>' +
      '<path class="leaf" d="M20 78 C30 70 34 60 36 48 C26 52 21 62 20 78 Z"/>' +
      '<ellipse class="ear" cx="20" cy="18" rx="6" ry="15"/>';
    row.appendChild(stalk);
  }
}

function renderSeason(section, p) {
  section.querySelector(".season__fill").style.transform = `scaleX(${p})`;
  section.querySelectorAll(".season__stages li").forEach((li) => li.classList.toggle("is-on", p >= Number(li.dataset.at) - 0.001));
  section.querySelectorAll(".stalk").forEach((s) => s.classList.toggle("is-on", p >= Number(s.dataset.at)));
  section.querySelector(".season__outputs").classList.toggle("is-on", p >= 0.98);
}

// GSAP'tan bağımsız: sahne çizilir, tüm katmanlar ve sezonun sonu görünür.
export function prepare() {
  const section = document.querySelector("#s5");
  buildStage(section);
  buildRow(section);
  section.querySelectorAll(".twin-step").forEach((s) => setLayer(section, s.dataset.layer, true));
  renderSeason(section, 1);
}

export function init({ gsap, ScrollTrigger, reduced, touch }) {
  const section = document.querySelector("#s5");
  const steps = [...section.querySelectorAll(".twin-step")];
  const texts = section.querySelectorAll("[data-anim]");

  if (reduced) {
    gsap.set(texts, { autoAlpha: 1 });
    steps.forEach((s) => {
      s.classList.add("is-active");
      setLayer(section, s.dataset.layer, true);
    });
    renderSeason(section, 1);
    return;
  }

  steps.forEach((s) => setLayer(section, s.dataset.layer, false));
  texts.forEach((t) =>
    gsap.from(t, { y: 28, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }),
  );
  steps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: "top 62%",
      end: "bottom 38%",
      onToggle: (self) => step.classList.toggle("is-active", self.isActive),
      onEnter: () => setLayer(section, step.dataset.layer, true),
      onLeaveBack: () => setLayer(section, step.dataset.layer, false),
    });
  });

  const seasonBox = section.querySelector(".season");
  const season = { p: 0 };
  renderSeason(section, 0);
  // Olgunluğa (0.85) kadar sabitlenir; olgunluktan hasata (0.85 -> 1) geçerken sayfa aşağı kaymaya başlar.
  // Dokunmatikte pin yok (bkz. stickyStage).
  const pinTrigger = ScrollTrigger.create(
    touch
      ? stickyStage(ScrollTrigger, seasonBox, (vh) => vh * 0.9)
      : {
          trigger: seasonBox,
          start: "center center",
          end: () => `+=${Math.round(window.innerHeight * 0.9)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
  );
  gsap
    .timeline({
      defaults: { ease: "none" },
      onUpdate: () => renderSeason(section, season.p),
      scrollTrigger: {
        start: () => pinTrigger.start,
        end: () => pinTrigger.end + Math.round(window.innerHeight * 0.3),
        scrub: touch ? true : 0.6,
        invalidateOnRefresh: true,
      },
    })
    .to(season, { p: RIPE_AT, duration: 0.9 })
    .to(season, { p: 1, duration: 0.3 });
}
