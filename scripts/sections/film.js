import { lang } from "../i18n.js";

// 1b. Teknik tanıtım videosu: aktif dile (TR/EN/DE) göre video ve kapak seçimi,
// Hero butonundan açılan video modalı + tıklayınca başlayan sayfa içi oynatıcı.
const MEDIA = {
  tr: { src: "./agri-pv-optimizer-github.mp4", poster: "./assets/video-poster.jpg" },
  en: { src: "./agri-pv-optimizer-github-en.mp4", poster: "./assets/video-poster-en.jpg" },
  de: { src: "./agri-pv-optimizer-github-de.mp4", poster: "./assets/video-poster-de.jpg" },
};

function applyVideoLang(videoEl, cfg) {
  if (!videoEl || !cfg) return;
  videoEl.poster = cfg.poster;
  const source = videoEl.querySelector("source");
  if (source) source.src = cfg.src;
  else videoEl.src = cfg.src;
  videoEl.load();
}

export function prepare() {
  const modal = document.querySelector(".video-modal");
  const modalVideo = modal?.querySelector("video");
  const closeBtn = modal?.querySelector(".video-modal__close");
  const inlineVideo = document.querySelector(".film__video");
  const inlineCover = document.querySelector("[data-play-inline]");
  const triggers = document.querySelectorAll("[data-open-video]");

  const activeMedia = MEDIA[lang] || MEDIA.tr;
  if (lang !== "tr") {
    applyVideoLang(inlineVideo, activeMedia);
    applyVideoLang(modalVideo, activeMedia);
  }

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
