// The site's light or dark look, shared by the gallery and the studio. It follows the system
// until the visitor picks one; the choice is kept in this browser. Load it in <head>, before
// the stylesheet, so the page never flashes in the wrong colours. Every button with
// data-appearance-toggle cycles: same as the system → light → dark. The printed page is paper
// and stays as it is.
(function () {
  "use strict";
  const KEY = "chain-studio:appearance", MODES = ["auto", "light", "dark"], root = document.documentElement;
  const LABEL = {
    en: { auto: "Appearance: same as your system", light: "Appearance: light", dark: "Appearance: dark", hint: "click to change" },
    tr: { auto: "Görünüm: sistemle aynı", light: "Görünüm: açık", dark: "Görünüm: koyu", hint: "değiştirmek için tıkla" },
  };
  const svg = d => `<svg class="ico" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICON = {
    auto: svg('<circle cx="10" cy="10" r="6.5"/><path d="M10 3.5v13a6.5 6.5 0 0 0 0-13z" fill="currentColor" stroke="none"/>'),
    light: svg('<circle cx="10" cy="10" r="3.4"/><path d="M10 2.5v1.8M10 15.7v1.8M2.5 10h1.8M15.7 10h1.8M4.7 4.7l1.3 1.3M14 14l1.3 1.3M4.7 15.3 6 14M14 6l1.3-1.3"/>'),
    dark: svg('<path d="M15.8 12.6A6.6 6.6 0 0 1 7.4 4.2a6.6 6.6 0 1 0 8.4 8.4z"/>'),
  };
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); return MODES.includes(v) ? v : "auto"; } catch (e) { return "auto"; } };
  let mode = read();

  function paint() {
    if (mode === "auto") delete root.dataset.appearance; else root.dataset.appearance = mode;
    const L = LABEL[root.lang === "tr" ? "tr" : "en"];
    document.querySelectorAll("[data-appearance-toggle]").forEach(b => {
      if (b.dataset.mode !== mode) { b.innerHTML = ICON[mode]; b.dataset.mode = mode; }
      b.title = `${L[mode]} (${L.hint})`;
      b.setAttribute("aria-label", `${L[mode]}, ${L.hint}`);
    });
  }
  paint();

  function wire() {
    document.querySelectorAll("[data-appearance-toggle]").forEach(b => b.addEventListener("click", () => {
      mode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
      try { localStorage.setItem(KEY, JSON.stringify(mode)); } catch (e) {}
      paint();
    }));
    paint();
    // the labels follow the page's language; another tab's choice applies here too
    new MutationObserver(paint).observe(root, { attributes: true, attributeFilter: ["lang"] });
    window.addEventListener("storage", e => { if (e.key === KEY) { mode = read(); paint(); } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", wire); else wire();
})();
