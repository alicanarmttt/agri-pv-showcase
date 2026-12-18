// Dil seçimi ve yerelleştirme: Türkçe (kaynak), İngilizce, Almanca. Dil, sayfa açılırken <head> içindeki küçük betikte
// belirlenir (window.__lang); burada sözlük yüklenir ve metinler yerine konur. Dil değişince sayfa yeniden yüklenir,
// böylece animasyonlar çevrilmiş metinle baştan kurulur. Sözlükler: assets/i18n/<dil>.json (anahtarlar üçünde de aynı).

export const LANGS = ["tr", "en", "de"];
const LOCALES = { tr: "tr-TR", en: "en-US", de: "de-DE" };
const STORE = "apv-lang";

export let lang = LANGS.includes(window.__lang) ? window.__lang : "tr";
let dict = {};

// Anahtarın karşılığı; {ad} yer tutucuları vars ile doldurulur. Anahtar yoksa fallback (verilmediyse anahtarın kendisi).
export function t(key, vars = {}, fallback = key) {
  const text = dict[key] ?? fallback;
  return text.replace(/\{(\w+)\}/g, (m, name) => (name in vars ? vars[name] : m));
}

// Sayı biçimi dile göre: tr 6.145,3 · en 6,145.3 · de 6.145,3
export const fmt = (v, d = 0) => v.toLocaleString(LOCALES[lang], { minimumFractionDigits: d, maximumFractionDigits: d });

async function load(code) {
  const res = await fetch(`./assets/i18n/${code}.json`);
  if (!res.ok) throw new Error(`sözlük yüklenemedi: ${code} ${res.status}`);
  return res.json();
}

function setMeta(selector, attr, value) {
  if (value) document.querySelector(selector)?.setAttribute(attr, value);
}

// Sayfadaki metinleri sözlükten yerine koyar. Kaynak dil Türkçe olduğundan HTML zaten Türkçedir; yalnız tr dışında uygulanır.
function apply() {
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const value = dict[el.dataset.i18n];
    if (value != null) el.innerHTML = value;
  });
  document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
    el.dataset.i18nAttr.split(";").forEach((pair) => {
      const [attr, key] = pair.split(":");
      if (dict[key] != null) el.setAttribute(attr, dict[key]);
    });
  });
  if (dict["meta.title"]) document.title = dict["meta.title"];
  setMeta('meta[name="description"]', "content", dict["meta.description"]);
  setMeta('meta[property="og:title"]', "content", dict["meta.ogTitle"]);
  setMeta('meta[property="og:description"]', "content", dict["meta.ogDescription"]);
  setMeta('meta[property="og:locale"]', "content", dict["meta.locale"]);
}

// Dil düğmeleri: seçimi saklar ve sayfayı yeniler (adres satırındaki ?lang= kaldırılır, yoksa seçimi ezerdi).
function setupSwitcher() {
  document.querySelectorAll(".lang [data-lang]").forEach((btn) => {
    const active = btn.dataset.lang === lang;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
    btn.addEventListener("click", () => {
      if (btn.dataset.lang === lang) return;
      try {
        localStorage.setItem(STORE, btn.dataset.lang);
      } catch {
        /* gizli sekme: seçim yalnız bu oturumda geçerli olmaz */
      }
      const url = new URL(location.href);
      url.searchParams.delete("lang");
      history.replaceState(null, "", url);
      location.reload();
    });
  });
}

// Ekran görüntüleri dile göre klasörden gelir (assets/screenshots/<dil>/); HTML kaynağı Türkçe yolu taşır.
// Tek <img src> ve çok ekranlı kartların data-slides listesi birlikte çevrilir; sözlük yüklenemese de çalışır.
function localizeShots() {
  const from = "/screenshots/tr/";
  const to = `/screenshots/${lang}/`;
  if (lang === "tr") return;
  document.querySelectorAll('img[src*="/screenshots/tr/"]').forEach((img) => img.setAttribute("src", img.getAttribute("src").replace(from, to)));
  document.querySelectorAll("[data-slides]").forEach((el) => {
    el.dataset.slides = el.dataset.slides.split(from).join(to);
  });
}

export async function initI18n() {
  try {
    try {
      dict = await load(lang);
    } catch (err) {
      console.warn("[dil] sözlük yüklenemedi, Türkçeye dönülüyor", err);
      lang = "tr";
      document.documentElement.lang = "tr";
      dict = await load("tr");
    }
    if (lang !== "tr") apply();
  } catch (err) {
    console.warn("[dil] sözlük yok; metinler kaynak (Türkçe) kalır", err);
  } finally {
    localizeShots();
    setupSwitcher();
    document.documentElement.classList.remove("i18n-wait");
  }
}
