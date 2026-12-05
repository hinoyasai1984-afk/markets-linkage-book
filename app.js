(() => {
  const STORAGE_KEY = "markets-linkage-book:chapter";
  const FONT_KEY = "markets-linkage-book:fontscale";
  const THEME_KEY = "markets-linkage-book:theme";

  const chapters = Array.from(document.querySelectorAll(".chapter"));
  const total = chapters.length;

  const reader = document.getElementById("reader");
  const chapIndexEl = document.getElementById("chap-index");
  const chapTitleEl = document.getElementById("chap-title-mini");
  const progressFill = document.getElementById("progress-fill");
  const prevBtn = document.getElementById("prev-btn");
  const nextBtn = document.getElementById("next-btn");
  const tocOverlay = document.getElementById("toc-overlay");
  const tocList = document.getElementById("toc-list");
  const fontBtn = document.getElementById("font-btn");
  const themeBtn = document.getElementById("theme-btn");
  const shareBtn = document.getElementById("share-link");

  const FONT_SCALES = [0.9, 1, 1.15];
  const FONT_LABELS = ["A", "A", "A"];

  let current = clampIndex(parseInt(localStorage.getItem(STORAGE_KEY), 10));
  let fontLevel = clampFont(parseInt(localStorage.getItem(FONT_KEY), 10));

  function clampIndex(n){
    if (Number.isNaN(n) || n < 0) return 0;
    if (n >= total) return total - 1;
    return n;
  }
  function clampFont(n){
    if (Number.isNaN(n) || n < 0 || n > 2) return 1;
    return n;
  }

  function buildToc(){
    chapters.forEach((sec, i) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.className = "toc-item";
      btn.dataset.tradition = sec.dataset.tradition;
      btn.dataset.index = String(i);
      btn.innerHTML =
        '<span class="toc-dot"></span>' +
        '<span class="toc-text">' +
          '<span class="toc-title">' + sec.dataset.title + '</span>' +
          '<span class="toc-years">' + sec.dataset.years + '</span>' +
        '</span>';
      btn.addEventListener("click", () => {
        goTo(i);
        closeToc();
      });
      li.appendChild(btn);
      tocList.appendChild(li);
    });
  }

  function render(){
    chapters.forEach((sec, i) => sec.classList.toggle("active", i === current));
    chapIndexEl.textContent = (current + 1) + " / " + total;
    chapTitleEl.textContent = chapters[current].dataset.title;
    progressFill.style.width = (((current + 1) / total) * 100).toFixed(1) + "%";
    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;
    Array.from(tocList.children).forEach((li, i) => {
      li.firstElementChild.classList.toggle("current", i === current);
    });
    reader.scrollTop = 0;
    localStorage.setItem(STORAGE_KEY, String(current));
  }

  function goTo(i){
    current = clampIndex(i);
    render();
  }

  function openToc(){ tocOverlay.hidden = false; }
  function closeToc(){ tocOverlay.hidden = true; }

  function applyFont(){
    document.documentElement.style.setProperty("--font-scale", String(FONT_SCALES[fontLevel]));
    fontBtn.style.fontSize = (13 + fontLevel * 2) + "px";
    localStorage.setItem(FONT_KEY, String(fontLevel));
  }

  function applyTheme(mode){
    if (mode === "dark" || mode === "light"){
      document.documentElement.setAttribute("data-theme", mode);
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
    localStorage.setItem(THEME_KEY, mode || "");
  }

  // --- wire up ---
  buildToc();
  applyFont();
  applyTheme(localStorage.getItem(THEME_KEY) || "");
  render();

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));
  document.getElementById("toc-open").addEventListener("click", openToc);
  document.getElementById("toc-open-2").addEventListener("click", openToc);
  document.getElementById("toc-close").addEventListener("click", closeToc);
  tocOverlay.addEventListener("click", (e) => { if (e.target === tocOverlay) closeToc(); });

  fontBtn.addEventListener("click", () => {
    fontLevel = (fontLevel + 1) % FONT_SCALES.length;
    applyFont();
  });

  themeBtn.addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || "";
    const next = cur === "dark" ? "light" : cur === "light" ? "" : "dark";
    applyTheme(next);
  });

  shareBtn.addEventListener("click", () => {
    const url = window.location.href;
    const onDone = () => {
      const original = shareBtn.textContent;
      shareBtn.textContent = "✓";
      setTimeout(() => { shareBtn.textContent = original; }, 1600);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(onDone).catch(() => fallbackCopy(url, onDone));
    } else {
      fallbackCopy(url, onDone);
    }
  });
  function fallbackCopy(text, onDone) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) { /* clipboard unavailable */ }
    document.body.removeChild(ta);
    onDone();
  }

  document.addEventListener("keydown", (e) => {
    if (!tocOverlay.hidden && e.key === "Escape"){ closeToc(); return; }
    if (e.key === "ArrowRight") goTo(current + 1);
    if (e.key === "ArrowLeft") goTo(current - 1);
  });

  // swipe navigation
  let touchStartX = 0, touchStartY = 0, touching = false;
  reader.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    touchStartX = t.clientX; touchStartY = t.clientY; touching = true;
  }, { passive: true });
  reader.addEventListener("touchend", (e) => {
    if (!touching) return;
    touching = false;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStartX;
    const dy = t.clientY - touchStartY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5){
      if (dx < 0) goTo(current + 1); else goTo(current - 1);
    }
  }, { passive: true });
})();
