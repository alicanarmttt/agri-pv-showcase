// 3. Avrupa: harita satır içine yüklenir; her kural kartı ekranın ortasına gelince kendi ülkesi haritada yanar.
// Sabitleme yok: harita CSS sticky ile yanda kalır, kartlar normal akışta geçer. Mobilde harita üstte, kartlar altta.
import { show } from "./_util.js";

async function loadMap(holder) {
  const res = await fetch(holder.dataset.src);
  if (!res.ok) throw new Error(`harita yüklenemedi: ${res.status}`);
  holder.innerHTML = await res.text();
  holder.querySelector("svg")?.setAttribute("aria-hidden", "true");
}

function setCountry(map, code, on) {
  map.querySelector(`#c-${code}`)?.classList.toggle("is-on", on);
}

// GSAP'tan bağımsız: harita yüklenir; animasyon olmazsa bile dört ülke işaretli görünür.
export async function prepare() {
  const holder = document.querySelector("#s3 .europe__map");
  await loadMap(holder);
  document.querySelectorAll("#s3 .rule-card").forEach((card) => setCountry(holder, card.dataset.country, true));
}

export function init({ gsap, ScrollTrigger, reduced }) {
  const section = document.querySelector("#s3");
  const holder = section.querySelector(".europe__map");
  const cards = [...section.querySelectorAll(".rule-card")];
  const texts = section.querySelectorAll("[data-anim]");

  if (reduced) {
    show(gsap, texts);
    cards.forEach((card) => {
      card.classList.add("is-active");
      setCountry(holder, card.dataset.country, true);
    });
    return;
  }

  cards.forEach((card) => setCountry(holder, card.dataset.country, false));
  texts.forEach((el) =>
    gsap.from(el, { y: 28, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%" } }),
  );

  // Kart ekranın ortasından geçtiği sürece etkin; ülke ilk kez yandıktan sonra yanık kalır.
  cards.forEach((card) => {
    gsap.from(card, { y: 40, autoAlpha: 0, duration: 0.8, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 88%" } });
    ScrollTrigger.create({
      trigger: card,
      start: "top 62%",
      end: "bottom 38%",
      onToggle: (self) => card.classList.toggle("is-active", self.isActive),
      onEnter: () => setCountry(holder, card.dataset.country, true),
      onLeaveBack: () => setCountry(holder, card.dataset.country, false),
    });
  });

  gsap.from(holder.querySelectorAll(".country"), {
    autoAlpha: 0,
    duration: 0.6,
    stagger: { each: 0.008, from: "random" },
    scrollTrigger: { trigger: holder, start: "top 80%" },
  });
}
