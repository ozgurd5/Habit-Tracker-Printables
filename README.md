# Don't Break the Chain

Printable A4 habit trackers with quotes (mostly Stoic) and public-domain paintings. Design one in the
studio in your browser, print it, put it on the wall and cross out a day every time you keep your
habit. Don't break the chain.

![The gallery, the site's home page: seventy examples and forty ready-made styles to start from](docs/screenshots/gallery.png)

- **54 ready-made styles.** Each one is a whole page: a layout, colours, fonts, quotes and
  paintings. Pick one and print, or change any part of it.
- **32 page layouts.** Month calendars, a large painting over plain month calendars, a whole year on one page, rows of day boxes (squares, a
  film strip, a honeycomb, a ruler, a journal), shapes (a snake, rings, a spiral, a staircase, a
  winding road, a year wheel, a tree with a leaf for each day) and cut-out bookmarks and weekly
  cards. Also a newspaper front page, a hanging scroll, a heat map of the whole period, an
  illuminated frame of days around a painting, a stamp album (a big stamp for each month), big
  numbers to cross out, and a grid for up to five habits at once. Every style works with every
  layout.
- **225 quotes**, mostly the Stoics (Seneca, Marcus Aurelius, Epictetus, Musonius Rufus, Zeno), and
  other writers whose words help keep a chain going, from Hesiod and Horace to Samuel Johnson,
  William James and Thoreau; from Turkish history (Bilge Khagan's Orkhon inscriptions, Kashgari,
  Yusuf Khass Hajib, Dede Korkut, Namık Kemal, Atatürk), Japan (Kenkō, Zeami, Musashi, Ninomiya
  Sontoku, Funakoshi), Napoleon and those who knew him, and Prussia (Frederick the Great, Kant,
  Clausewitz, Fontane). Every quote names its work and passage, and prints in English or Turkish.
  You choose which quote goes where.
- **141 public-domain paintings**, from the Limbourg brothers and Bruegel to Vermeer, Van Gogh,
  Hokusai, Hiroshige, Kuniyoshi and Hasui, Bellini's Mehmed II, Osman Hamdi, Vereshchagin, David's
  and Gros's Napoleon, Friedrich and Hilma af Klint, and **24 flags**: the sixteen Great Turkic Empires
  and today's Turkic states.
- **Your own photos and quotes.** Add a photo to any picture slot and your own quotes to any quote
  slot. Photos are resized in your browser and never uploaded anywhere.
- **Any period.** Pick whole months (1–12) or any number of days from 14 to 366, starting on any
  date. Layouts rescale to the period; the ones drawn month by month take up to four months (the
  stamp album three, the tree six), the winding road up to 120 days, the front page, the scroll,
  the illuminated frame and the numbers to cross out up to 92 days, the weekly cards eight weeks,
  the many-habits grid one month (it always has five rows; a habit left without a name prints a
  line to write one on), the others up to half a year (186 days), and the Year, the heat map and
  the year wheel a whole year. A style whose layout can't take the period you chose is greyed
  out in the studio and says why; a new design starts on the next three months, or as many as
  its layout takes.
- **Not only every day.** For a habit you don't keep daily, choose certain days of the week (the
  gym on Monday, Wednesday and Friday), certain days of the month, every few days, or a number of
  times a week on any days. Days off the schedule are printed faintly, so a rest day never looks
  like a broken chain.
- **Full control.** You can change every colour, font (85 families), day mark, title, quote and
  picture, and add your own CSS. Every menu shows each choice as it will look: a style's colours, a
  font in itself, a weight in its weight, a day mark's shape and line, a quote in the page's quote
  font. Long menus (quotes, titles, fonts) have a search field on top. Six weights (title, its
  emphasis, month names, day numbers, quotes, highlighted words), the shape of round marks and the
  corners of square ones, and how weekends and the first day of each month stand out (in colour,
  on a shaded ground, or like any other day) are each a menu. Every theme, style and example is
  built only from what these controls set, so any of them can be made again by hand.
  There are also undo and redo, a Random button, saved designs, export and import, and saving as
  an HTML file or as a PNG picture.
- **Ready-made texts.** Like the quotes, the title, the line above it, the small labels, the
  lines under each month and the months' words come from a library of about 300 texts in both
  languages, grouped by purpose (reading, breaking free, body, mind and more). Write your own, or
  press **Ready-made** at the right end of the field and pick one; it fills both languages.
  In any text, `*stars*` mark emphasis (printed in the accent colour), and `{days}`, `{weeks}`,
  `{months}` and `{year}` (or `{days-word}`, `{Days-word}`; in Turkish `{gün}`, `{gün-yazıyla}`…)
  are filled in from your dates, so "A {days}-day habit tracker" always tells the truth. A layout
  that prints no line above the title closes that field and says so.
