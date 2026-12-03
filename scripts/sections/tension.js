// 2. Gerilim: büyük metin kaydırdıkça kelime kelime koyulaşır. Bölünmüş sahne (tarla | santral) ekranın ortasına
// gelince sabitlenir; kaydırma iki yarıyı yanlara açar, alttaki Agri-PV görününce sayfa akmaya devam eder.
import { splitWords, stickyStage } from "./_util.js";

export function init({ gsap, ScrollTrigger, reduced, touch }) {
  const section = document.querySelector("#s2");
  const text = section.querySelector(".tension__text");
  const words = splitWords(text).filter((w) => w.classList.contains("word"));
  const left = section.querySelector(".split__left");
  const right = section.querySelector(".split__right");
  const seam = section.querySelector(".split__seam");
  const tags = section.querySelectorAll(".split__tag--left, .split__tag--right");
  const final = section.querySelector(".split__tag--final");

  if (reduced) {
    gsap.set(words, { color: "#121317" });
    gsap.set(final, { opacity: 1 });
    return;
  }

  gsap.to(words, {
    color: "#121317",
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: text, start: "top 80%", end: "bottom 45%", scrub: true },
  });

  const stage = section.querySelector(".split");
  // Masaüstü: ScrollTrigger pin. Dokunmatik: CSS sticky ve parmağı gecikmesiz izleyen scrub.
  const scrollTrigger = touch
    ? { ...stickyStage(ScrollTrigger, stage, (vh) => vh * 0.9), scrub: true }
    : { trigger: stage, start: "center center", end: "+=110%", pin: true, scrub: 0.6, anticipatePin: 1 };
  const split = gsap.timeline({ scrollTrigger, defaults: { ease: "none" } });
  // Başta kısa bir duruş: iki ayrı dünya tam görünür; sonra yarılar yanlara açılır, en sonda Agri-PV etiketi.
  split
    // Yarı dışarı kayar, içindeki fotoğraf ters yönde aynı miktarda kayar: fotoğraf yerinde durur, kenar açılır.
    // clip-path animasyonu her karede yeniden boyardı; transform'u ekran kartı yapar.
    .to(left, { xPercent: -50, duration: 0.6 }, 0.2)
    .to(left.querySelector(".photo"), { xPercent: 50, duration: 0.6 }, 0.2)
    .to(right, { xPercent: 50, duration: 0.6 }, 0.2)
    .to(right.querySelector(".photo"), { xPercent: -50, duration: 0.6 }, 0.2)
    .to(seam, { autoAlpha: 0, duration: 0.2 }, 0.2)
    .to(tags, { autoAlpha: 0, duration: 0.2 }, 0.2)
    .fromTo(final, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.15 }, 0.8)
    .to({}, { duration: 0.15 });
}
