// Sayfanın giriş noktası: pürüzsüz kaydırma (Lenis), kaydırma animasyonları (GSAP ScrollTrigger),
// fotoğraf manifesti, menü teması ve bölüm modüllerinin başlatılması. Bir modül hata verirse diğerleri çalışır.
import { setupContact } from "./contact.js";

// Sırayla başlatılan bölüm modülleri (scripts/sections/<ad>.js, her biri init(ctx) dışa açar).
const SECTION_MODULES = ["hero", "tension", "europe", "turn", "twin", "triangle", "worlds", "proof", "gallery", "closing"];

const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = window.matchMedia("(max-width: 1023px)").matches;

// Animasyon kurulamazsa içerik görünür kalsın.
function revealAll() {
  root.classList.remove("js");
}

async function loadPhotos() {
  try {
    const res = await fetch("./assets/photos/manifest.json", { cache: "no-cache" });
    if (!res.ok) return;
    const { photos = [] } = await res.json();
    const available = new Set(photos);
    document.querySelectorAll(".photo[data-photo]").forEach((el) => {
      const id = el.dataset.photo;
      const name = mobile && available.has(`${id}-m`) ? `${id}-m` : id;
      if (!available.has(name)) return;
      const img = new Image();
      img.onload = () => {
        el.style.setProperty("--photo-url", `url("./assets/photos/${name}.webp")`);
        el.classList.add("is-loaded");
      };
      img.src = `./assets/photos/${name}.webp`;
    });
  } catch {
    /* manifest okunamazsa yer tutucular kalır */
  }
}

function setupSmoothScroll(gsap, ScrollTrigger) {
  if (reduced || typeof window.Lenis !== "function") return null;
  const lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  return lenis;
}

function setupAnchors(lenis) {
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (event) => {
      const target = document.querySelector(a.getAttribute("href"));
      if (!target) return;
      event.preventDefault();
      if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
    });
  });
}

// Menü, altındaki bölüm açık zeminliyse koyu yazıya geçer.
function setupNavTheme(ScrollTrigger) {
  const nav = document.querySelector(".nav");
  if (!nav) return;
  document.querySelectorAll("[data-nav]").forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: "top top+=36",
      end: "bottom top+=36",
      onToggle: (self) => {
        if (self.isActive) nav.classList.toggle("is-light", section.dataset.nav === "light");
      },
    });
  });
  ScrollTrigger.create({
    start: 80,
    end: "max",
    onToggle: (self) => nav.classList.toggle("is-scrolled", self.isActive),
  });
}

async function initSections(ctx) {
  for (const name of SECTION_MODULES) {
    try {
      const mod = await import(`./sections/${name}.js`);
      await mod.init(ctx);
    } catch (err) {
      console.warn(`[bölüm] ${name} başlatılamadı`, err);
      document.querySelectorAll(`[data-module="${name}"] [data-anim]`).forEach((el) => {
        el.style.visibility = "visible";
      });
    }
  }
}

async function main() {
  setupContact();
  loadPhotos();
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) {
    revealAll();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  const lenis = setupSmoothScroll(gsap, ScrollTrigger);
  setupAnchors(lenis);
  await initSections({ gsap, ScrollTrigger, reduced, mobile });
  // Menü tetikleyicileri sabitlenen sahnelerden sonra kurulur; böylece pin boşluğunu hesaba katar.
  setupNavTheme(ScrollTrigger);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  // Modüller kendi öğelerine GSAP autoAlpha ile satır içi visibility yazar; dokunulmamış olanları aç.
  document.querySelectorAll("[data-anim]").forEach((el) => {
    if (!el.style.visibility) el.style.visibility = "visible";
  });
  document.fonts?.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener("load", () => ScrollTrigger.refresh());
}

// Güvenlik ağı: 4 sn içinde kurulum bitmezse içerik görünür olur.
const failSafe = setTimeout(revealAll, 4000);
main()
  .catch((err) => {
    console.error(err);
    revealAll();
  })
  .finally(() => clearTimeout(failSafe));
