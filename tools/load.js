// Loads the browser scripts (data, wording, engine) into Node and returns the CHAIN object.
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ROOT = path.dirname(__dirname);
const FILES = ["src/data/quotes.js", "src/data/paintings.js", "src/data/layouts.js", "src/data/themes.js",
  "src/data/fonts.js", "src/data/presets.js", "src/data/examples.js",
  "src/data/headings.js", "src/data/controls.js", "src/i18n.js", "src/engine.js"];

module.exports = function load() {
  delete globalThis.CHAIN;
  for (const f of FILES) vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), "utf8"), { filename: f });
  return globalThis.CHAIN;
};
module.exports.FILES = FILES;
module.exports.ROOT = ROOT;
// How an example page is rendered: the toolbar links back to the gallery and on to the studio.
module.exports.exampleOpts = (lang, slug) => ({
  prefix: "../../",
  nav: { back: `../../index.html#${lang}-examples`, edit: `../../studio.html?lang=${lang}#example/${slug}` },
});
