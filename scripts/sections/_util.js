// Bölüm modüllerinin ortak yardımcıları: kelime bölme ve animasyonsuz gösterim.

// Öğedeki metni kelime kelime <span class="word"> içine sarar (iç içe öğeler korunur). Kelime listesini döner.
export function splitWords(el) {
  const words = [];
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        child.textContent.split(/(\s+)/).forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) {
            frag.appendChild(document.createTextNode(part));
            return;
          }
          const span = document.createElement("span");
          span.className = "word";
          span.textContent = part;
          frag.appendChild(span);
          words.push(span);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && !child.classList.contains("no-split")) {
        walk(child);
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        words.push(child);
      }
    });
  };
  walk(el);
  return words;
}

// Hareket azaltmada ya da yedek yolda öğeleri son hâliyle gösterir.
export function show(gsap, targets) {
  gsap.set(targets, { autoAlpha: 1, clearProps: "transform" });
}
