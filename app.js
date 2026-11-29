// Agri-PV Optimizer tanıtım sitesi: iletişim bağlantıları, ürün turu sekmeleri, lightbox ve tema kıyası.
// Derleme adımı yok; GitHub Pages'te olduğu gibi çalışır.

/* İLETİŞİM: yer tutucu değerleri kendi bilgilerinizle değiştirin. Boş bırakılan bağlantı gizlenir. */
const CONTACT = {
  email: "iletisim@ornek-alanadi.com",
  emailSubject: "Agri-PV Optimizer demo talebi",
  linkedin: "", // örnek: "https://www.linkedin.com/company/sirket-adi"
  phone: "",    // örnek: "+90 555 000 00 00"
};

function setupContact() {
  const links = document.querySelectorAll("[data-contact]");
  links.forEach((a) => {
    const kind = a.dataset.contact;
    if (kind === "email" && CONTACT.email) {
      a.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(CONTACT.emailSubject)}`;
    } else if (kind === "linkedin" && CONTACT.linkedin) {
      a.href = CONTACT.linkedin;
    } else if (kind === "phone" && CONTACT.phone) {
      a.href = `tel:${CONTACT.phone.replace(/\s+/g, "")}`;
      a.textContent = CONTACT.phone;
    } else {
      a.hidden = true;
    }
  });
}

/* Sekmeler: WAI-ARIA tabs deseni (ok tuşları, Home/End). */
function setupTabs() {
  const list = document.querySelector('[role="tablist"]');
  if (!list) return;
  const tabs = Array.from(list.querySelectorAll('[role="tab"]'));

  function select(tab, focus) {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) tab.focus();
    tab.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => select(tab, false));
    tab.addEventListener("keydown", (e) => {
      const map = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in map)) return;
      e.preventDefault();
      select(tabs[(map[e.key] + tabs.length) % tabs.length], true);
    });
  });
}

/* Lightbox: <dialog> ile tam ekran büyütme; Esc, kapat düğmesi ya da arka plana tıklama kapatır. */
function setupLightbox() {
  const dlg = document.getElementById("lightbox");
  if (!dlg || typeof dlg.showModal !== "function") return;
  const img = dlg.querySelector("img");
  const cap = dlg.querySelector("figcaption");
  let opener = null;

  document.querySelectorAll(".shot").forEach((btn) => {
    btn.addEventListener("click", () => {
      const thumb = btn.querySelector("img");
      opener = btn;
      img.src = btn.dataset.full || thumb.src;
      img.alt = thumb.alt;
      cap.textContent = btn.dataset.caption || "";
      dlg.showModal();
    });
  });

  dlg.querySelector(".lightbox-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => {
    if (e.target === dlg) dlg.close();
  });
  dlg.addEventListener("close", () => {
    img.removeAttribute("src");
    if (opener) opener.focus();
  });
}

/* Açık / koyu tema kıyas kaydırıcısı. */
function setupCompare() {
  const box = document.querySelector(".compare");
  const range = document.getElementById("compare-range");
  if (!box || !range) return;
  const apply = () => box.style.setProperty("--pos", `${range.value}%`);
  range.addEventListener("input", apply);
  apply();
}

document.addEventListener("DOMContentLoaded", () => {
  setupContact();
  setupTabs();
  setupLightbox();
  setupCompare();
});
