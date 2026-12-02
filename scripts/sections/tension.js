// 2. Gerilim: büyük metin kaydırdıkça kelime kelime koyulaşır; iki ayrı fotoğraf (tarla | santral) ortadan
// açılır ve altındaki panel altı tarla görünür. Sabitleme yok: animasyon bölüm geçerken akar.
import { splitWords } from "./_util.js";

export function init({ gsap, reduced }) {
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

  const split = gsap.timeline({
    scrollTrigger: { trigger: section.querySelector(".split"), start: "top 70%", end: "center 45%", scrub: 0.6 },
    defaults: { ease: "none" },
  });
  split
    .to(left, { clipPath: "inset(0% 100% 0% 0%)" }, 0.15)
    .to(right, { clipPath: "inset(0% 0% 0% 100%)" }, 0.15)
    .to(seam, { scaleY: 0, autoAlpha: 0, duration: 0.3 }, 0.15)
    .to(tags, { autoAlpha: 0, duration: 0.3 }, 0.15)
    .fromTo(final, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.3 }, 0.75);
}
