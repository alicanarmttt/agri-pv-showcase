import { t } from "../i18n.js";

// 9. Yazılımın içinden: gerçek ekran görüntüleri tarayıcı çerçevesinde, tıklanınca büyür. Masaüstünde bölüm sabitlenir ve dikey kaydırma
// galeriyi yatay kaydırır; 1024 px altında sabitleme yok, galeri parmakla yana kaydırılır (CSS scroll-snap).

// GSAP'tan bağımsız: ekran görüntüleri tıklanınca büyütülür (uzun sayfalar kaydırılabilir).
export function prepare() {
  const dialog = document.querySelector(".lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;
  const big = dialog.querySelector("img");
  const caption = dialog.querySelector(".lightbox__caption");
  document.querySelectorAll("#s9 .shot__frame").forEach((frame) => {
    const img = frame.querySelector("img");
    frame.setAttribute("role", "button");
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("aria-label", t("js.gallery.enlarge", { alt: img.alt }, `Büyüt: ${img.alt}`));
    const open = () => {
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      caption.textContent = frame.closest(".shot").querySelector("h3")?.textContent || "";
      dialog.showModal();
      dialog.querySelector(".lightbox__body").scrollTop = 0;
      window.__lenis?.stop();
    };
    frame.addEventListener("click", open);
    frame.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        open();
      }
    });
  });
  dialog.querySelector(".lightbox__close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
  dialog.addEventListener("close", () => window.__lenis?.start());
}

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
