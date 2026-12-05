#!/usr/bin/env node
// Prints the ready-made examples (src/data/examples.js) and writes the gallery, the site's home page.
//
//   node tools/build-examples.js
//
// Output: examples/<lang>/<slug>.html for every language, and index.html (the gallery; its
// styles and script are src/gallery.css and src/gallery.js). For the examples' preview images
// run tools/render-previews.py afterwards, then this script again.
"use strict";
const fs = require("fs"), path = require("path");
const load = require("./load.js");
const ROOT = load.ROOT;
const C = load();
const E = C.engine;
const LANGS = Object.keys(C.i18n);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// ---------------------------------------------------------------- example pages
for (const lang of LANGS) {
  const dir = path.join(ROOT, "examples", lang);
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) if (f.endsWith(".html")) fs.unlinkSync(path.join(dir, f));
  for (const ex of C.examples) {
    const c = E.exampleConfig(ex, lang);
    if (!E.supports(c, c.layout).ok) throw new Error(`${ex.slug}: the layout can't draw this period`);
    fs.writeFileSync(path.join(dir, ex.slug + ".html"), E.render(c, load.exampleOpts(lang, ex.slug)).html);
  }
  // the old examples' pages send their visitors on to what they became
  for (const [old, slug] of Object.entries(C.exampleAliases || {}))
    fs.writeFileSync(path.join(dir, old + ".html"), `<!doctype html>\n<meta charset="utf-8">\n<title>${esc(E.tx(C.examples.find(e => e.slug === slug).name, lang))}</title>\n` +
      `<meta http-equiv="refresh" content="0; url=${slug}.html">\n<link rel="canonical" href="${slug}.html">\n<a href="${slug}.html">${slug}</a>\n`);
}

// ---------------------------------------------------------------- the gallery's words
const nE = C.examples.length, nQ = Object.keys(C.quotes).length, nF = Object.values(C.paintings).filter(p => p.flag).length, nI = Object.keys(C.paintings).length - nF, nS = C.presets.length, nL = C.layouts.length;
const GALLERY = {
  en: {
    title: "Don't Break the Chain · Printable habit trackers", logo: "Don't <em>Break</em> the Chain",
    navExamples: "Examples", navStyles: "Styles", navLayouts: "Layouts", studio: "Studio", language: "Language",
    kicker: "Printable habit trackers",
    h1: "Don't <em>break</em><br>the chain.",
    lead: "Mark every day you keep your habit. The longer the chain grows, the less you want to break it. Pick a page, print it on A4 and hang it where you will see it every day.",
    make: "Make your own", see: "See the examples",
    feats: [
      ["styles", `${nS} ready-made styles`, "Each is a whole page: layout, colours, fonts, quotes and paintings."],
      ["calendar", "Any length", `Whole months, or ${E.MIN_DAYS} to ${E.MAX_DAYS} days from any date.`],
      ["repeat", "Not only every day", "Certain days of the week or month, every few days, or a few times a week."],
      ["image", "Words and pictures", `${nQ} quotes, mostly Stoic, ${nI} public-domain paintings, ${nF} flags, or your own photos.`],
    ],
    examples: "Examples", examplesSub: `${nE} trackers, each made for a purpose: its painting, layout and quotes serve it. Open one and print it, or edit it in the studio and make it yours.`,
    previewOf: n => `Preview of ${n}`, openPrint: "Open and print", editInStudio: "Edit in the studio",
    styles: "Ready-made styles", stylesSub: "Pick one to start with. In the studio you set your dates and title, and can change any part of it.",
    startWith: "Start with this",
    layouts: "Page layouts", layoutsSub: `Every style can use any of these ${nL} layouts: in the studio, Advanced → Page layout.`,
    tipTitle: "Printing", tip: "Set margins to <b>None</b>, scale to <b>100%</b> and turn <b>Background graphics</b> on. To keep a PDF, choose <b>Save as PDF</b> as the printer.",
    foot: "Paintings: public domain, from Wikimedia Commons. Code: MIT licence. Everything stays in your browser.", credits: "Sources and licences",
  },
  tr: {
    title: "Zinciri Kırma · Basılabilir alışkanlık takvimleri", logo: "Zinciri <em>Kırma</em>",
    navExamples: "Örnekler", navStyles: "Stiller", navLayouts: "Düzenler", studio: "Stüdyo", language: "Dil",
    kicker: "Basılabilir alışkanlık takvimleri",
    h1: "Zinciri<br><em>kırma.</em>",
    lead: "Alışkanlığını sürdürdüğün her günü işaretle. Zincir uzadıkça kırmak istemezsin. Bir sayfa seç, A4'e bas ve her gün göreceğin bir yere as.",
    make: "Kendi takvimini yap", see: "Örneklere bak",
    feats: [
      ["styles", `${nS} hazır stil`, "Her biri bütün bir sayfa: düzen, renkler, yazı tipleri, sözler ve tablolar."],
      ["calendar", "İstediğin süre", `Tam aylar ya da herhangi bir günden ${E.MIN_DAYS}–${E.MAX_DAYS} gün.`],
      ["repeat", "Her gün olmak zorunda değil", "Haftanın ya da ayın belli günleri, birkaç günde bir ya da haftada birkaç kez."],
      ["image", "Söz ve resim", `Çoğu Stoacılardan ${nQ} söz, ${nI} kamu malı tablo, ${nF} bayrak ya da kendi fotoğrafların.`],
    ],
    examples: "Örnekler", examplesSub: `Her biri bir amaç için yapılmış ${nE} takvim: tablosu, düzeni ve sözleri o amaca hizmet ediyor. Birini açıp yazdır ya da stüdyoda düzenleyip kendine göre yap.`,
    previewOf: n => `${n} önizlemesi`, openPrint: "Aç ve yazdır", editInStudio: "Stüdyoda düzenle",
    styles: "Hazır stiller", stylesSub: "Başlamak için birini seç. Stüdyoda tarihlerini ve başlığını yazarsın; istediğin parçasını değiştirebilirsin.",
    startWith: "Bununla başla",
    layouts: "Sayfa düzenleri", layoutsSub: `Her stil bu ${nL} düzenin herhangi birini kullanabilir: stüdyoda Gelişmiş → Sayfa düzeni.`,
    tipTitle: "Yazdırırken", tip: "Kenar boşluklarını <b>Yok</b>, ölçeği <b>%100</b> yap ve <b>Arka plan grafikleri</b>ni aç. PDF saklamak için yazıcı olarak <b>PDF olarak kaydet</b>'i seç.",
    foot: "Tablolar: kamu malı, Wikimedia Commons'tan. Kod: MIT lisansı. Her şey tarayıcında kalır.", credits: "Kaynaklar ve lisanslar",
  },
};

