// 1. Açılış: başlık kelime kelime girer, arka plan kaydırdıkça yavaşça yakınlaşır, güneş yay üzerinde ilerler.
import { splitWords, show } from "./_util.js";

export function init({ gsap, reduced }) {
  const section = document.querySelector("#s1");
  const title = section.querySelector(".hero__title");
  const items = section.querySelectorAll("[data-anim]");
  const words = splitWords(title);

  if (reduced) {
    show(gsap, items);
    return;
  }

  gsap.set(items, { autoAlpha: 1 });
  const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
  intro
    .from(section.querySelector(".photo"), { scale: 1.12, duration: 2.4, ease: "power2.out" }, 0)
    .from(section.querySelector(".eyebrow"), { y: 16, autoAlpha: 0, duration: 0.8 }, 0.2)
    .from(words, { yPercent: 60, autoAlpha: 0, duration: 1, stagger: 0.08 }, 0.3)
    .from(section.querySelector(".hero__lead"), { y: 20, autoAlpha: 0, duration: 0.9 }, 0.8)
    .from(section.querySelector(".hero__actions"), { y: 20, autoAlpha: 0, duration: 0.9 }, 1)
    .from(section.querySelector(".hero__arc"), { strokeDashoffset: 400, autoAlpha: 0, duration: 2 }, 0.4)
    .from(section.querySelector(".hero__sun"), { scale: 0, transformOrigin: "50% 50%", duration: 1.2 }, 1.1);

  // Kaydırma: fotoğraf yakınlaşır, içerik hafifçe yükselip söner, güneş yay boyunca batıya kayar.
  const scrub = { trigger: section, start: "top top", end: "bottom top", scrub: true };
  gsap.to(section.querySelector(".photo"), { scale: 1.14, yPercent: 6, ease: "none", scrollTrigger: scrub });
  gsap.to(section.querySelector(".hero__content"), { yPercent: -18, autoAlpha: 0.2, ease: "none", scrollTrigger: scrub });
  gsap.to(section.querySelector(".hero__sun"), { attr: { cx: 1270, cy: 530 }, ease: "none", scrollTrigger: scrub });
}
