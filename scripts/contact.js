// İletişim bağlantıları. E-posta sayfa kaynağında düz metin geçmez; burada parçalardan birleştirilir.
// Boş bırakılan bağlantı gizlenir; data-soon taşıyan (GitHub) ise 'yakında' olarak görünür.

import { t } from "./i18n.js";

export const CONTACT = {
  emailUser: "alicanarmtt",
  emailDomain: "gmail.com",
  emailSubject: "Agri-PV Optimizer demo talebi",
  linkedin: "https://www.linkedin.com/in/alicanarmut/",
  github: "https://github.com/alicanarmttt/agri-pv-showcase",
};

function hrefFor(kind) {
  if (kind === "email") {
    const address = `${CONTACT.emailUser}@${CONTACT.emailDomain}`;
    return `mailto:${address}?subject=${encodeURIComponent(CONTACT.emailSubject)}`;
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
}
