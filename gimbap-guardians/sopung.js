(() => {
const greeting="./sopung.png", relief="./sopung-cameo.png";
const picture = new Image();
picture.src = greeting;
const memory = new Set();

function guardGreeting(startSelector, compact) {
  const listeners = new AbortController();
  const pending = new Set();
  let dismissed = false;
  let releaseTimer = 0;
  const close = () => {
    if (!dismissed) compact();
    dismissed = true;
    clearTimeout(autoClose);
  };
  const finishRelease = () => {
    if (pending.size) return;
    clearTimeout(releaseTimer);
    releaseTimer = window.setTimeout(() => listeners.abort(), 150);
  };
  const handle = (event) => {
    const down = ["pointerdown", "touchstart", "mousedown"].includes(event.type);
    const activation = down || event.type === "click";
    const start = event.target instanceof Element && event.target.closest(startSelector);
    if (!dismissed && start) {
      if (event.type === "click") {
        close();
        listeners.abort();
      }
      return;
    }
    if (!dismissed && !activation) return;
    if (event.cancelable) event.preventDefault();
    event.stopImmediatePropagation();
    close();
    if (typeof PointerEvent !== "undefined" && event instanceof PointerEvent) {
      if (event.type === "pointerdown") pending.add(event.pointerId);
      if (["pointerup","pointercancel"].includes(event.type)) pending.delete(event.pointerId);
    }
    if ("changedTouches" in event) {
      for (const touch of Array.from(event.changedTouches)) {
        const id = -1 - touch.identifier;
        if (event.type === "touchstart") pending.add(id);
        if (["touchend","touchcancel"].includes(event.type)) pending.delete(id);
      }
    }
    if (event.type === "mousedown") pending.add(0);
    if (event.type === "mouseup") pending.delete(0);
    finishRelease();
  };
  const autoClose = window.setTimeout(() => {
    compact();
    listeners.abort();
  }, 1500);
  for (const type of ["pointerdown","pointermove","pointerup","pointercancel",
    "touchstart","touchmove","touchend","touchcancel","mousedown","mouseup","click"]) {
    window.addEventListener(type, handle, { capture:true, passive:false, signal:listeners.signal });
  }
  window.addEventListener("blur", () => {
    if (dismissed) { pending.clear(); finishRelease(); }
  }, { once:true, signal:listeners.signal });
}

function first(event) {
  const key = "gimbap.sopung." + event;
  if (memory.has(key)) return false;
  memory.add(key);
  try {
    if (localStorage.getItem(key)) return false;
    localStorage.setItem(key, "1");
  } catch {
    /* Private browsing can disable persistence. */
  }
  return true;
}

function greet(anchor, ko) {
  if (!anchor) return;
  const existing = anchor.querySelector(".mari-intro");
  if (existing) {
    if(existing.dataset.locale === String(ko)) return;
    existing.remove();
  }
  const box = document.createElement("div");
  box.className = "mari-intro";
  box.dataset.locale = String(ko);
  const brand = ko ? "블랑체" : "Blanche Studio";
  const fresh = first("intro");
  const compact = () => {
    box.classList.add("compact");
    box.querySelector("strong")?.remove();
  };
  box.innerHTML = '<img alt=""><span></span><strong></strong>';
  box.querySelector("img").src = greeting;
  box.querySelector("span").textContent = brand;
  box.querySelector("strong").textContent = ko ? "앗, 개미다!" : "Ants!";
  anchor.prepend(box);
  if (fresh && (!picture.complete || !picture.naturalWidth)) {
    compact();
    box.querySelector("img").remove();
  } else if (!fresh || matchMedia("(prefers-reduced-motion:reduce)").matches)
    compact();
  else {
    box.classList.add("animate");
    guardGreeting('[data-testid="quick-play"], [data-testid="campaign-play"], .travel-card button, .daily-actions button', compact);
  }
}

function celebrateSale(anchor, ko) {
  if (!first("sale")) return;
  const note = document.createElement("span");
  note.className = "mari-sale";
  const face = new Image();
  face.src = relief;
  face.alt = "";
  note.append(face, ko ? "따뜻하다!" : "Still warm!");
  anchor.append(note);
  setTimeout(() => note.remove(), 1600);
}

window.sopung={greet,celebrateSale};
})();