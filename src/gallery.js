// The gallery (index.html): language, the style filter, and old studio links.
(function () {
  "use strict";
  const root = document.documentElement;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  // the same settings as the studio
  const KEY = { lang: "chain-studio:lang", filter: "chain-studio:filter", exFilter: "chain-studio:example-filter" };

  // (links meant for the studio were sent on to studio.html by the script in <head>)
  const q = new URLSearchParams(location.search);
  const titles = JSON.parse(document.getElementById("titles").textContent);
  function show(l) {
    if (!titles[l]) l = "en";
    root.dataset.lang = l; root.lang = l; document.title = titles[l];
    document.querySelectorAll(".switch button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  }
  document.querySelectorAll(".switch button").forEach(b => b.addEventListener("click", () => { show(b.dataset.lang); store.set(KEY.lang, b.dataset.lang); }));
  // the language asked for in the link, else the one chosen before, else the browser's
  const fromHash = (/^#(\w+)-/.exec(location.hash) || [])[1];
  const asked = titles[q.get("lang")] ? q.get("lang") : titles[fromHash] ? fromHash : null;
  if (asked) store.set(KEY.lang, asked);
  // a #<lang>-… link: go to that part once its language is showing
  const target = location.hash && document.getElementById(location.hash.slice(1));
  if (target) addEventListener("load", () => target.scrollIntoView({ behavior: "instant" }), { once: true });
  show(asked || store.get(KEY.lang) || (/^tr\b/i.test(navigator.language || "") ? "tr" : "en"));

  // the ready-made styles: all, plain, with pictures, landscape
  const TEST = {
    all: () => true,
    plain: el => el.dataset.kind === "plain",
    pictures: el => el.dataset.kind === "pictures",
    landscape: el => el.classList.contains("wide"),
  };
  function filter(f) {
    if (!TEST[f]) f = "all";
    document.querySelectorAll(".stchips button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.filter === f)));
    document.querySelectorAll(".st").forEach(el => { el.hidden = !TEST[f](el); });
  }
  document.querySelectorAll(".stchips button").forEach(b => b.addEventListener("click", () => { filter(b.dataset.filter); store.set(KEY.filter, b.dataset.filter); }));
  filter(store.get(KEY.filter));

  // the examples: all of them, or one part (for anything, breaking free, body…)
  const parts = new Set(Array.from(document.querySelectorAll(".exgroup"), el => el.dataset.group));
  function exFilter(g) {
    if (!parts.has(g)) g = "all";
    document.querySelectorAll(".exchips button").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.exfilter === g)));
    document.querySelectorAll(".exgroup").forEach(el => { el.hidden = g !== "all" && el.dataset.group !== g; });
  }
  document.querySelectorAll(".exchips button").forEach(b => b.addEventListener("click", () => { exFilter(b.dataset.exfilter); store.set(KEY.exFilter, b.dataset.exfilter); }));
  exFilter(store.get(KEY.exFilter));
})();
