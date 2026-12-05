// 1b. Teknik tanıtım videosu: Hero butonundan açılan video modalı + tıklayınca başlayan sayfa içi oynatıcı.

export function prepare() {
  const modal = document.querySelector(".video-modal");
  const modalVideo = modal?.querySelector("video");
  const closeBtn = modal?.querySelector(".video-modal__close");
  const inlineVideo = document.querySelector(".film__video");
  const inlineCover = document.querySelector("[data-play-inline]");
  const triggers = document.querySelectorAll("[data-open-video]");

  // Sayfa içi video: kapağın herhangi bir yerine (özellikle play butonuna) tıklayınca başlar ve kontroller açılır.
  if (inlineVideo && inlineCover) {
    inlineCover.addEventListener("click", () => {
      inlineCover.hidden = true;
      inlineVideo.controls = true;
      inlineVideo.play().catch(() => {});
    });
    inlineVideo.addEventListener("ended", () => {
      inlineVideo.controls = false;
      inlineVideo.load();
      inlineCover.hidden = false;
    });
  }

  if (!modal || !modalVideo || typeof modal.showModal !== "function") return;

  const openModal = () => {
    if (inlineVideo && !inlineVideo.paused) inlineVideo.pause();
    modal.showModal();
    window.__lenis?.stop?.();
    modalVideo.play().catch(() => {});
  };

  const closeModal = () => {
    modalVideo.pause();
    if (modal.open) modal.close();
  };

  triggers.forEach((btn) => btn.addEventListener("click", openModal));
  closeBtn?.addEventListener("click", closeModal);

  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeModal();
  });

  modal.addEventListener("close", () => {
    modalVideo.pause();
    window.__lenis?.start?.();
  });

  inlineVideo?.addEventListener("play", () => {
    if (modal.open) closeModal();
  });
}

export function init({ gsap, reduced }) {
  const section = document.querySelector("#s-video");
  if (!section || reduced || !gsap) return;
  const targets = section.querySelectorAll("[data-anim]");
  if (!targets.length) return;
  gsap.from(targets, {
    y: 26,
    opacity: 0,
    duration: 0.7,
    stagger: 0.1,
    ease: "power3.out",
    scrollTrigger: { trigger: section, start: "top 82%", once: true },
  });
}
