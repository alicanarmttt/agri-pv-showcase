// 10. Kapanış: fotoğraf kaydırdıkça hafifçe yakınlaşır, çağrı metni sırayla belirir. Sabitleme yok.

export function init({ gsap, reduced }) {
  const section = document.querySelector("#s10");
  const items = section.querySelectorAll("[data-anim]");

  if (reduced) {
    gsap.set(items, { autoAlpha: 1 });
    return;
  }

  gsap.from(items, {
    y: 30,
    autoAlpha: 0,
    duration: 1,
    stagger: 0.12,
    ease: "power3.out",
    scrollTrigger: { trigger: section, start: "top 60%" },
  });
  gsap.fromTo(
    section.querySelector(".photo"),
    { scale: 1.12 },
    { scale: 1, ease: "none", scrollTrigger: { trigger: section, start: "top bottom", end: "bottom bottom", scrub: true } },
  );
}
