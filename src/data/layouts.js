// The 22 page layouts and the CSS each one prints with. `group` is how the studio groups them;
// `set` (1–4) picks which built-in theme lends its quote slots to themes that have no picks.
// Layout code lives in src/engine.js; `base` is shared by all layouts.
// Every user-facing string is { en, tr }. Edit freely; no build step is needed.
"use strict";
(globalThis.CHAIN ??= {}).layoutGroups = {
  calendar: { en: "Calendars", tr: "Takvim" },
  days: { en: "Day boxes", tr: "Gün kutuları" },
  shapes: { en: "Shapes", tr: "Şekiller" },
  cutout: { en: "Cut out and use", tr: "Kes ve kullan" },
};

// Themes are shown in two groups: plain ones (set 1, no paintings) and the painters' ones.
CHAIN.themeGroups = {
  plain: { en: "Plain", tr: "Sade" },
  painters: { en: "Painters", tr: "Ressamlar" },
};

CHAIN.layouts = [
  {"id": "monthly", "set": 1, "group": "calendar", "landscape": false, "name": {"en": "Month by Month", "tr": "Ay Ay"}, "desc": {"en": "A step for each month, with two matching quotes beside it.", "tr": "Her aya bir adım; ayın yanında o adıma uyan iki söz."}},
  {"id": "milestones", "set": 1, "group": "calendar", "landscape": false, "name": {"en": "Milestones", "tr": "Kilometre Taşları"}, "desc": {"en": "Eight quotes tied to eight waypoint days.", "tr": "Sekiz söz, sekiz durak gününe bağlı."}},
  {"id": "snake", "set": 1, "group": "shapes", "landscape": false, "name": {"en": "Snake Chain", "tr": "Yılan Zincir"}, "desc": {"en": "The links wind down the page, with a quote at every turn.", "tr": "Halkalar kıvrılarak iner; her kıvrımda bir söz."}},
  {"id": "manifesto", "set": 1, "group": "days", "landscape": false, "name": {"en": "Manifesto", "tr": "Manifesto"}, "desc": {"en": "One big quote, a square for every day and a six-point manifesto.", "tr": "Büyük bir söz, her güne bir kare ve altı maddelik bir manifesto."}},
  {"id": "notebook", "set": 1, "group": "calendar", "landscape": true, "name": {"en": "Landscape Notebook", "tr": "Yatay Defter"}, "desc": {"en": "A4 landscape; months side by side, quotes beneath them.", "tr": "A4 yatay; aylar yan yana, sözler altlarında."}},
  {"id": "cover", "set": 2, "group": "days", "landscape": false, "name": {"en": "Cover", "tr": "Kapak"}, "desc": {"en": "A full-width painting with a quote over it; a box for every day below.", "tr": "Tam sayfa tablo, üstünde söz; altında her güne bir kutu."}},
  {"id": "mosaic", "set": 2, "group": "days", "landscape": false, "name": {"en": "Mosaic", "tr": "Mozaik"}, "desc": {"en": "Squares drawn over the painting; the whole painting stays visible.", "tr": "Tablonun üstüne çizilmiş kareler; tablo bütünüyle görünür."}},
  {"id": "rings", "set": 2, "group": "shapes", "landscape": false, "name": {"en": "Rings", "tr": "Halka"}, "desc": {"en": "Rings around the painting; the days run from the outside in.", "tr": "Tablonun çevresinde halkalar; günler dıştan içe."}},
  {"id": "museum-wall", "set": 2, "group": "calendar", "landscape": false, "name": {"en": "Museum Wall", "tr": "Müze Duvarı"}, "desc": {"en": "A framed painting on the wall, museum labels and framed months.", "tr": "Duvara asılı çerçeveli tablo, müze etiketleri ve çerçeveli aylar."}},
  {"id": "triptych", "set": 2, "group": "calendar", "landscape": true, "name": {"en": "Triptych", "tr": "Triptik"}, "desc": {"en": "A4 landscape; arched panels, each month with its own painting.", "tr": "A4 yatay; kemerli panolar, her ayın kendi tablosu."}},
  {"id": "book-of-hours", "set": 3, "group": "calendar", "landscape": false, "name": {"en": "Book of Hours", "tr": "Saatler Kitabı"}, "desc": {"en": "Like a medieval prayer book: a decorated initial, an arched miniature for every month and red quotes.", "tr": "Ortaçağ dua kitabı gibi: süslü baş harf, her ayın kemerli minyatürü ve kırmızı sözler."}},
  {"id": "film-strip", "set": 3, "group": "days", "landscape": false, "name": {"en": "Film Strip", "tr": "Film Şeridi"}, "desc": {"en": "Days as film frames; perforated strips side by side, a painting on top.", "tr": "Günler film kareleri; delikli şeritler yan yana, üstte tablo."}},
  {"id": "spiral", "set": 3, "group": "shapes", "landscape": false, "name": {"en": "Spiral", "tr": "Sarmal"}, "desc": {"en": "Days on a spiral turning inward, with the painting at its centre.", "tr": "Günler dıştan içe dönen bir sarmalda; merkezde tablo."}},
  {"id": "honeycomb", "set": 3, "group": "days", "landscape": false, "name": {"en": "Honeycomb", "tr": "Petek"}, "desc": {"en": "A natural-history plate with hexagonal days below it, like a honeycomb.", "tr": "Bir doğa bilimi levhası ve altında bal peteği gibi altıgen günler."}},
  {"id": "weeks", "set": 3, "group": "calendar", "landscape": true, "name": {"en": "Weeks", "tr": "Haftalar"}, "desc": {"en": "A4 landscape; a panorama on top, the weeks column by column below.", "tr": "A4 yatay; üstte panorama, altında haftalar sütun sütun."}},
  {"id": "staircase", "set": 4, "group": "shapes", "landscape": false, "name": {"en": "Staircase", "tr": "Merdiven"}, "desc": {"en": "The days are the steps of a rising staircase; the last day is the summit.", "tr": "Günler yükselen bir merdivenin basamakları; son gün zirve."}},
  {"id": "journey", "set": 4, "group": "shapes", "landscape": false, "name": {"en": "Journey", "tr": "Yolculuk"}, "desc": {"en": "A winding road with a quote at every bend.", "tr": "Kıvrılan bir yol; her dönemeçte bir söz."}},
  {"id": "journal", "set": 4, "group": "days", "landscape": false, "name": {"en": "Journal", "tr": "Günlük"}, "desc": {"en": "A line for every day: a checkbox and a line for notes.", "tr": "Her gün bir satır: işaret kutusu ve not çizgisi."}},
  {"id": "ruler", "set": 4, "group": "days", "landscape": false, "name": {"en": "Ruler", "tr": "Cetvel"}, "desc": {"en": "A large painting and quote; below, the days are the ticks of a ruler.", "tr": "Büyük tablo ve söz; altında günler bir cetvelin çentikleri."}},
  {"id": "bookmarks", "set": 4, "group": "cutout", "landscape": false, "name": {"en": "Bookmarks", "tr": "Ayraçlar"}, "desc": {"en": "A bookmark for every month to cut out and keep in your book, with its painting and quote.", "tr": "Her ay kesilip kitaba konacak bir ayraç; tablosu ve sözüyle."}},
  {"id": "year", "set": 4, "group": "calendar", "landscape": false, "name": {"en": "A Year", "tr": "Bir Yıl"}, "desc": {"en": "Up to a whole year on one page: small months side by side, with a painting band if you like and a line under each month.", "tr": "Bir yıla kadar tek sayfada: yan yana küçük aylar; istersen bir tablo şeridi ve her ayın altında bir satır."}},
  {"id": "framed", "set": 2, "group": "calendar", "landscape": false, "name": {"en": "Painting and Calendar", "tr": "Tablo ve Takvim"}, "desc": {"en": "A large painting, the title with one quote, and plain month calendars side by side, each with its own quote.", "tr": "Büyük bir tablo, tek bir sözle başlık ve yan yana sade ay takvimleri; her ayın kendi sözüyle."}},
];

