// 7. İki dünya: iki büyük kart soldan ve sağdan gelir; altında yedi senaryo hapı sırayla belirir. Sabitleme yok.

export function init({ gsap, reduced }) {
  const section = document.querySelector("#s7");
  const texts = section.querySelectorAll("[data-anim]");
  const left = section.querySelector(".world--agri");
  const right = section.querySelector(".world--pv");
  const pills = section.querySelectorAll(".pill");

  if (reduced) {
    gsap.set(texts, { autoAlpha: 1 });
    return;
  }

  texts.forEach((t) => gsap.from(t, { y: 28, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }));
  const cards = { trigger: section.querySelector(".worlds__cards"), start: "top 85%", end: "top 35%", scrub: 0.6 };
  gsap.fromTo(left, { xPercent: -14, autoAlpha: 0.2 }, { xPercent: 0, autoAlpha: 1, ease: "none", scrollTrigger: cards });
  gsap.fromTo(right, { xPercent: 14, autoAlpha: 0.2 }, { xPercent: 0, autoAlpha: 1, ease: "none", scrollTrigger: cards });
  gsap.from(pills, {
    y: 16,
    autoAlpha: 0,
    duration: 0.5,
    stagger: 0.07,
    ease: "power2.out",
    scrollTrigger: { trigger: section.querySelector(".pills"), start: "top 90%" },
  });
}