// ---------------------------------------------------------------- icons (stroke, 20 × 20)
const svg = (d, cls = "ico") => `<svg class="${cls}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICON = {
  styles: '<rect x="3" y="2.5" width="9" height="12.5" rx="1.2"/><path d="M15 5.5l2 .6-3.1 11.4-7.3-2"/>',
  calendar: '<rect x="3" y="4" width="14" height="13" rx="1.5"/><path d="M3 8h14M7 2.5v3M13 2.5v3"/>',
  repeat: '<path d="M4 9a6 6 0 0 1 10.4-3.3L16 7.5M16 3.5v4h-4M16 11a6 6 0 0 1-10.4 3.3L4 12.5M4 16.5v-4h4"/>',
  image: '<rect x="2.5" y="3.5" width="15" height="13" rx="1.5"/><circle cx="7.5" cy="8" r="1.5"/><path d="M17.5 13.5l-4.5-4.5-8.5 7.5"/>',
  print: '<path d="M5.5 7.5V3h9v4.5M5.5 14.5h-2a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h13a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-2"/><path d="M5.5 11.5h9V17h-9z"/>',
  edit: '<path d="M12.5 4.5l3 3L7 16H4v-3z"/><path d="M11 6l3 3"/>',
  studio: '<path d="M3.5 16.5h13M5 13.5l7.5-7.5 2 2L7 15.5H5z"/><path d="M11 3.5h5.5V9"/>',
  arrow: '<path d="M4 10h12M11 5l5 5-5 5"/>',
};

// ---------------------------------------------------------------- the gallery
const PICK = ["a-hundred-days", "thirty-days", "a-year-on-one-page"];  // the three pages at the top
function block(lang) {
  const t = v => E.tx(v, lang), U = C.i18n[lang].ui, Pg = C.i18n[lang].page, G = GALLERY[lang];
  const preview = slug => {
    const shot = `examples/previews/${lang}/${slug}.png`;
    return fs.existsSync(path.join(ROOT, shot)) ? shot : null;
  };

  const fan = PICK.map(slug => {
    const ex = C.examples.find(e => e.slug === slug), img = preview(slug);
    return img ? `<a href="examples/${lang}/${slug}.html" tabindex="-1" aria-hidden="true"><img src="${img}" alt=""></a>` : "";
  }).join("");

  const feats = G.feats.map(([ic, b, s]) => `<div class="feat">${svg(ICON[ic])}<b>${esc(b)}</b><span>${esc(s)}</span></div>`).join("\n      ");

  const card = ex => {
    const c = E.exampleConfig(ex, lang), l = E.layoutById(c.layout), info = E.periodInfo(c), p = c.picks[c.layout];
    const th = E.themeById(c.theme), st = ex.style ? E.styleById(ex.style) : th, page = `examples/${lang}/${ex.slug}.html`;
    const img = preview(ex.slug) || `assets/thumbs/${p.img || (p.imgs || E.themeImgs(th))[0]}.jpg`;
    const tags = [esc(t(st.name)), esc(t(l.name)), esc(U.nDays(info.N))];
    if (info.on.type !== "daily") tags.push(`<span class="on">${esc(Pg.on(info.on, Pg.weekdays))}</span>`);
    return `<article class="ex${l.landscape ? " wide" : ""}">
        <a class="shot" href="${page}" tabindex="-1"><img src="${img}" alt="${esc(G.previewOf(t(ex.name)))}" loading="lazy"></a>
        <div class="meta"><h3>${esc(t(ex.name))}</h3><p>${esc(t(ex.note))}</p>
          <div class="tags">${tags.map(x => x.startsWith("<span") ? x : `<span>${x}</span>`).join("")}</div>
          <div class="acts"><a class="btn primary" href="${page}">${svg(ICON.print, "ico sm")}${G.openPrint}</a><a class="btn" href="studio.html?lang=${lang}#example/${ex.slug}">${svg(ICON.edit, "ico sm")}${G.editInStudio}</a></div></div>
      </article>`;
  };
  // the examples by what they are for: a chip for each part, and a heading and a grid for each
  const groups = Object.entries(C.exampleGroups).map(([g, name]) => [g, name, C.examples.filter(ex => ex.group === g)]).filter(x => x[2].length);
  const exChips = [["all", U.filterAll, C.examples.length]].concat(groups.map(([g, name, list]) => [g, t(name), list.length]))
    .map(([g, name, n]) => `<button type="button" data-exfilter="${g}" aria-pressed="${g === "all"}">${esc(name)} <small>${n}</small></button>`).join("");
  const examples = groups.map(([g, name, list]) => `<section class="exgroup" data-group="${g}">
        <h3>${esc(t(name))} <small>${list.length}</small></h3>
        <div class="grid">
      ${list.map(card).join("\n      ")}
        </div>
      </section>`).join("\n      ");

  const kinds = E.STYLE_FILTERS;
  const chips = Object.entries(kinds).map(([k, f]) =>
    `<button type="button" data-filter="${k}" aria-pressed="${k === "all"}">${esc(U["filter" + k[0].toUpperCase() + k.slice(1)])} <small>${C.presets.filter(f).length}</small></button>`).join("");
  const order = E.styleOrder();
  const styles = order.map(st => {
    const l = E.layoutById(st.layout);
    return `<a class="st${l.landscape ? " wide" : ""}" data-kind="${E.pictured(st.theme, st.layout) ? "pictures" : "plain"}" href="studio.html?lang=${lang}#style/${st.id}" title="${esc(t(st.desc))}">` +
      `<span class="pic"><img src="assets/presets/${lang}/${st.id}.jpg" alt="" loading="lazy"><span class="go">${G.startWith}</span></span><b>${esc(t(st.name))}</b><small>${esc(t(l.name))}</small></a>`;
  }).join("\n      ");

  const layouts = Object.entries(C.layoutGroups).map(([g, name]) => {
    const list = C.layouts.filter(l => l.group === g).map(l => `<li><b>${esc(t(l.name))}</b> · ${esc(t(l.desc))}</li>`).join("");
    return `<section class="set"><h3>${esc(t(name))}</h3><ul>${list}</ul></section>`;
  }).join("\n      ");

  return `<div class="l" lang="${lang}">
  <header class="top"><div class="wrap">
    <a class="logo" href="#${lang}-top">${G.logo}</a>
    <nav class="links"><a href="#${lang}-examples">${G.navExamples}</a><a href="#${lang}-styles">${G.navStyles}</a><a href="#${lang}-layouts">${G.navLayouts}</a></nav>
    <div class="tools">
      <div class="switch" role="group" aria-label="${G.language}"><button type="button" data-lang="en">EN</button><button type="button" data-lang="tr">TR</button></div>
      <button type="button" class="btn icon" data-appearance-toggle></button>
      <a class="btn sm primary" href="studio.html?lang=${lang}" aria-label="${G.studio}">${svg(ICON.studio, "ico sm")}<span class="studio-label">${G.studio}</span></a>
    </div>
  </div></header>

  <main>
  <section class="hero" id="${lang}-top"><div class="wrap">
    <div>
      <p class="kicker">${G.kicker}</p>
      <h1>${G.h1}</h1>
      <p class="lead">${G.lead}</p>
      <div class="ctas"><a class="btn primary" href="studio.html?lang=${lang}#styles">${G.make}${svg(ICON.arrow, "ico sm")}</a><a class="btn" href="#${lang}-examples">${G.see}</a></div>
    </div>
    <div class="fan">${fan}</div>
  </div></section>

  <div class="wrap">
    <div class="feats">
      ${feats}
    </div>

    <section class="part" id="${lang}-examples">
      <div class="head"><div><h2>${G.examples}</h2><p class="sub">${G.examplesSub}</p></div></div>
      <div class="chips exchips" role="group" aria-label="${esc(U.filterLabel)}">${exChips}</div>
      ${examples}
    </section>

    <section class="part" id="${lang}-styles">
      <div class="head"><div><h2>${G.styles}</h2><p class="sub">${G.stylesSub}</p></div><div class="chips stchips" role="group" aria-label="${esc(U.filterLabel)}">${chips}</div></div>
      <div class="sts">
      ${styles}
      </div>
    </section>

    <section class="part" id="${lang}-layouts">
      <div class="head"><div><h2>${G.layouts}</h2><p class="sub">${G.layoutsSub}</p></div></div>
      <div class="sets">
      ${layouts}
      </div>
    </section>

    <div class="tip">${svg(ICON.print)}<div><b class="tt">${G.tipTitle}</b><p>${G.tip}</p></div></div>
  </div>
  </main>

  <footer><div class="wrap"><span>${G.foot}</span><nav><a href="CREDITS.md">${G.credits}</a></nav></div></footer>
