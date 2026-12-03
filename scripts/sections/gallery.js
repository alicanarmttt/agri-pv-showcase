import { t } from "../i18n.js";

// 9. Yazılımın içinden: gerçek ekran görüntüleri tarayıcı çerçevesinde, tıklanınca büyür. Çok ekranlı kartlarda (ör. Analiz)
// modal içinde küçük önizleme şeridi + ileri/geri ve klavye ok tuşlarıyla geçiş açılır. Masaüstünde bölüm sabitlenir ve dikey
// kaydırma galeriyi yatay kaydırır; 1024 px altında sabitleme yok, galeri parmakla yana kaydırılır (CSS scroll-snap).

function slidesOf(frame) {
  const raw = frame.dataset.slides;
  const fallbackTitle = frame.closest(".shot")?.querySelector("h3")?.textContent || "";
  if (!raw) {
    const img = frame.querySelector("img");
    return [{ src: img.currentSrc || img.src, alt: img.alt, label: fallbackTitle }];
  }
  return raw
    .split(",")
    .map((entry) => {
      const [src, key] = entry.split("|").map((s) => s.trim());
      const label = key ? t(key, {}, fallbackTitle) : fallbackTitle;
      return { src, alt: label, label };
    })
    .filter((s) => s.src);
}

// GSAP'tan bağımsız: ekran görüntüleri tıklanınca büyütülür (uzun sayfalar kaydırılabilir; çok ekranlı kartlarda geçişli modal).
export function prepare() {
  const dialog = document.querySelector(".lightbox");
  if (!dialog || typeof dialog.showModal !== "function") return;

  const body = dialog.querySelector(".lightbox__body");
  const big = body.querySelector("img");
  const caption = dialog.querySelector(".lightbox__caption");
  const counter = dialog.querySelector(".lightbox__counter");
  const prevBtn = dialog.querySelector(".lightbox__nav--prev");
  const nextBtn = dialog.querySelector(".lightbox__nav--next");
  const thumbs = dialog.querySelector(".lightbox__thumbs");

  let activeSlides = [];
  let activeTitle = "";
  let index = 0;

  const showSlide = (i) => {
    if (!activeSlides.length) return;
    index = (i + activeSlides.length) % activeSlides.length;
    const item = activeSlides[index];
    const multi = activeSlides.length > 1;
    big.src = item.src;
    big.alt = item.alt;
    caption.textContent = multi && item.label && item.label !== activeTitle ? `${activeTitle} · ${item.label}` : item.label || activeTitle;
    counter.textContent = multi ? `${index + 1} / ${activeSlides.length}` : "";
    body.scrollTop = 0;
    thumbs.querySelectorAll(".lightbox__thumb").forEach((btn, idx) => {
      const on = idx === index;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-selected", String(on));
    });
  };

  const renderThumbs = () => {
    const multi = activeSlides.length > 1;
    dialog.classList.toggle("is-multi", multi);
    prevBtn.hidden = !multi;
    nextBtn.hidden = !multi;
    counter.hidden = !multi;
    thumbs.hidden = !multi;
    thumbs.innerHTML = "";
    if (!multi) return;
    activeSlides.forEach((item, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = "lightbox__thumb";
      btn.setAttribute("aria-selected", String(idx === index));
      const thumbImg = document.createElement("img");
      thumbImg.src = item.src;
      thumbImg.alt = "";
      thumbImg.loading = "eager";
      const label = document.createElement("span");
      label.textContent = item.label;
      btn.append(thumbImg, label);
      btn.addEventListener("click", () => showSlide(idx));
      thumbs.appendChild(btn);
    });
  };

  prevBtn.addEventListener("click", () => showSlide(index - 1));
  nextBtn.addEventListener("click", () => showSlide(index + 1));
  dialog.addEventListener("keydown", (e) => {
    if (activeSlides.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      showSlide(index - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      showSlide(index + 1);
    }
  });

  document.querySelectorAll("#s9 .shot__frame").forEach((frame) => {
    const img = frame.querySelector("img");
    frame.setAttribute("role", "button");
    frame.setAttribute("tabindex", "0");
    frame.setAttribute("aria-label", t("js.gallery.enlarge", { alt: img.alt }, `Büyüt: ${img.alt}`));
    const open = () => {
      activeSlides = slidesOf(frame);
      activeTitle = frame.closest(".shot").querySelector("h3")?.textContent || "";
      index = 0;
      renderThumbs();
      showSlide(0);
      dialog.showModal();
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
