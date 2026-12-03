// Sayfanın giriş noktası: pürüzsüz kaydırma (Lenis), kaydırma animasyonları (GSAP ScrollTrigger),
// fotoğraf manifesti, menü teması ve bölüm modüllerinin başlatılması. Bir modül hata verirse diğerleri çalışır.
import { initI18n } from "./i18n.js";
import { setupContact } from "./contact.js";

// Sırayla başlatılan bölüm modülleri (scripts/sections/<ad>.js, her biri init(ctx) dışa açar).
const SECTION_MODULES = ["hero", "tension", "europe", "turn", "twin", "triangle", "worlds", "proof", "gallery", "closing"];

const root = document.documentElement;
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const mobile = window.matchMedia("(max-width: 1023px)").matches;
// Parmakla kaydırılan cihaz (yatay tablet dahil): sahneler JS ile sabitlenmez, CSS sticky ile tutulur.
const touch = mobile || window.matchMedia("(hover: none) and (pointer: coarse)").matches;

// Animasyon kurulamazsa içerik görünür kalsın.
function revealAll() {
  root.classList.remove("js", "i18n-wait");
}

// Fotoğraflar: açılış hemen; diğerleri bölüm yaklaşınca ya da sayfa yüklendikten sonra boşta sırayla indirilir.
// Görsel çözümlenmeden (decode) gösterilmez; CSS degradenin üstünde yumuşakça belirtir (ani geçiş ve kaydırma takılması olmaz).
async function loadPhotos() {
  try {
    const res = await fetch("./assets/photos/manifest.json", { cache: "no-cache" });
    if (!res.ok) return;
    const { photos = [] } = await res.json();
    const available = new Set(photos);
    const els = [...document.querySelectorAll(".photo[data-photo]")];
    const decoded = []; // çözümlenmiş görseller bellekte tutulur; tarayıcı yeniden çözümlemek zorunda kalmaz
    const load = (el) => {
      if (el.dataset.state) return Promise.resolve();
      const id = el.dataset.photo;
      const name = mobile && available.has(`${id}-m`) ? `${id}-m` : id;
      if (!available.has(name)) return Promise.resolve();
      el.dataset.state = "loading";
      // Tam adres: CSS değişkenindeki göreli url() stil dosyasının klasörüne göre çözülür (styles/), sayfaya göre değil.
      const src = new URL(`./assets/photos/${name}.webp`, document.baseURI).href;
      const img = new Image();
      img.src = src;
      decoded.push(img);
      return img
        .decode()
        .catch(() => {})
        .then(() => {
          // Aynı fotoğrafı kullanan tüm katmanlar (ör. F5, F6 iki bölümde) birlikte açılır.
          els.filter((e) => e.dataset.photo === id).forEach((e) => {
            e.dataset.state = "done";
            e.style.setProperty("--photo-url", `url("${src}")`);
            e.classList.add("is-loaded");
          });
        });
    };
    const lazy = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        lazy.unobserve(e.target);
        load(e.target);
      }),
      { rootMargin: "200% 0px" },
    );
    els.forEach((el) => (el.closest("#s1") ? load(el) : lazy.observe(el)));
    const prefetchRest = async () => {
      for (const el of els) await load(el);
    };
    const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 300));
    if (document.readyState === "complete") idle(prefetchRest);
    else window.addEventListener("load", () => idle(prefetchRest), { once: true });
  } catch {
    /* manifest okunamazsa yer tutucular kalır */
  }
}

function setupSmoothScroll(gsap, ScrollTrigger) {
  if (reduced || typeof window.Lenis !== "function") return null;
  const lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1 });
  window.__lenis = lenis; // büyütme penceresi açıkken sayfa kaydırması durdurulur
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
    // Sabitlenen bölümde bitiş, sabitlemenin bitişi + bölüm boyudur (pin boşluğu yeniden hesapta geçici sıfırlanır);
    // yoksa geri kaydırmada menü teması erken değişir.
    const pinned = ScrollTrigger.getAll().find((t) => t.pin === section);
    ScrollTrigger.create({
      trigger: section,
      start: "top top+=36",
      end: pinned ? () => pinned.end + section.offsetHeight - 36 : "bottom top+=36",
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

// Her bölüm modülünü yükler; varsa prepare() GSAP'tan bağımsız olarak içeriği kurar (harita, grafik, sahne).
// Böylece kütüphane yüklenemese de sayfa eksiksiz okunur.
async function loadSections() {
  const loaded = [];
  for (const name of SECTION_MODULES) {
    try {
      const mod = await import(`./sections/${name}.js`);
      if (mod.prepare) await mod.prepare({ reduced, mobile });
      loaded.push([name, mod]);
    } catch (err) {
      console.warn(`[bölüm] ${name} hazırlanamadı`, err);
    }
  }
  return loaded;
}

async function initSections(loaded, ctx) {
  for (const [name, mod] of loaded) {
    try {
      await mod.init(ctx);
    } catch (err) {
      console.warn(`[bölüm] ${name} başlatılamadı`, err);
      document.querySelectorAll(`[data-module="${name}"] [data-anim]`).forEach((el) => {
        el.style.visibility = "visible";
      });
    }
  }
}

// Sayfa yenilenince tarayıcının kendi konum geri yüklemesi pin boşluklarından önce çalışıp yanlış bölüme düşer.
// Bunun yerine son bölüm saklanır ve sahneler kurulduktan sonra oraya gidilir.
const SECTION_KEY = "apv-section";
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("pagehide", () => {
  const mid = window.innerHeight / 2;
  const current = [...document.querySelectorAll("main > section, .pin-spacer > section")].find((sec) => {
    const box = (sec.parentElement.classList.contains("pin-spacer") ? sec.parentElement : sec).getBoundingClientRect();
    return box.top <= mid && box.bottom > mid;
  });
  try {
    if (current) sessionStorage.setItem(SECTION_KEY, current.id);
  } catch {
    /* gizli sekme vb. */
  }
});

function restorePosition(lenis) {
  let id = location.hash.slice(1);
  try {
    id = id || sessionStorage.getItem(SECTION_KEY) || "";
  } catch {
    /* yoksay */
  }
  const target = id && document.getElementById(id);
  if (!target || id === "s1") return;
  const box = target.parentElement.classList.contains("pin-spacer") ? target.parentElement : target;
  const y = box.getBoundingClientRect().top + window.scrollY;
  if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
  else window.scrollTo(0, y);
}

async function main() {
  await initI18n(); // metinler çevrilmeden bölümler kurulmaz (kelime bölme ve animasyonlar çevrilmiş metne göre)
  setupContact();
  loadPhotos();
  const loaded = await loadSections();
  const { gsap, ScrollTrigger } = window;
  if (!gsap || !ScrollTrigger) {
    revealAll();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  // Telefonda adres çubuğu açılıp kapandıkça ölçüler yeniden hesaplanmasın (kaydırma ortasında sıçrama yapar).
  ScrollTrigger.config({ ignoreMobileResize: true });
  const lenis = setupSmoothScroll(gsap, ScrollTrigger);
  setupAnchors(lenis);
  await initSections(loaded, { gsap, ScrollTrigger, reduced, mobile, touch });
  // Menü tetikleyicileri sabitlenen sahnelerden sonra kurulur; böylece pin boşluğunu hesaba katar.
  setupNavTheme(ScrollTrigger);
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  restorePosition(lenis);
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
