// 9. Çalışan ürün: gerçek ekran görüntüleri tarayıcı çerçevesinde. Masaüstünde bölüm sabitlenir ve dikey kaydırma
// galeriyi yatay kaydırır; 1024 px altında sabitleme yok, galeri parmakla yana kaydırılır (CSS scroll-snap).

export function init({ gsap, reduced, mobile }) {
  const section = document.querySelector("#s9");
  const viewport = section.querySelector(".gallery__viewport");
  const track = section.querySelector(".gallery__track");
  const texts = section.querySelectorAll("[data-anim]");

  if (reduced || mobile) {
    gsap.set(texts, { autoAlpha: 1 });
    section.classList.add("is-swipe");
    return;
  }

  texts.forEach((t) => gsap.from(t, { y: 24, autoAlpha: 0, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: t, start: "top 85%" } }));
  const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
  gsap.to(track, {
    x: () => -distance(),
    ease: "none",
    scrollTrigger: {
      trigger: section,
      start: "top top",
      end: () => `+=${distance()}`,
      pin: true,
      scrub: 0.6,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });
}
