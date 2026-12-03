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

// Dokunmatik cihazda sahneyi sabit tutar. ScrollTrigger'ın pin'i öğeyi JS ile position:fixed yapar; parmakla kaydırma
// tarayıcıda ayrı iş parçacığında aktığı için bu geçiş geç kalır ve sahne sıçrar. CSS sticky'yi tarayıcı kendisi uygular.
// Öğe, "kendi boyu + distance" yüksekliğinde bir sarmalayıcıya alınır. Dönen değer ScrollTrigger'a (pin'siz) verilir.
export function stickyStage(ScrollTrigger, el, distance) {
  const track = document.createElement("div");
  track.style.marginTop = getComputedStyle(el).marginTop;
  el.before(track);
  track.appendChild(el);
  el.style.marginTop = "0";
  el.style.position = "sticky";
  let top = 0;
  let length = 0;
  const measure = () => {
    const vh = document.documentElement.clientHeight;
    const nav = document.querySelector(".nav")?.offsetHeight || 0;
    top = Math.round(Math.max(nav, (vh - el.offsetHeight) / 2));
    length = Math.round(distance(vh));
    el.style.top = `${top}px`;
    track.style.height = `${el.offsetHeight + length}px`;
  };
  measure();
  ScrollTrigger.addEventListener("refreshInit", measure);
  return { trigger: track, start: () => `top ${top}px`, end: () => `+=${length}`, invalidateOnRefresh: true };
}