CHAIN.styles = {
  "base": `
  @page { size: A4 %%ORIENT%%; margin: 0; }
  :root {
    --paper:#fff; --q-style:italic; --q-weight:400; --qb-weight:500; --q-scale:1; --num-scale:1; --num-weight:600;
    --mk-radius:50%; --mk-bw:.35mm; --mk-style:solid; --mk-color:var(--soft); --sq-radius:1.2mm;
    --h1-weight:800; --h1-scale:1; --h1-em-style:italic; --h1-em-weight:500; --mname-scale:1; --mname-weight:600;
    --qcolor:#3d3731; --we-color:var(--accent); --we-bg:var(--tint); --ms-color:var(--accent);
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  em.e { font-style: italic; color: var(--accent); }
  html, body { background: #e9e5df; }
  body { font-family: var(--sans); color: var(--ink); -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  .toolbar { max-width: %%W%%; margin: 8mm auto 0; display: flex; flex-wrap: wrap; gap: 8px 12px; align-items: center; justify-content: space-between; padding: 0 2mm; font: 13px system-ui, sans-serif; color: #5d554d; }
  .toolbar .hint { flex: 1 1 260px; }
  .toolbar .acts { display: flex; gap: 8px; align-items: center; margin-left: auto; }
  .toolbar a { color: inherit; font-weight: 600; text-decoration: none; }
  .toolbar a:hover { text-decoration: underline; }
  .toolbar .acts a { border: 1px solid currentColor; border-radius: 999px; padding: 8px 16px; }
  .toolbar .acts a:hover { text-decoration: none; background: rgba(0, 0, 0, .05); }
  .toolbar button { font: 600 13px system-ui, sans-serif; color: #fff; background: var(--accent); border: 0; border-radius: 999px; padding: 9px 18px; cursor: pointer; }
  .page { width: %%W%%; height: %%H%%; margin: 5mm auto 12mm; background: var(--paper); display: flex; flex-direction: column; box-shadow: 0 2mm 9mm rgba(0,0,0,.13); overflow: hidden; }
  @media print { html, body { background: #fff; } .toolbar { display: none; } .page { margin: 0; box-shadow: none; } }

  .kicker { font-family: var(--sans); font-size: 7.5pt; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--accent); }
  h1 { font-family: var(--display); font-weight: var(--h1-weight); font-size: calc(34pt * var(--h1-scale)); line-height: 1; letter-spacing: -.01em; margin-top: 1.5mm; }
  h1 em { font-style: var(--h1-em-style); font-weight: var(--h1-em-weight); color: var(--accent); }
  .range { font-size: 9pt; color: var(--muted); margin-top: 2mm; }
  .range b { color: var(--ink); font-weight: 600; }
  cite, figcaption { display: block; font-family: var(--sans); font-style: normal; font-size: 6pt; font-weight: 600; letter-spacing: .17em; text-transform: uppercase; color: var(--muted); margin-top: 1.4mm; }

  .wd { display: grid; grid-template-columns: repeat(7, 1fr); }
  .wd span { text-align: center; font-family: var(--sans); font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
  .wd span.we { color: var(--we-color); }
  .grid { display: grid; grid-template-columns: repeat(7, 1fr); }
  .day { position: relative; display: grid; place-items: center; }
  .grid .day.we { background: var(--we-bg); }
  .grid .day:not(.empty)::before { content: ""; position: absolute; top: 50%; left: 0; right: 0; height: .5mm; transform: translateY(-50%); background: var(--line); }
  .grid .day.first::before { left: 50%; }
  .grid .day.last::before { right: 50%; }
  .ring { position: relative; z-index: 1; border-radius: var(--mk-radius); border: var(--mk-bw) var(--mk-style) var(--mk-color); background: var(--paper); display: grid; place-items: center; font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); line-height: 1; }
  .day.we .ring { color: var(--we-color); }
  .day.final .ring { border-color: var(--accent); background: var(--accent-soft); }
`,
  "monthly": `
  .page { padding: 11mm 13mm 10mm; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; }
  .opener { max-width: 74mm; border-left: .7mm solid var(--accent); padding: .5mm 0 .5mm 4mm; }
  .opener blockquote { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--qb-weight); font-size: calc(12.5pt * var(--q-scale)); line-height: 1.3; }
  .months { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin-top: 8mm; }
  .month { display: grid; grid-template-columns: 52mm 1fr; gap: 5mm; }
  .month aside { border-right: .3mm solid var(--line); padding-right: 5mm; display: flex; flex-direction: column; gap: 3.2mm; }
  .theme { font-family: var(--sans); font-size: 7pt; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: var(--accent); }
  .mname { font-family: var(--display-alt, var(--display)); font-weight: var(--mname-weight); font-size: calc(19pt * var(--mname-scale)); line-height: 1; margin-top: -1.5mm; }
  .mname small { font-family: var(--sans); font-size: 7.5pt; letter-spacing: .18em; color: var(--muted); margin-left: 1.5mm; font-weight: 600; }
  .q p { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); font-size: calc(8.4pt * var(--q-scale)); line-height: 1.32; color: var(--qcolor); }
  .wd { height: 4.5mm; } .wd span { font-size: 6.5pt; }
  .grid { grid-auto-rows: 13mm; }
  .ring { width: 10mm; height: 10mm; font-size: calc(11.5pt * var(--num-scale)); }
  .idx { position: absolute; top: .8mm; right: 1.1mm; font-family: var(--sans); font-size: 5.3pt; color: var(--soft); font-weight: 500; z-index: 1; }
  .motto { margin-top: 6mm; padding: 5mm 10mm 0; border-top: .3mm solid var(--line); text-align: center; }
  .motto blockquote { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--qb-weight); font-size: calc(14pt * var(--q-scale)); line-height: 1.3; text-wrap: balance; }
  .motto cite { color: var(--accent); margin-top: 2.2mm; }
`,
  "milestones": `
  .page { padding: 11mm 13mm 10mm; }
  .top { display: flex; align-items: flex-end; justify-content: space-between; padding-bottom: 6mm; border-bottom: .3mm solid var(--line); }
  .badge { text-align: right; }
  .badge svg { width: 42mm; height: auto; display: block; margin-left: auto; }
  .badge svg .c1 { stroke: var(--ink); } .badge svg .c2 { stroke: var(--accent); }
  .badge .big { font-family: var(--display); font-weight: var(--h1-weight); font-size: 26pt; line-height: 1; margin-top: 1.5mm; }
  .badge .big small { font-family: var(--sans); font-size: 9pt; font-weight: 600; color: var(--muted); letter-spacing: .12em; margin-left: 1mm; }
  .body { flex: 1; display: grid; grid-template-columns: 1fr 62mm; gap: 7mm; margin-top: 6mm; }
  .cal { display: flex; flex-direction: column; justify-content: space-between; }
  .mhead { display: flex; align-items: baseline; gap: 2mm; height: 7mm; }
  .mhead b { font-family: var(--display-alt, var(--display)); font-size: calc(15pt * min(var(--mname-scale), 1.2)); line-height: 1; font-weight: var(--mname-weight); }
  .mhead span { font-family: var(--sans); font-size: 7pt; font-weight: 600; letter-spacing: .18em; color: var(--muted); }
  .wd { height: 4mm; } .wd span { font-size: 6pt; letter-spacing: .12em; }
  .grid { grid-auto-rows: 12.6mm; }
  .ring { width: 9.6mm; height: 9.6mm; font-size: calc(11pt * var(--num-scale)); }
  .day.ms .ring { border-color: var(--accent); }
  .day.ms .pin { position: absolute; z-index: 2; top: .2mm; right: calc(50% - 6.6mm); width: 4.2mm; height: 4.2mm; border-radius: 50%; background: var(--accent); color: #fff; font: 600 6pt var(--sans); display: grid; place-items: center; box-shadow: 0 0 0 .5mm var(--paper); }
  .path { border-left: .3mm solid var(--line); padding-left: 6mm; display: flex; flex-direction: column; }
  .path h2 { font-family: var(--sans); font-size: 7pt; font-weight: 600; letter-spacing: .24em; text-transform: uppercase; color: var(--accent); }
  .path .sub { font-family: var(--serif); font-style: var(--q-style); font-size: calc(9pt * var(--q-scale)); color: var(--muted); margin-top: 1mm; }
  .path ol { list-style: none; flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin-top: 4mm; position: relative; }
  .path ol::before { content: ""; position: absolute; left: 2.3mm; top: 2mm; bottom: 2mm; border-left: .35mm dashed var(--soft); }
  .path li { position: relative; padding-left: 7.5mm; }
  .path li .n { position: absolute; left: 0; top: 0; width: 4.8mm; height: 4.8mm; border-radius: 50%; background: var(--accent); color: #fff; font: 600 6.5pt var(--sans); display: grid; place-items: center; box-shadow: 0 0 0 .8mm var(--paper); }
  .path li .when { font-family: var(--sans); font-size: 6.3pt; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); line-height: 4.8mm; }
  .path li p { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); font-size: calc(8.6pt * var(--q-scale)); line-height: 1.3; color: var(--qcolor); margin-top: .6mm; }
  .path li cite { font-size: 5.6pt; margin-top: 1mm; }
  .path li.last p { font-weight: var(--qb-weight); font-size: calc(9.4pt * var(--q-scale)); color: var(--ink); }
`,
  "snake": `
  :root { --cell: 17mm; --rowH: 14mm; --gapH: 12mm; }
  .page { padding: 11mm 13mm 10mm; }
  .top { text-align: center; }
  .kicker { letter-spacing: .26em; }
  .snake { flex: 1; display: flex; flex-direction: column; justify-content: center; width: calc(var(--cell) * 10); margin: 0 auto; }
  .row { position: relative; display: grid; grid-template-columns: repeat(10, var(--cell)); height: var(--rowH); }
  .row::before { content: ""; position: absolute; top: 50%; left: calc(var(--cell) / 2); right: calc(var(--cell) / 2); height: .55mm; transform: translateY(-50%); background: var(--line); }
  .row.turn-r::after, .row.turn-l::after { content: ""; position: absolute; top: calc(50% - .275mm); height: calc(var(--rowH) + var(--gapH) + .55mm); width: calc(var(--cell) / 2 + 5mm); border: .55mm solid var(--line); }
  .row.turn-r::after { left: calc(100% - var(--cell) / 2); border-left: 0; border-radius: 0 13mm 13mm 0; }
  .row.turn-l::after { right: calc(100% - var(--cell) / 2); border-right: 0; border-radius: 13mm 0 0 13mm; }
  .snake .day { z-index: 1; }
  .ring { width: 9.2mm; height: 9.2mm; font-size: calc(11pt * var(--num-scale)); }
  .day .wk { position: absolute; bottom: .1mm; left: 0; right: 0; text-align: center; font-family: var(--sans); font-size: 5pt; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--soft); }
  .day.we .wk { color: var(--we-color); opacity: .6; }
  .day .mon { position: absolute; top: -.6mm; left: 0; right: 0; text-align: center; font-family: var(--sans); font-size: 5.6pt; font-weight: 600; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .day.mstart .ring { border-color: var(--ms-color); }
  .day .n { position: absolute; top: .2mm; right: 1mm; font-family: var(--sans); font-size: 5pt; color: var(--soft); }
  .gap { height: var(--gapH); display: flex; align-items: center; justify-content: center; padding: 0 12mm; text-align: center; }
  .gap p { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); font-size: calc(9.2pt * var(--q-scale)); line-height: 1.26; color: var(--qcolor); text-wrap: balance; }
  .gap p cite { display: inline; font-size: 5.6pt; color: var(--accent); margin: 0 0 0 1.5mm; white-space: nowrap; }
  .foot { text-align: center; font-family: var(--sans); font-size: 6.5pt; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--muted); }
  .foot b { color: var(--accent); }
`,
  "manifesto": `
  .page { padding: 11mm 13mm 10mm; justify-content: space-between; }
  .label { font-family: var(--sans); font-size: 7pt; font-weight: 600; letter-spacing: .26em; text-transform: uppercase; color: var(--accent); }
  .top { display: flex; align-items: baseline; justify-content: space-between; padding-bottom: 3mm; border-bottom: .6mm solid var(--ink); }
  .top h1 { font-size: calc(22pt * var(--h1-scale)); margin-top: 0; }
  .top .meta { font-size: 8pt; color: var(--muted); text-align: right; }
  .top .meta b { color: var(--ink); font-weight: 600; }
  .hero { text-align: center; padding: 0 6mm; }
  .hero blockquote { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--qb-weight); line-height: 1.2; margin-top: 3mm; text-wrap: balance; }
  .hero blockquote b { font-style: normal; font-weight: 800; color: var(--accent); }
  .hero cite { font-size: 6.5pt; letter-spacing: .2em; margin-top: 2.5mm; }
  .life .cap { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2mm; }
  .life .cap span { font-size: 7pt; color: var(--muted); }
  .squares { display: grid; grid-template-columns: repeat(15, 1fr); gap: 1.3mm; }
  .sq { aspect-ratio: 5 / 6; position: relative; border: var(--mk-bw) var(--mk-style) var(--mk-color); border-radius: var(--sq-radius); display: grid; place-items: center; font-family: var(--num); font-size: calc(10pt * var(--num-scale)); font-weight: var(--num-weight); }
  .sq.we { background: var(--we-bg); color: var(--we-color); }
  .sq .tag { position: absolute; top: .5mm; left: .8mm; font: 600 4.6pt var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent); }
  .sq .wk { position: absolute; bottom: .4mm; right: .8mm; font: 500 4.4pt var(--sans); color: var(--soft); }
  .sq.mstart { border-color: var(--ms-color); }
  .sq.final { border-color: var(--accent); border-width: max(var(--mk-bw), .55mm); background: var(--accent-soft); }
  .manifesto { display: grid; grid-template-columns: 1fr 1fr; column-gap: 10mm; }
  .item { display: grid; grid-template-columns: 10mm 1fr; padding: 4.2mm 0; border-top: .3mm solid var(--line); }
  .item .rn { font-family: var(--display); font-size: 14pt; font-weight: 600; color: var(--accent); line-height: 1.1; }
  .item p { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); font-size: calc(10.4pt * var(--q-scale)); line-height: 1.32; color: var(--qcolor); }
  .item cite { font-size: 5.8pt; letter-spacing: .16em; margin-top: 1.2mm; }
  .closing { text-align: center; padding-top: 4mm; border-top: .6mm solid var(--ink); }
  .closing blockquote { font-family: var(--serif); font-weight: 600; font-size: calc(13.5pt * var(--q-scale)); line-height: 1.3; text-wrap: balance; }
  .closing cite { font-size: 6.5pt; letter-spacing: .2em; color: var(--accent); margin-top: 1.8mm; }
`,
  "notebook": `
  .page { padding: 10mm 12mm 9mm; }
  .top { display: flex; align-items: flex-end; justify-content: space-between; gap: 12mm; }
  .kicker { font-size: 7pt; }
  h1 { font-size: calc(30pt * var(--h1-scale)); margin-top: 1.2mm; }
  .range { font-size: 8.5pt; margin-top: 1.8mm; }
  .opener { max-width: 115mm; text-align: right; border-right: .7mm solid var(--accent); padding-right: 4mm; }
  .opener blockquote { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--qb-weight); font-size: calc(12.5pt * var(--q-scale)); line-height: 1.28; }
  figcaption { font-size: 5.8pt; margin-top: 1.2mm; }
  .cols { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 7mm; }
  .col { display: flex; flex-direction: column; padding: 0 6mm; border-left: .3mm solid var(--line); }
  .col:first-child { padding-left: 0; border-left: 0; }
  .col:last-child { padding-right: 0; }
  .chead { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 2.5mm; }
  .chead .mname { font-family: var(--display-alt, var(--display)); font-weight: var(--mname-weight); font-size: calc(17pt * var(--mname-scale)); line-height: 1; }
  .chead .mname small { font-family: var(--sans); font-size: 7pt; font-weight: 600; letter-spacing: .18em; color: var(--muted); margin-left: 1.5mm; }
  .chead .theme { font-family: var(--sans); font-size: 6.8pt; font-weight: 600; letter-spacing: .22em; text-transform: uppercase; color: var(--accent); }
  .wd { height: 4mm; } .wd span { font-size: 5.8pt; letter-spacing: .1em; }
  .grid { grid-auto-rows: 15.4mm; }
  .grid .day:not(.empty)::before { height: .45mm; }
  .ring { width: 10.2mm; height: 10.2mm; font-size: calc(11.5pt * var(--num-scale)); }
  .qs { margin-top: auto; padding-top: 5mm; display: flex; flex-direction: column; gap: 3.5mm; }
  .qs p { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); font-size: calc(9.8pt * var(--q-scale)); line-height: 1.32; color: var(--qcolor); }
  .qs cite { font-size: 5.8pt; margin-top: 1.2mm; }
  .motto { margin-top: 5mm; padding-top: 3.5mm; border-top: .3mm solid var(--line); display: flex; align-items: baseline; justify-content: center; gap: 4mm; text-align: center; }
  .motto blockquote { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--qb-weight); font-size: calc(12.5pt * var(--q-scale)); }
  .motto cite { color: var(--accent); margin-top: 0; white-space: nowrap; }
  .motto blockquote::before { display: none !important; }
`,
  "cover": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 0; }
  .hero { position: relative; height: 150mm; flex: none; overflow: hidden; background: var(--hero-bg); }
  .hero .shade { position: absolute; inset: 0; background: linear-gradient(180deg, transparent 42%, var(--shade-to, var(--paper)) 100%); }
  .hero-txt { position: absolute; left: 13mm; right: 13mm; bottom: 4mm; }
  .hero-txt h1 { font-size: calc(46pt * var(--h1-scale)); }
  .over { position: absolute; top: 11mm; right: 11mm; max-width: 80mm; padding: 4mm 5mm 3.5mm; background: color-mix(in srgb, var(--paper) 90%, transparent); border-left: .9mm solid var(--accent); }
  .over p { font-size: calc(11.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .body1 { flex: 1; display: flex; flex-direction: column; padding: 5mm 13mm 8mm; }
  .cap { display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 2.2mm; font-family: var(--sans); font-size: 7pt; color: var(--muted); }
  .cap b { color: var(--accent); letter-spacing: .24em; text-transform: uppercase; font-weight: 600; }
  .cells { display: grid; grid-template-columns: repeat(15, 1fr); gap: 1.4mm; }
  .cell { aspect-ratio: 1; position: relative; display: grid; place-items: center; border: var(--mk-bw) var(--mk-style) var(--mk-color); border-radius: var(--mk-radius); background: var(--paper); font-family: var(--num); font-weight: var(--num-weight); font-size: calc(10pt * var(--num-scale)); color: var(--ink); line-height: 1; }
  .cell.we { background: var(--we-bg); color: var(--we-color); }
  .cell .tag { position: absolute; top: .5mm; left: 0; right: 0; text-align: center; font: 600 4.6pt var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent); }
  .cell .wk { position: absolute; bottom: .5mm; left: 0; right: 0; text-align: center; font: 500 4.4pt var(--sans); color: var(--soft); }
  .cell.mstart { border-color: var(--ms-color); }
  .cell.final { border-color: var(--accent); background: var(--accent-soft); }
  .duo { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; align-content: center; }
  .duo > div { border-top: .3mm solid var(--line); padding-top: 3mm; }
  .duo .qtxt { font-size: calc(10.5pt * var(--q-scale)); }
`,
  "mosaic": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 0; }
  .mhead2 { padding: 11mm 13mm 6mm; display: flex; justify-content: space-between; align-items: flex-end; gap: 8mm; flex: none; }
  .mhead2 h1 { font-size: calc(34pt * var(--h1-scale)); }
  .mhead2 .note { max-width: 66mm; text-align: right; font-family: var(--sans); font-size: 7pt; color: var(--muted); line-height: 1.45; }
  .mosaic { position: relative; flex: none; height: 194mm; background: var(--hero-bg); }
  .tiles { position: absolute; inset: 9mm 8mm; display: grid; grid-template-columns: repeat(10, 1fr); grid-template-rows: repeat(9, 1fr); gap: 1.7mm; }
  .tile { position: relative; border: .45mm solid color-mix(in srgb, var(--paper) 80%, transparent); border-radius: 1mm; display: grid; place-items: center; }
  .tile .dot { width: 11.2mm; height: 11.2mm; border-radius: var(--mk-radius); background: var(--paper); border: var(--mk-bw) var(--mk-style) var(--mk-color); display: flex; flex-direction: column; align-items: center; justify-content: center; font-family: var(--num); font-weight: var(--num-weight); font-size: calc(11pt * var(--num-scale)); color: var(--ink); line-height: 1; box-shadow: 0 .4mm 1.2mm rgba(0,0,0,.35); }
  .tile.we .dot { color: var(--we-color); background: color-mix(in srgb, var(--we-bg) 60%, var(--paper)); }
  .tile .dot small { font: 600 4.2pt var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); margin-top: .5mm; }
  .tile .tag { position: absolute; top: .9mm; left: .9mm; padding: .3mm 1mm; border-radius: .6mm; background: var(--accent); color: #fff; font: 600 4.8pt var(--sans); letter-spacing: .1em; text-transform: uppercase; }
  .tile .n { position: absolute; top: .9mm; right: .9mm; padding: .3mm .9mm; border-radius: .6mm; background: color-mix(in srgb, var(--paper) 85%, transparent); font: 600 4.6pt var(--sans); color: var(--ink); }
  .tile.mstart .dot { border-color: var(--ms-color); border-width: max(var(--mk-bw), .5mm); }
  .tile.final { border-color: var(--accent); border-width: .7mm; }
  .tile.final .dot { background: var(--accent-soft); border-color: var(--accent); }
  .mfoot { flex: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 3mm 18mm 6mm; }
  .mfoot .qtxt { font-size: calc(14pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; }
  .mfoot cite { color: var(--accent); margin-top: 2mm; }
  .mfoot .credit { margin-top: 3.5mm; }
`,
  "rings": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 8mm; }
  .head3 { position: relative; text-align: center; }
  .head3 h1 { font-size: calc(30pt * var(--h1-scale)); }
  .orbit { position: relative; width: 184mm; height: 184mm; margin-top: 5mm; flex: none; }
  .orbit svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .orbit .track { fill: none; stroke: var(--line); stroke-width: .5; }
  .orbit .disc { position: absolute; left: 36mm; top: 36mm; width: 112mm; height: 112mm; border-radius: 50%; box-shadow: 0 0 0 1mm var(--paper), 0 0 0 1.4mm var(--accent); background: var(--hero-bg); }
  .orbit .disc .clip { clip-path: circle(50% at 50% 50%); border-radius: 50%; }
  .orbit .core { position: absolute; left: 67mm; top: 67mm; width: 50mm; height: 50mm; border-radius: 50%; background: var(--paper); display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 6mm; box-shadow: 0 0 0 .4mm var(--accent); }
  .orbit .core .qtxt { font-size: calc(9.4pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; }
  .orbit .core cite { font-size: 5pt; margin-top: 1.2mm; color: var(--accent); }
  .orbit .day { position: absolute; z-index: 1; }
  .orbit .o .ring { width: 9.2mm; height: 9.2mm; font-size: calc(9pt * var(--num-scale)); }
  .orbit .i .ring { width: 8.4mm; height: 8.4mm; font-size: calc(8.2pt * var(--num-scale)); }
  .orbit .day.we .ring { background: var(--we-bg); }
  .orbit .mon { position: absolute; z-index: 2; font: 600 5.4pt var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--accent); white-space: nowrap; }
  .trio { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 7mm; align-content: center; }
  .trio > div { border-top: .3mm solid var(--line); padding-top: 2.6mm; }
  .trio .qtxt { font-size: calc(9.4pt * var(--q-scale)); }
