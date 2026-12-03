// 4. Dönüm noktası: tam ekran fotoğraf; köşedeki veri kartında yandan panel sırası. Kart ekrandayken paneller "güneşe dik"
// ve "ışığa paralel" konumlar arasında, her birinde bekleyerek döner; düğmeye basınca o konumda kalır. Sabitleme yok.
// Gölge geometrisi basit ışın izdüşümüdür (güneş yüksekliği SUN_ELEV); şematik bir sahnedir.

const NS = "http://www.w3.org/2000/svg";
const SUN_ELEV = 35; // derece, şematik
const GROUND_Y = 470;
const PIVOT_Y = 300;
const HALF_LEN = 110;
const ROWS_X = [250, 550, 850];
const ANGLE_SUN = 90 - SUN_ELEV; // panel yüzü güneşe dik
const ANGLE_LIGHT = -SUN_ELEV; // panel ışınlara paralel (en az gölge)
const CROP_SHADE = [111, 143, 74];
const CROP_LIT = [140, 197, 107];

const rad = (deg) => (deg * Math.PI) / 180;
const el = (name, attrs) => {
  const node = document.createElementNS(NS, name);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
};

// Panel uçlarının ışın yönünde zemine izdüşümü: [solX, sağX].
function shadowSpan(cx, angle) {
  const dx = Math.cos(rad(angle)) * HALF_LEN;
  const dy = Math.sin(rad(angle)) * HALF_LEN;
  const cosE = Math.cos(rad(SUN_ELEV));
  const sinE = Math.sin(rad(SUN_ELEV));
  const hit = (px, py) => px - cosE * ((GROUND_Y - py) / sinE);
  const a = hit(cx - dx, PIVOT_Y - dy);
  const b = hit(cx + dx, PIVOT_Y + dy);
  return [Math.min(a, b), Math.max(a, b)];
}

function buildScene(svg) {
  const crop = svg.querySelector(".turn__crop");
  const shadows = svg.querySelector(".turn__shadows");
  const rows = svg.querySelector(".turn__rows");
  const rays = svg.querySelector(".turn__rays");
  // Bitki önce, gölge üstte: gölge bitkiyi koyulaştırır.
  svg.insertBefore(crop, shadows);

  let seed = 7;
  const rand = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  for (let x = 12; x < 1200; x += 13) {
    const h = 24 + rand() * 18;
    crop.appendChild(el("path", { d: `M${x} ${GROUND_Y + 4} q ${1 + rand() * 3} ${-h / 2} ${rand() * 4 - 1} ${-h}` }));
  }

  const cosE = Math.cos(rad(SUN_ELEV));
  const sinE = Math.sin(rad(SUN_ELEV));
  for (let gx = 80; gx < 1200; gx += 150) {
    const t = GROUND_Y / sinE;
    rays.appendChild(el("line", { x1: gx, y1: GROUND_Y, x2: gx + cosE * t, y2: 0 }));
  }

  const shadowNodes = ROWS_X.map(() => shadows.appendChild(el("rect", { y: GROUND_Y - 50, height: 180, rx: 2 })));
  const panelNodes = ROWS_X.map((x) => {
    const g = el("g", {});
    g.appendChild(el("rect", { class: "turn__post", x: x - 4, y: PIVOT_Y, width: 8, height: GROUND_Y - PIVOT_Y }));
    g.appendChild(el("rect", { class: "turn__panel", x: x - HALF_LEN, y: PIVOT_Y - 6, width: HALF_LEN * 2, height: 12, rx: 3 }));
    g.appendChild(el("circle", { class: "turn__pivot", cx: x, cy: PIVOT_Y, r: 7 }));
    rows.appendChild(g);
    return g.querySelector(".turn__panel");
  });
  return { crop, rays, shadowNodes, panelNodes };
}

function render(scene, p, states) {
  const angle = ANGLE_SUN + (ANGLE_LIGHT - ANGLE_SUN) * p;
  ROWS_X.forEach((x, i) => {
    scene.panelNodes[i].setAttribute("transform", `rotate(${angle.toFixed(2)} ${x} ${PIVOT_Y})`);
    const [a, b] = shadowSpan(x, angle);
    scene.shadowNodes[i].setAttribute("x", a.toFixed(1));
    scene.shadowNodes[i].setAttribute("width", Math.max(b - a, 2).toFixed(1));
  });
  const mix = CROP_SHADE.map((c, k) => Math.round(c + (CROP_LIT[k] - c) * p));
  scene.crop.setAttribute("stroke", `rgb(${mix.join(",")})`);
  scene.rays.style.opacity = (0.12 + 0.4 * p).toFixed(3);
  states.sun.classList.toggle("is-on", p < 0.5);
  states.crop.classList.toggle("is-on", p >= 0.5);
}

let scene;
let states;
const state = { p: 1 };
// Düğmeye basınca: GSAP yoksa anında çizilir; init yumuşak geçişle değiştirir.
let select = (p) => {
  state.p = p;
  render(scene, p, states);
};

// GSAP'tan bağımsız: sahne kurulur ve son hâli (ışık bırak) çizilir.
export function prepare() {
  const section = document.querySelector("#s4");
  scene = buildScene(section.querySelector(".turn__svg"));
  states = {
    sun: section.querySelector(".turn__state--sun"),
    crop: section.querySelector(".turn__state--crop"),
  };
  render(scene, 1, states);
  states.sun.addEventListener("click", () => select(0));
  states.crop.addEventListener("click", () => select(1));
}

export function init({ gsap, ScrollTrigger, reduced }) {
  const section = document.querySelector("#s4");

  const texts = section.querySelectorAll("[data-anim]");

  if (reduced) {
    gsap.set(texts, { autoAlpha: 1 });
    return;
  }

  // Fotoğraf hafifçe kayar (derinlik), başlık ve kart sırayla gelir.
  gsap.fromTo(section.querySelector(".photo"), { yPercent: -6, scale: 1.1 }, { yPercent: 6, scale: 1.1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom top", scrub: true } });
  gsap.from(section.querySelector(".turn__card"), { y: 40, autoAlpha: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: section, start: "top 50%" } });
  texts.forEach((t) =>
    gsap.from(t, { y: 28, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }),
  );
  const draw = () => render(scene, state.p, states);
  state.p = 0;
  draw();
  // Her tween için yeni nesne: GSAP zaman çizelgesi verilen ayar nesnesine kendini yazar (parent); paylaşılırsa düğme
  // tween'i durdurulmuş döngüye eklenir ve hiç oynamaz.
  const move = (p, duration = 1.6) => ({ p, duration, ease: "power1.inOut", onUpdate: draw });
  const loop = gsap
    .timeline({ paused: true, repeat: -1 })
    .to(state, move(1), 2.2) // güneşe dik: 2,2 sn bekler
    .to(state, move(0), "+=3"); // ışık bırak: 3 sn bekler
  let picked = false;
  select = (p) => {
    picked = true; // ziyaretçi seçti: otomatik dönüş durur
    loop.kill();
    gsap.to(state, { ...move(p, 0.9), overwrite: true });
  };
  ScrollTrigger.create({
    trigger: section.querySelector(".turn__card"),
    start: "center 75%",
    end: "center 15%",
    onToggle: (self) => {
      if (!picked) self.isActive ? loop.play() : loop.pause();
    },
  });
}
