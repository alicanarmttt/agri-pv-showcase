// İletişim bağlantıları. E-posta sayfa kaynağında düz metin geçmez; burada parçalardan birleştirilir.
// Boş bırakılan bağlantı gizlenir; data-soon taşıyan (GitHub) ise 'yakında' olarak görünür.

import { t, lang } from "./i18n.js";

export const CONTACT = {
  emailUser: "alicanarmtt",
  emailDomain: "gmail.com",
  emailSubject: "Agri-PV Optimizer demo talebi",
  linkedin: "https://www.linkedin.com/in/alicanarmut/",
  github: "https://github.com/alicanarmttt/agri-pv-showcase",
};

const GITHUB_BY_LANG = {
  tr: `${CONTACT.github}/blob/main/README.tr.md`,
  de: `${CONTACT.github}/blob/main/README.de.md`,
  en: CONTACT.github,
};

function emailAddress() {
  return `${CONTACT.emailUser}@${CONTACT.emailDomain}`;
}

function hrefFor(kind) {
  if (kind === "email") {
    const subject = t("js.contact.subject", {}, CONTACT.emailSubject);
    return `mailto:${emailAddress()}?subject=${encodeURIComponent(subject)}`;
  }
  if (kind === "github") {
    return GITHUB_BY_LANG[lang] || CONTACT.github;
  }
  return CONTACT[kind] || "";
}

export function setupContact() {
  document.querySelectorAll("[data-contact]").forEach((a) => {
    const href = hrefFor(a.dataset.contact);
    if (!href && a.hasAttribute("data-soon")) {
      a.removeAttribute("href");
      a.classList.add("is-soon");
      a.insertAdjacentHTML("beforeend", ` <span class="soon">${t("js.soon", {}, "yakında")}</span>`);
      return;
    }
    if (!href) {
      a.hidden = true;
      return;
    }
    a.href = href;
    if (!href.startsWith("mailto:")) {
      a.target = "_blank";
      a.rel = "noopener";
    }
  });

  document.querySelectorAll("[data-copy-email]").forEach((btn) => {
    const label = btn.querySelector("span") || btn;
    let timer;
    btn.addEventListener("click", async () => {
      const address = emailAddress();
      const baseText = t("s10.copy", {}, "E-posta adresini kopyala");
      clearTimeout(timer);
      try {
        await navigator.clipboard.writeText(address);
        label.textContent = t("js.contact.copied", {}, "E-posta kopyalandı ✓");
        btn.classList.add("is-copied");
        timer = setTimeout(() => {
          label.textContent = baseText;
          btn.classList.remove("is-copied");
        }, 2500);
      } catch {
        label.textContent = address;
      }
    });
  });
}