`,
  "museum-wall": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 12mm 14mm 9mm; background: var(--wall, color-mix(in srgb, var(--tint) 75%, var(--paper))); }
  .whead { position: relative; text-align: center; }
  .whead h1 { font-size: calc(30pt * var(--h1-scale)); }
  .hang { position: relative; }
  .hang::before { content: ""; position: absolute; left: 50%; top: -7mm; height: 7mm; border-left: .25mm solid var(--muted); }
  .hang::after { content: ""; position: absolute; left: calc(50% - .9mm); top: -8.3mm; width: 1.8mm; height: 1.8mm; border-radius: 50%; background: var(--muted); }
  .frame { background: var(--paper); padding: 4mm; border: 4.5mm solid var(--frame, #2a221b); box-shadow: inset 0 0 0 .3mm rgba(0,0,0,.25), 0 1.5mm 3mm rgba(0,0,0,.22); }
  .main { margin: 15mm auto 0; width: 158mm; }
  .main .pic { position: relative; height: 98mm; }
  .wall-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10mm; margin-top: 9mm; align-items: start; }
  .plaque { background: var(--paper); padding: 4mm 5mm; box-shadow: 0 .6mm 1.6mm rgba(0,0,0,.18); border-top: .8mm solid var(--accent); }
  .plaque .who { font-family: var(--sans); font-size: 6.4pt; font-weight: 600; letter-spacing: .14em; text-transform: uppercase; color: var(--ink); }
  .plaque .what { font-family: var(--serif); font-style: italic; font-size: 8pt; color: var(--muted); margin-top: .6mm; }
  .plaque .lic { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); margin-top: .6mm; }
  .plaque .qtxt { font-size: calc(9.8pt * var(--q-scale)); margin-top: 2.4mm; }
  .cals { display: grid; grid-template-columns: repeat(3, 1fr); gap: 7mm; margin-top: 17mm; }
  .cals .frame { padding: 2.6mm 2.4mm 2.2mm; border-width: 1.6mm; }
  .cals .mn { font-family: var(--display); font-size: 11pt; font-weight: var(--h1-weight); line-height: 1; margin-bottom: 1.2mm; display: flex; justify-content: space-between; align-items: baseline; }
  .cals .mn small { font-family: var(--sans); font-size: 5.6pt; color: var(--muted); letter-spacing: .14em; font-weight: 600; }
  .cals .wd { height: 3.2mm; } .cals .wd span { font-size: 4.4pt; letter-spacing: .04em; }
  .cals .grid { grid-auto-rows: 7.2mm; }
  .cals .ring { width: 6.2mm; height: 6.2mm; font-size: calc(7.2pt * var(--num-scale)); }
`,
  "triptych": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 9mm 11mm 7mm; }
  .top5 { position: relative; display: flex; align-items: flex-end; justify-content: space-between; gap: 12mm; }
  .top5 h1 { font-size: calc(30pt * var(--h1-scale)); margin-top: 1.2mm; }
  .top5 .range { font-size: 8.5pt; }
  .opener { max-width: 120mm; text-align: right; border-right: .8mm solid var(--accent); padding-right: 4mm; }
  .opener .qtxt { font-size: calc(12pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .panels { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 8mm; margin-top: 5mm; }
  .panel { display: flex; flex-direction: column; border: .3mm solid var(--line); border-radius: 41mm 41mm 1.5mm 1.5mm; padding: 3mm 4mm 4mm; }
  .arch { position: relative; height: 56mm; flex: none; border-radius: 38mm 38mm 0 0; background: var(--hero-bg); }
  .arch .clip { clip-path: inset(0 round 38mm 38mm 0 0); }
  .phead { display: flex; justify-content: space-between; align-items: baseline; margin: 3mm 0 1.5mm; }
  .phead b { font-family: var(--display); font-size: 15pt; font-weight: var(--h1-weight); line-height: 1; }
  .phead b small { font-family: var(--sans); font-size: 6.5pt; color: var(--muted); letter-spacing: .16em; margin-left: 1.2mm; font-weight: 600; }
  .phead span { font-family: var(--sans); font-size: 6.4pt; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--accent); }
  .wd { height: 3.6mm; } .wd span { font-size: 5.4pt; letter-spacing: .08em; }
  .grid { grid-auto-rows: 9.4mm; }
  .ring { width: 7.8mm; height: 7.8mm; font-size: calc(9pt * var(--num-scale)); }
  .pq { margin-top: auto; padding-top: 3mm; }
  .pq .qtxt { font-size: calc(8.8pt * var(--q-scale)); }
  .credit { margin-top: 3mm; text-align: center; }
`,
  "book-of-hours": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 13mm 15mm 11mm; position: relative; }
  .t1 .border { position: absolute; inset: 6mm; border: 1mm double var(--accent); pointer-events: none; }
  .t1 .border::after { content: ""; position: absolute; inset: 1.4mm; border: .25mm solid var(--gold, var(--soft)); }
  .ht { display: grid; grid-template-columns: auto 1fr; gap: 4mm; align-items: end; }
  .ht .initial { width: 24mm; height: 24mm; display: grid; place-items: center; background: var(--hero-bg); color: var(--gold, var(--accent-soft));
    font-family: var(--display); font-size: 42pt; line-height: 1; padding-bottom: 1.5mm;
    box-shadow: 0 0 0 .7mm var(--gold, var(--accent)), 0 0 0 1.5mm var(--paper), 0 0 0 1.8mm var(--accent); }
  .ht h1 { font-size: calc(32pt * var(--h1-scale)); }
  .ht h1 .rest { margin-left: -.5mm; }
  .rubric { margin-top: 4.5mm; text-align: center; padding: 0 8mm; }
  .rubric .qtxt { font-size: calc(10.5pt * var(--q-scale)); color: var(--accent); text-wrap: balance; }
  .rubric cite { margin-top: 1mm; }
  .bk { flex: 1; display: flex; flex-direction: column; justify-content: space-between; margin-top: 4.5mm; }
  .bk-m { display: grid; grid-template-columns: 40mm 1fr; gap: 6mm; }
  .mini { display: flex; flex-direction: column; gap: 1.2mm; }
  .mini .arch { position: relative; flex: 1; border-radius: 20mm 20mm 1mm 1mm; background: var(--hero-bg);
    box-shadow: 0 0 0 .5mm var(--gold, var(--accent)), 0 0 0 1.4mm var(--paper), 0 0 0 1.7mm var(--accent); }
  .mini .arch .clip { clip-path: inset(0 round 20mm 20mm 1mm 1mm); }
  .mini .cap { font-family: var(--sans); font-size: 5.2pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); text-align: center; }
  .bk-h { display: flex; justify-content: space-between; align-items: baseline; border-bottom: .3mm solid var(--line); padding-bottom: 1mm; }
  .bk-h b { font-family: var(--display-alt, var(--display)); font-size: calc(15pt * var(--mname-scale)); color: var(--accent); font-weight: var(--mname-weight); line-height: 1; }
  .bk-h b small { font-family: var(--sans); font-size: 6.5pt; color: var(--muted); letter-spacing: .16em; margin-left: 1.2mm; }
  .bk-h span { font-family: var(--sans); font-size: 6.4pt; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; color: var(--muted); }
  .bk-q { font-size: calc(8.4pt * var(--q-scale)); margin: 1.3mm 0 1.5mm; }
  .bk-q cite { display: inline; margin-left: 1.5mm; font-size: 5.3pt; }
  .t1 .wd { height: 3.8mm; } .t1 .wd span { font-size: 5.6pt; }
  .bk-foot { margin-top: 4mm; text-align: center; padding: 0 10mm; }
  .bk-foot .orn { font-size: 13pt; color: var(--accent); line-height: 1; }
  .bk-foot .qtxt { font-size: calc(12pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; margin-top: 1mm; }
  .bk-foot cite { color: var(--accent); }
  .bk-foot .credit { margin-top: 2.5mm; }
`,
  "film-strip": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .t2 .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; }
  .t2 .opener { max-width: 82mm; border-left: .8mm solid var(--accent); padding-left: 4mm; }
  .t2 .opener .qtxt { font-size: calc(11pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .banner { position: relative; height: 40mm; margin-top: 5mm; background: var(--ink); padding: 3.2mm 0; flex: none; }
  .banner::before, .banner::after { content: ""; position: absolute; left: 0; right: 0; height: 1.4mm;
    background: repeating-linear-gradient(90deg, var(--paper) 0 2mm, transparent 2mm 4.2mm); }
  .banner::before { top: .9mm; } .banner::after { bottom: .9mm; }
  .banner .win { position: relative; height: 100%; }
  .reel { flex: 1; display: grid; gap: 2.6mm; margin-top: 4.5mm; }
  .strip { position: relative; background: var(--ink); border-radius: .8mm; padding: 2mm 3.4mm; display: grid; gap: .8mm; }
  .strip::before, .strip::after { content: ""; position: absolute; top: 1.5mm; bottom: 1.5mm; width: 1.3mm;
    background: repeating-linear-gradient(180deg, var(--paper) 0 1.6mm, transparent 1.6mm 3.4mm); border-radius: .3mm; }
  .strip::before { left: 1mm; } .strip::after { right: 1mm; }
  .fr { position: relative; background: var(--paper); border-radius: .5mm; display: grid; place-items: center; }
  .fr.we { background: var(--we-bg); }
  .fr b { font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); line-height: 1; }
  .fr.we b { color: var(--we-color); }
  .fr i { position: absolute; top: .5mm; left: .8mm; font: 600 4.4pt var(--sans); font-style: normal; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .fr em { position: absolute; bottom: .4mm; right: .8mm; font: 600 4.2pt var(--sans); font-style: normal; color: var(--soft); }
  .fr.mstart { box-shadow: inset 0 0 0 .5mm var(--ms-color); }
  .fr.mstart i { color: var(--ms-color); }
  .fr.final { background: var(--accent-soft); box-shadow: inset 0 0 0 .6mm var(--accent); }
  .caps { display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; margin-top: 4.5mm; }
  .caps > div { border-top: .3mm solid var(--line); padding-top: 2.4mm; }
  .caps .qtxt { font-size: calc(9.6pt * var(--q-scale)); }
  .t2 .credit { margin-top: 3mm; }
`,
  "spiral": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .t3 .head { text-align: center; }
  .t3 .head h1 { font-size: calc(30pt * var(--h1-scale)); }
  .t3 .head .lead { max-width: 150mm; margin: 2.5mm auto 0; }
  .t3 .head .lead .qtxt { font-size: calc(10pt * var(--q-scale)); text-wrap: balance; }
  .spiral { position: relative; width: 184mm; height: 184mm; margin: 4mm auto 0; flex: none; }
  .spiral svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .spiral .track { fill: none; stroke: var(--line); stroke-width: .55; stroke-linecap: round; }
  .spiral .disc { position: absolute; border-radius: 50%; background: var(--hero-bg); box-shadow: 0 0 0 .9mm var(--paper), 0 0 0 1.3mm var(--accent); }
  .spiral .disc .clip { clip-path: circle(50% at 50% 50%); }
  .spiral .day { position: absolute; z-index: 1; }
  .spiral .day.we .ring { background: var(--we-bg); }
  .spiral .day.mstart .ring { border-color: var(--ms-color); }
  .spiral .mon { position: absolute; z-index: 2; transform: translate(-50%, -50%); font: 600 4.8pt var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); white-space: nowrap; background: var(--paper); padding: 0 .6mm; }
  .duo { flex: 1; display: grid; grid-template-columns: 1fr 1fr; gap: 9mm; align-content: center; }
  .duo > div { border-top: .3mm solid var(--line); padding-top: 2.6mm; }
  .duo .qtxt { font-size: calc(10pt * var(--q-scale)); }
`,
  "honeycomb": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .t4 .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; }
  .t4 .top h1 { font-size: calc(30pt * var(--h1-scale)); }
  .t4 .opener { max-width: 84mm; text-align: right; border-right: .8mm solid var(--accent); padding-right: 4mm; }
  .t4 .opener .qtxt { font-size: calc(10.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .plate { margin-top: 5mm; flex: none; border: .3mm solid var(--ink); padding: 2.4mm; background: var(--paper); }
  .plate .pic { position: relative; height: 88mm; background: var(--hero-bg); }
  .plate .legend { display: flex; justify-content: space-between; align-items: baseline; margin-top: 1.8mm; font-family: var(--sans); font-size: 6pt; letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
  .plate .legend b { color: var(--accent); font-weight: 700; }
  .hivewrap { flex: 1; display: flex; align-items: center; justify-content: center; }
  .hive { position: relative; }
  .hx { position: absolute; clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%); background: var(--mk-color); }
  .hx .in { position: absolute; inset: var(--mk-bw); clip-path: polygon(50% 0, 100% 25%, 100% 75%, 50% 100%, 0 75%, 0 25%);
    background: var(--paper); display: flex; flex-direction: column; align-items: center; justify-content: center;
    font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); line-height: 1; }
  .hx.we .in { background: var(--we-bg); color: var(--we-color); }
  .hx .in small { font: 600 4pt var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); margin-top: .4mm; }
  .hx.mstart { background: var(--ms-color); }
  .hx.mstart .in small { color: var(--ms-color); }
  .hx.final { background: var(--accent); } .hx.final .in { background: var(--accent-soft); }
  .t4 .foot { text-align: center; padding: 0 14mm; }
  .t4 .foot .qtxt { font-size: calc(12pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; }
  .t4 .foot cite { color: var(--accent); }
  .t4 .foot .credit { margin-top: 2.4mm; }
`,
  "weeks": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 0; }
  .pano { position: relative; height: 62mm; flex: none; background: var(--hero-bg); }
  .pano .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,.15) 45%, rgba(0,0,0,0) 70%); }
  .pano .ttl { position: absolute; left: 11mm; bottom: 6mm; color: #fff; }
  .pano .ttl .kicker { color: #fff; opacity: .9; }
  .pano .ttl h1 { color: #fff; font-size: calc(34pt * var(--h1-scale)); }
  .pano .ttl h1 em { color: var(--accent-soft); }
  .pano .ttl .range, .pano .ttl .range b { color: #fff; }
  .pano .over { position: absolute; right: 10mm; top: 8mm; max-width: 92mm; padding: 3.5mm 4.5mm; background: color-mix(in srgb, var(--paper) 90%, transparent); border-left: .9mm solid var(--accent); }
  .pano .over .qtxt { font-size: calc(10.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .weeks { padding: 6mm 11mm 0; flex: none; }
  .wk-grid { display: grid; }
  .wk-grid .ml { font: 600 6pt var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--accent); white-space: nowrap; align-self: end; padding-bottom: 1mm; border-left: .3mm solid var(--accent); padding-left: 1.2mm; }
  .wk-grid .wl { font: 600 6pt var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); align-self: center; }
  .wk-grid .wl.we { color: var(--we-color); }
  .wk-grid .c { position: relative; display: grid; place-items: center; }
  .wk-grid .c.we { background: var(--we-bg); }
  .wk-grid .c.final .ring { border-color: var(--accent); background: var(--accent-soft); }
  .wk-grid .c.mstart .ring { border-color: var(--ms-color); }
  .wk-grid .wn { font: 500 4.8pt var(--sans); color: var(--soft); text-align: center; padding-top: .8mm; }
  .tri { flex: 1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 9mm; padding: 4mm 11mm 0; align-content: center; }
  .tri > div { border-top: .3mm solid var(--line); padding-top: 2.4mm; }
  .tri .qtxt { font-size: calc(9.4pt * var(--q-scale)); }
  .t5 .credit { padding: 0 11mm 6mm; }
`,
  "staircase": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .y1 .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; }
  .y1 .top h1 { font-size: calc(32pt * var(--h1-scale)); }
  .y1 .opener { max-width: 88mm; text-align: right; border-right: .8mm solid var(--accent); padding-right: 4mm; }
  .y1 .opener .qtxt { font-size: calc(11pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .stairs { position: relative; flex: none; margin-top: 6mm; }
  .stairs .bg { position: absolute; inset: 0; opacity: .2; filter: grayscale(.3); }
  .blk { position: absolute; background: var(--tint); border-top: .7mm solid var(--ink); box-shadow: inset .35mm 0 0 var(--ink); }
  .blk:nth-of-type(even) { background: color-mix(in srgb, var(--tint) 82%, var(--ink)); }
  .stairs .day { position: absolute; z-index: 1; }
  .stairs .day.we .ring { color: var(--we-color); }
  .stairs .day.mstart .ring { border-color: var(--ms-color); }
  .stairs .lab { position: absolute; z-index: 1; font: 600 4.6pt var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--accent); white-space: nowrap; }
  .stairs .n { position: absolute; z-index: 1; font: 500 4.4pt var(--sans); color: var(--muted); }
  .summit { position: absolute; z-index: 1; transform: translateX(-50%); font: 700 6pt var(--sans); letter-spacing: .24em; text-transform: uppercase; color: var(--accent); white-space: nowrap; }
  .y1 .foot { flex: 1; display: flex; flex-direction: column; justify-content: center; text-align: center; padding: 0 14mm; }
  .y1 .foot .qtxt { font-size: calc(12.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; }
  .y1 .foot cite { color: var(--accent); }
`,
  "journey": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .y2 .head { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; }
  .y2 .head h1 { font-size: calc(30pt * var(--h1-scale)); }
  .y2 .head .opener { max-width: 84mm; text-align: right; border-right: .8mm solid var(--accent); padding-right: 4mm; }
  .y2 .head .opener .qtxt { font-size: calc(10.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .road { position: relative; flex: none; margin-top: 4mm; }
  .road .bg { position: absolute; inset: 0; opacity: .16; }
  .road .bg .clip { -webkit-mask-image: radial-gradient(ellipse at center, #000 40%, transparent 75%); mask-image: radial-gradient(ellipse at center, #000 40%, transparent 75%); }
  .road svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .road .way { fill: none; stroke: var(--tint); stroke-linecap: round; stroke-linejoin: round; }
  .road .mid { fill: none; stroke: var(--soft); stroke-width: .35; stroke-dasharray: 1.6 1.4; }
  .road .day { position: absolute; z-index: 1; }
  .road .day.we .ring { color: var(--we-color); background: var(--we-bg); }
  .road .day.mstart .ring { border-color: var(--ms-color); }
  .road .mon { position: absolute; z-index: 2; transform: translate(-50%, -50%); font: 600 4.8pt var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); white-space: nowrap; background: var(--paper); padding: 0 .6mm; }
  .road .flag { position: absolute; z-index: 2; }
  .road .flag .when { font: 600 5.6pt var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); }
  .road .flag .qtxt { margin-top: .8mm; }
  .road .flag cite { font-size: 5.3pt; margin-top: .8mm; }
  .road .flag.l { text-align: right; border-right: .6mm solid var(--accent); padding-right: 3mm; }
  .road .flag.r { border-left: .6mm solid var(--accent); padding-left: 3mm; }
  .road .end { position: absolute; z-index: 2; transform: translate(-50%, 0); font: 700 5.6pt var(--sans); letter-spacing: .22em; text-transform: uppercase; color: var(--accent); white-space: nowrap; }
  .y2 .credit { margin-top: auto; }
`,
  "journal": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .letter { display: grid; grid-template-columns: 1fr 40mm; gap: 8mm; align-items: center; }
  .letter h1 { font-size: calc(30pt * var(--h1-scale)); }
  .letter .body { margin-top: 3mm; padding-left: 4mm; border-left: .8mm solid var(--accent); }
  .letter .body .qtxt { font-size: calc(11pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .oval { position: relative; width: 40mm; height: 52mm; border-radius: 50%; background: var(--hero-bg); box-shadow: 0 0 0 .8mm var(--paper), 0 0 0 1.2mm var(--accent); }
  .oval .clip { clip-path: ellipse(50% 50% at 50% 50%); }
  .log { flex: 1; display: grid; gap: 0 7mm; margin-top: 6mm; border-top: .5mm solid var(--ink); padding-top: 1.5mm; }
  .log .col { display: grid; }
  .row { display: grid; grid-template-columns: 6.4mm 6mm var(--bx) 1fr; align-items: center; gap: 1.8mm; border-bottom: .25mm dotted var(--soft); }
  .row .d { font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); text-align: right; line-height: 1; }
  .row .w { font: 600 5pt var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
  .row.we .d, .row.we .w { color: var(--we-color); }
  .row .b { width: var(--bx); height: var(--bx); border: var(--mk-bw) var(--mk-style) var(--mk-color); border-radius: min(var(--sq-radius), 1mm); background: var(--paper); }
  .row.final .b { border-color: var(--accent); background: var(--accent-soft); }
  .row .m { font: 600 5pt var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent); justify-self: end; }
  .row.mstart { border-top: .4mm solid var(--ms-color); }
  .y3 .foot { margin-top: 4mm; display: flex; align-items: baseline; justify-content: center; gap: 4mm; text-align: center; padding: 0 8mm; }
  .y3 .foot .qtxt { font-size: calc(11pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .y3 .foot cite { color: var(--accent); white-space: nowrap; margin-top: 0; }
  .y3 .credit { margin-top: 2.5mm; text-align: center; }
`,
  "ruler": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 0; }
  .y4 .hero { position: relative; height: 148mm; flex: none; background: var(--hero-bg); }
  .y4 .hero .shade { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0,0,0,.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,.05) 50%, rgba(0,0,0,.72) 100%); }
  .y4 .hero .tt { position: absolute; left: 13mm; top: 11mm; color: #fff; }
  .y4 .hero .tt .kicker { color: #fff; opacity: .9; }
  .y4 .hero .tt h1 { color: #fff; font-size: calc(24pt * var(--h1-scale)); }
  .y4 .hero .tt h1 em { color: var(--accent-soft); }
  .y4 .hero .tt .range, .y4 .hero .tt .range b { color: rgba(255,255,255,.88); }
  .y4 .hero .big { position: absolute; left: 13mm; right: 13mm; bottom: 9mm; color: #fff; }
  .y4 .hero .big .qtxt { color: #fff; font-weight: var(--qb-weight); line-height: 1.18; text-wrap: balance; text-shadow: 0 .3mm 1.5mm rgba(0,0,0,.45); }
  .y4 .hero .big cite { color: rgba(255,255,255,.85); margin-top: 2mm; }
  .ruler { flex: 1; display: flex; flex-direction: column; justify-content: space-evenly; padding: 4mm 13mm 0; }
  .rrow { display: grid; position: relative; border-top: .5mm solid var(--ink); }
  .tk { position: relative; display: flex; flex-direction: column; align-items: center; }
  .tk::before { content: ""; width: .3mm; height: 2.4mm; background: var(--ink); }
  .tk.mon::before { width: .7mm; background: var(--accent); }
  .tk .d { font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); line-height: 1; margin-top: .6mm; }
  .tk.we .d { color: var(--we-color); }
  .tk .w { font: 500 4.2pt var(--sans); text-transform: uppercase; letter-spacing: .04em; color: var(--muted); margin-top: .4mm; }
  .tk .b { border: var(--mk-bw) var(--mk-style) var(--mk-color); border-radius: var(--sq-radius); background: var(--paper); margin-top: .9mm; }
  .tk.final .b { border-color: var(--accent); background: var(--accent-soft); }
  .tk .m { position: absolute; top: -3.6mm; left: 0; font: 600 5pt var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent); white-space: nowrap; }
  .y4 .foot { display: flex; align-items: baseline; justify-content: center; gap: 4mm; padding: 3mm 13mm 0; text-align: center; }
  .y4 .foot .qtxt { font-size: calc(10pt * var(--q-scale)); }
  .y4 .foot cite { white-space: nowrap; margin-top: 0; color: var(--accent); }
  .y4 .credit { padding: 2mm 13mm 6mm; text-align: center; }
`,
  "bookmarks": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 10mm 12mm 8mm; }
  .y5 .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 8mm; }
  .y5 .top h1 { font-size: calc(26pt * var(--h1-scale)); }
  .y5 .top .opener { max-width: 92mm; text-align: right; border-right: .8mm solid var(--accent); padding-right: 4mm; }
  .y5 .top .opener .qtxt { font-size: calc(10pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); }
  .marks { flex: 1; min-height: 0; display: grid; grid-template-rows: minmax(0, 1fr); gap: 6mm; margin-top: 5mm; }
  .bm { position: relative; min-height: 0; display: flex; flex-direction: column; border: .3mm dashed var(--soft); border-radius: 6mm 6mm 1.5mm 1.5mm; padding: 2.4mm; }
  .bm .hole { position: absolute; top: 3.6mm; left: 50%; width: 3.4mm; height: 3.4mm; margin-left: -1.7mm; border-radius: 50%; background: var(--paper); box-shadow: 0 0 0 .3mm var(--ink); z-index: 2; }
  .bm .pic { position: relative; flex: none; border-radius: 4.2mm 4.2mm .6mm .6mm; background: var(--hero-bg); }
  .bm .pic .clip { clip-path: inset(0 round 4.2mm 4.2mm .6mm .6mm); }
  .bm .bh { display: flex; justify-content: space-between; align-items: baseline; margin: 2mm .6mm 1mm; }
  .bm .bh b { font-family: var(--display-alt, var(--display)); font-size: calc(13pt * var(--mname-scale)); font-weight: var(--mname-weight); line-height: 1; }
  .bm .bh b small { font-family: var(--sans); font-size: 5.6pt; color: var(--muted); letter-spacing: .14em; margin-left: 1mm; }
  .bm .bh span { font: 600 5.6pt var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--accent); }
  .bm .list { flex: 1 1 0; min-height: 0; display: grid; align-content: start; border-top: .4mm solid var(--ink); }
  .bm .r { display: grid; grid-template-columns: 5.4mm 5mm var(--bx) 1fr; align-items: center; gap: 1.4mm; border-bottom: .2mm dotted var(--soft); padding: 0 .6mm; }
  .bm .r .d { font-family: var(--num); font-weight: var(--num-weight); color: var(--ink); text-align: right; line-height: 1; }
  .bm .r .w { font: 600 4.6pt var(--sans); letter-spacing: .06em; text-transform: uppercase; color: var(--muted); }
  .bm .r.we .d, .bm .r.we .w { color: var(--we-color); }
  .bm .r .b { width: var(--bx); height: var(--bx); border: var(--mk-bw) var(--mk-style) var(--mk-color); border-radius: min(var(--sq-radius), .8mm); background: var(--paper); }
  .bm .r.final .b { border-color: var(--accent); background: var(--accent-soft); }
  .bm .r.out .d, .bm .r.out .w { opacity: .3; } .bm .r.out .b { opacity: .25; }
  .bm .pq { margin-top: 2mm; padding: 0 .6mm; }
  .bm .pq .qtxt { font-size: calc(7.8pt * var(--q-scale)); }
  .bm .pq cite { font-size: 5pt; }
  .y5 .credit { margin-top: 3mm; text-align: center; }
`,
  "year": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 11mm 13mm 9mm; }
  .y6 .top { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; flex: none; }
  .y6 .opener { max-width: 82mm; border-left: .7mm solid var(--accent); padding: .5mm 0 .5mm 4mm; }
  .y6 .opener .qtxt { font-weight: var(--qb-weight); font-size: calc(11pt * var(--q-scale)); line-height: 1.3; color: var(--ink); }
  .y6 .opener cite { margin-top: 1.6mm; }
  .band { position: relative; height: 40mm; margin-top: 6mm; background: var(--hero-bg); flex: none; }
  .yr { flex: 1; display: grid; gap: 4mm 6mm; align-content: space-evenly; margin-top: 6mm; }
  .ym { display: flex; flex-direction: column; }
  .yh { display: flex; align-items: baseline; gap: 1.6mm; height: 6.4mm; padding-top: 1mm; border-bottom: .3mm solid var(--line); margin-bottom: .8mm; }
  .yh b { font-family: var(--display-alt, var(--display)); font-weight: var(--mname-weight); font-size: calc(12pt * var(--mname-scale)); line-height: 1; }
  .yh small { font: 600 6pt var(--sans); letter-spacing: .16em; color: var(--accent); }
  .yr .wd { height: 3.2mm; align-items: center; }
  .yr .wd span { letter-spacing: .02em; }
  .yn { margin-top: 1.2mm; height: 4.3mm; border-bottom: .3mm solid var(--soft); display: flex; align-items: flex-end; }
  .yn span { font: 600 5pt var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); padding-bottom: .6mm; }
  .y6 .motto { margin-top: 5mm; padding: 4mm 10mm 0; border-top: .3mm solid var(--line); text-align: center; flex: none; }
  .y6 .motto .qtxt { font-weight: var(--qb-weight); font-size: calc(12.5pt * var(--q-scale)); line-height: 1.3; text-wrap: balance; color: var(--ink); }
  .y6 .motto cite { color: var(--accent); margin-top: 2mm; }
  .y6 .credit { margin-top: 2.5mm; text-align: center; flex: none; }
`,
  "framed": `
  .seal { display: none; }
  .credit { font-family: var(--sans); font-size: 5.4pt; color: var(--muted); letter-spacing: .02em; line-height: 1.35; text-transform: none !important; }
  .credit i { font-style: italic; }
  .clip { position: absolute; inset: 0; overflow: hidden; }
  .clip img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .qtxt { font-family: var(--serif); font-style: var(--q-style); font-weight: var(--q-weight); color: var(--qcolor); line-height: 1.33; }

  .page { padding: 12mm 14mm 10mm; }
  .fr .art { position: relative; flex: none; background: var(--hero-bg); }
  .fr .credit { margin-top: 1.6mm; text-align: right; flex: none; }
  .fr .head { display: flex; justify-content: space-between; align-items: flex-end; gap: 10mm; margin-top: 5mm; flex: none; }
  .fr .head h1 { font-size: calc(27pt * var(--h1-scale)); }
  .fr .gq { max-width: 84mm; text-align: right; }
  .fr .gq .qtxt { font-size: calc(10.5pt * var(--q-scale)); font-weight: var(--qb-weight); color: var(--ink); text-wrap: balance; }
  .fr .gq cite { margin-top: 1.4mm; }
  .fr .cal { flex: 1; display: grid; gap: 7mm 8mm; margin-top: 6mm; padding-top: 5mm; border-top: .3mm solid var(--line); align-content: start; }
  .fh { display: flex; align-items: baseline; gap: 1.6mm; height: 6mm; }
  .fh b { font-family: var(--display-alt, var(--display)); font-weight: var(--mname-weight); font-size: calc(15pt * var(--mname-scale)); line-height: 1; }
  .fh small { font: 600 6.5pt var(--sans); letter-spacing: .16em; color: var(--muted); }
  .fr .wd { height: 4mm; align-items: center; } .fr .wd span { font-size: 5.6pt; }
  .fr .grid .day::before { display: none; }
  .fr .grid .day.we { background: none; }
  .mq { margin-top: 3mm; padding-top: 2.2mm; border-top: .25mm solid var(--line); }
  .mq .qtxt { font-size: calc(7.9pt * var(--q-scale)); }
  .mq cite { font-size: 5.4pt; margin-top: 1mm; }
`,
};