- **English and Turkish**, for both the interface and the printed page.
- **Light and dark.** The site follows your system's appearance, or you pick light or dark. The
  printed page is paper and stays as it is.
- **Always one sheet.** If a long quote would push the page past A4, the quotes shrink a little
  until the page fits.
- **No build step, no dependencies, works offline.** Fonts and paintings are bundled; it is just
  HTML, CSS and JavaScript.

## Use it

Open `index.html` in a browser: it is the **gallery**, the home page. Double-clicking the file
works, or you can serve the folder (Firefox needs this for the example pages' fonts, since it
blocks fonts from a parent folder on disk):

```sh
python -m http.server 8000      # then open http://localhost:8000
```

The gallery has ninety-two examples, each made for a purpose, its painting, layout and quotes chosen to
serve it. They are grouped by what they are for, with a button for each group: for anything (a year
on one page, thirty days, a hundred days…), breaking free (smoking, drinking, screens, beginning
again), going without, body, mind, learning, art and craft, money, and counting down. The gallery
also shows every ready-made style. Press **Open and
print** on an example to print it as it is, or **Edit in the studio** to make it yours; click a
style to start the studio with it, or press **Make your own** to choose a style in the studio.

![The studio's Styles view: every ready-made style, large, with what it is made of](docs/screenshots/studio-styles.png)

The **studio** (`studio.html`) is where you make your own. Above the page, **Preview | Styles**
switches between the live A4 page and the **Styles** view, every ready-made style side by side.
Click one to apply it and see your page; **Esc** goes back. A style sets the whole page: layout,
colours, fonts, quotes and pictures. Your dates, and a title you wrote, stay when you switch
styles; the **Undo** button in the message brings the last one back. The studio opens on the
Styles view the first time.

![The studio: the style in use, your title and dates on the left, a live A4 preview on the right](docs/screenshots/studio.png)

The panel on the left has two sides:

- **Simple** has what most people need. First the **style** in use: its arrows step through the
  styles while you watch the page change, and **Browse all styles** opens the Styles view. Then
  the **title** (your habit, written or picked from the ready-made ones), the **dates** (whole months, or any number of days from any start
  date) and **how often** (every day, certain days of the week or of the month, every few days,
  or a few times a week).
- **Advanced** lists every part of the page, each with its current value: page layout, title,
  words of the months, quotes, pictures (paintings or your own photos), colours, fonts, sizes,
  day marks (the circle or box you mark each day), and ornaments and your own CSS. Open any of
  them to change it.

Zoom the preview with the **− / +** buttons or the mouse wheel over the page; drag to move
around, and click the percentage to fit the page again. **Random** changes everything at once;
its menu lets you keep some parts.

| Keys | Does |
| --- | --- |
| **Ctrl+Z** / **Ctrl+Y** | undo / redo (in a text field, the field's own undo) |
| **Ctrl+P** | print the tracker (not the studio) |
| **R** | Random |
| **+** / **−** / **0**, or double-click the page | zoom in / out / fit the page |
| **Esc** | close a menu, or go back from the Styles view to the page |

**R**, **+**, **−** and **0** work while no text field or menu has the keys; **Ctrl** with **+**,
**−** or **0** is left to the browser's own zoom. In an open menu, arrows and **Enter** choose and
letters jump; in a long one (quotes, titles, fonts) type to search.

On a phone or a narrow window the studio shows one thing at a time: **Settings**, **Page** or
**Styles**, from the bar at the bottom.

Then press **Print / PDF**. In the print dialog, set margins to **None**, scale to **100%** and turn
**Background graphics** on.

To keep the page as a picture, choose **Save → Download as PNG**: the page as it shows in the
preview, at print quality (300 dpi, 2480 × 3508 pixels for A4 portrait, 3508 × 2480 for
landscape), with its fonts, painting and your photos. A page with a painting makes a file of
about 10 MB. The browser builds the picture from the fonts and paintings in the folder, which it
can read only when the studio is served (`python -m http.server`, above); opened straight from
the file, the studio says so, and Print / PDF still works.

The site speaks English and Turkish. Switch with **EN / TR** at the top, or link straight to a
language with `?lang=tr`; the first time, it follows the browser's language. The printed page
follows the interface language, or you can set it on its own under **Advanced → Title**. The round
button next to it switches the appearance: same as your system, light or dark.

![The studio in Turkish, dark](docs/screenshots/studio-tr.png)

### Your photos and quotes

- **Photos.** Pick a style or layout with pictures, open **Advanced → Pictures**, press **Add photo** (or drop image files anywhere on
  the studio), then choose the photo in any picture slot. Give it a title and a name to have them
  printed in the credit line. Each picture slot can zoom in and move its focus, or fit the whole
  picture without cropping (flags start that way).
- **Quotes.** Open **Advanced → Quotes** and add yours under **Add your own quote**.
  It then appears in every quote list.

Photos are kept in the browser's IndexedDB and quotes are saved with the design, so neither leaves
your computer. **Save → Export settings** saves your designs together with your photos;
**Save → Import settings** brings them back on another computer.

Saved designs are kept in the browser's storage, which has no file path. Saving under a name already in the list asks before it replaces that design. In Chrome or Edge,
**Save → Link a folder** ties them to a folder you choose: every saved design is then also a
`<name>.json` file there (written when you save, removed when you delete), and designs found in the
folder come back into the list. The browser asks again for leave to use the folder after it
restarts; **Allow and sync** gives it.

### Links

| Link | Opens |
| --- | --- |
| `index.html?lang=tr` | the gallery in Turkish |
| `index.html#en-styles` | the gallery's ready-made styles (`#<lang>-examples`, `-styles`, `-layouts`) |
| `studio.html#styles` | the studio on its Styles view |
| `studio.html#style/great-wave` | the studio with a ready-made style (`#style/<id>`) |
| `studio.html#example/the-long-run` | the studio with one of the gallery's examples (the first twelve examples' old names, like `06-the-long-run`, still open) |
| `studio.html#starry-night/journey` | the studio with a theme and a layout (`#<theme>/<layout>`; a theme is the colours, fonts, quotes and paintings a style is built on) |
| `studio.html?lang=tr&mode=advanced` | the studio in Turkish, on the Advanced side |

Studio links written with `index.html` (from before the gallery became the home page) still
open the studio. The ids are in `src/data/presets.js`, `src/data/themes.js` and `src/data/layouts.js`.

## How it works

```
index.html            the gallery, the home page: examples, styles and layouts (generated)
studio.html           the studio
src/
  engine.js           turns a design (a plain JSON config) into one printable A4 page of HTML
  studio.js           the studio: side panel, live preview, saving and loading
  photos.js           your photos: resize in the browser, keep in IndexedDB
  i18n.js             interface and page wording in English and Turkish
  studio.css          the studio's look
  gallery.css         the gallery's look      gallery.js   its language switch and style filter
  appearance.js       light or dark, for the gallery and the studio
  data/
    quotes.js         the quotes, in both languages
    paintings.js      the paintings and flags, with their Commons file and licence
    presets.js        the ready-made styles: a theme, a layout and a few changes on top
    themes.js         themes: colours, fonts, title, and quotes and paintings for each layout
    layouts.js        the 32 layouts, how the studio groups them, and the CSS each one prints with
    fonts.js          the font families the studio offers
    examples.js       the gallery's ninety-two examples and their groups, each a style (or a theme and
                      a layout), a period and a few changes; and the old examples' names
    headings.js       the ready-made titles, kickers, labels and words, by group; themes and examples
                      name them as "@title:<id>", "@kicker:<id>", "@label:<id>", "@word:<id>"
    controls.js       what the studio's controls can set (colours, fonts, sizes, weights, shapes);
                      tools/check.js keeps every theme, style and example within it
assets/
  paintings/          1920 px paintings, flags   thumbs/   small copies for the studio (about 500 px)
  presets/            a small picture of each ready-made style, per language
  fonts/              WOFF2 files, one CSS file per theme, and each family's licence
examples/             the examples printed to HTML (en/, tr/) and their previews
tools/                scripts for checking and regenerating (below)
docs/screenshots/     the pictures in this README
```

The engine is pure: the same config always gives the same page. It runs in the browser and in
Node, so the tools use it to print the examples. A config looks like this:

```js
{
  v: 2, lang: "en", style: "red-ring", theme: "red-ring", layout: "monthly",
  name: { en: "Red Ring", tr: "Kırmızı Halka" },                 // shown in the studio's bar
  period: { mode: "months", y: 2027, m: 1, count: 3,            // or { mode: "days", y, m, d, days }
            on: { type: "weekdays", days: [0, 2, 4] } },          // optional: which days count (Monday = 0)
  title: { en: "Don't *Break* the Chain", tr: "Zinciri *Kırma*" }, // *stars* print in the accent colour
  kicker: { en: "A {days}-day habit tracker", tr: "{gün} günlük alışkanlık takibi" }, // the small line above the title; {days} follows the dates
  numerals: "roman",                                             // or "arabic": the months' numbers
  vars: [["accent", "#c8402a"], ...],                             // CSS custom properties
  fontCss: ["red-ring"],                                         // which font files to load
  extra: "...", extraOn: true, css: "",                           // the style's ornaments and your own CSS
  picks: { monthly: { opener: 19, months: [...], closer: 16 }, ... }, // quotes and paintings per layout
  custom: { u1: { text: "...", author: "...", source: "" } }     // your own quotes
}
```

The studio keeps two preview frames and swaps them, so the page never flashes. When a change only
touches colours, sizes or custom CSS, the visible page is updated in place without reloading.
Configs loaded from a file are checked before use, so a shared settings file can't run script.
A theme, style or example may name a ready-made text instead of writing it out (`title:
"@title:read-every-night"`); the engine puts in a copy of it, so a saved design keeps its own words.

## Tools

You only need these to change the data or regenerate files. They need Node 18+ and, for the
Python ones, `pip install pymupdf`.

| Command | What it does |
| --- | --- |
| `node tools/check.js` | Checks the data (every ready-made text and every `@` reference; every theme has a style; every theme, style and example uses only what the studio's controls can set) and renders every theme × layout and every style in both languages over several periods, checking that no English page carries Turkish text (names of people and works aside) |
| `node tools/build-examples.js` | Prints the examples to `examples/<lang>/` and writes the gallery, `index.html` |
| `python tools/render-previews.py` | Prints each example with Chrome, checks it is one page, saves the gallery previews |
| `python tools/render-presets.py` | Prints each ready-made style with Chrome, checks it is one page, saves the studio's pictures of them |
| `node tools/build-credits.js` | Writes `CREDITS.md` from the data |
| `node tools/fetch-paintings.js` | Downloads missing paintings and flags from Wikimedia Commons (an SVG or a PNG as a 1920 px PNG); `--check` re-checks every licence |
| `python tools/make-thumbs.py` | Turns those PNGs into JPGs on white, then makes the studio's small copies (halved until just above 480 px); `--force` remakes them all |
| `node tools/fetch-fonts.js` | Downloads each theme's fonts and each family's licence from Google Fonts; `--force` downloads everything again |

### Adding things

- **A quote:** add an entry to `src/data/quotes.js` with `text`, `author` and `source` (the work
  and passage) in every language. Authors named in `CHAIN.stoics` are listed first in the studio,
  as the Stoics. Only add quotes whose source you can name.
- **A title, kicker, label or word:** add an entry to `src/data/headings.js` under `title`,
  `kicker`, `label` or `word`, with a `group` and its `text` in every language (`*stars*` mark
  emphasis; `{days}` and the other placeholders follow the dates). It appears in the studio's
  Ready-made menus; use it in a theme or example as `"@title:<id>"`.
- **A control:** a CSS custom property a theme, style or example sets must be one the studio can
  set. Add a new one to `src/data/controls.js` and give it a control in `src/studio.js`.
- **A painting or flag:** add it to `src/data/paintings.js` with its Commons `file` name (`flag: true`
  and `zoom: 0` for a flag, so it is never cropped), then run
  `node tools/fetch-paintings.js` and `python tools/make-thumbs.py`.
- **An example:** add an entry to `src/data/examples.js` with a `group`, a `style` (or a `theme`
  and a `layout`), a `period` and its `changes`, then run `node tools/build-examples.js` and
  `python tools/render-previews.py`.
- **A ready-made style:** add an entry to `src/data/presets.js` (a theme, a layout and any
  `vars`, `title` or `kicker` changes), then run `python tools/render-presets.py <id>`.
- **A theme:** copy a theme in `src/data/themes.js`, give it a new `id`, colours and
  `googleFonts` (only families under the SIL Open Font License), then run `node tools/fetch-fonts.js`. Picks are optional: for layouts without
  them, the engine fills the slots from the theme's own quotes and paintings.
- **A language:** add a block to `src/i18n.js` and the same key to every `{ en, tr }` text in
  `src/data/` (`node tools/check.js` reports what is missing). Then add it to the language
  buttons and the page-language list in `studio.html`; to `GALLERY` and the gallery's language
  buttons in `tools/build-examples.js`; to `LABEL` in `src/appearance.js`; and, if the browser's
  language should pick it the first time, to the `navigator.language` checks in `src/studio.js`,
  `src/gallery.js` and `tools/build-examples.js`. Then run `python tools/render-presets.py` and
  `python tools/render-previews.py` for the pictures, and `node tools/build-examples.js`.

Run `node tools/check.js` after any change.

## Licence

The code, the data and the English and Turkish renderings of the quotes are under the
[MIT licence](LICENSE). The paintings and flags are public domain or CC0, from Wikimedia Commons. The fonts
are under the SIL Open Font License 1.1, and each family's licence is in `assets/fonts/licenses/`.
[CREDITS.md](CREDITS.md) lists every painting and flag with its source.