</div>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 32 32%27%3E%3Ccircle cx=%2711%27 cy=%2716%27 r=%277.5%27 fill=%27none%27 stroke=%27%23b0432b%27 stroke-width=%273.2%27/%3E%3Ccircle cx=%2721%27 cy=%2716%27 r=%277.5%27 fill=%27none%27 stroke=%27%23b0432b%27 stroke-width=%273.2%27/%3E%3C/svg%3E">
<meta name="theme-color" content="#f4f1ec" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#141210" media="(prefers-color-scheme: dark)">
<title>${GALLERY.en.title}</title>
<meta name="description" content="Printable A4 habit trackers with Stoic and other quotes and public-domain paintings: ${nS} ready-made styles, ${nL} page layouts, and a studio to make your own.">
<!-- Generated by tools/build-examples.js; edit that script (and src/gallery.css, src/gallery.js), not this file. -->
<script>
  // The studio used to live here: its links (#style/<id>, #example/<slug>, #<theme>/<layout>, ?mode=…) go on to studio.html.
  if (/^#[\\w-]+\\/[\\w-]+$/.test(location.hash) || /[?&]mode=/.test(location.search)) location.replace("studio.html" + location.search + location.hash);
  // the same language as the studio, before the page is drawn
  let s = null; try { s = JSON.parse(localStorage.getItem("chain-studio:lang")); } catch (e) {}
  if ((new URLSearchParams(location.search).get("lang") || (/^#(\\w+)-/.exec(location.hash) || [])[1] || s || (/^tr\\b/i.test(navigator.language || "") ? "tr" : "en")) === "tr") document.documentElement.dataset.lang = "tr";
</script>
<script src="src/appearance.js"></script>
<link rel="stylesheet" href="src/gallery.css">
<script type="application/json" id="titles">${JSON.stringify(Object.fromEntries(LANGS.map(l => [l, GALLERY[l].title])))}</script>
</head>
<body>
${LANGS.map(block).join("\n")}
<script src="src/gallery.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(ROOT, "index.html"), html);
console.log(`${C.examples.length} examples × ${LANGS.length} languages + index.html (the gallery) written`);
