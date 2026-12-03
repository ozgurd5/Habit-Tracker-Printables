// What the studio's controls can set on a page (its CSS custom properties). Every theme, ready-made
// style and example stays within these, so anyone can build any of them again by hand in the studio;
// tools/check.js checks it.
"use strict";
(globalThis.CHAIN ??= {}).controls = {
  // colours: each has a colour field under Advanced → Colours
  colors: ["paper", "ink", "accent", "accent-soft", "qcolor", "muted", "line", "tint", "we-color", "ms-color", "soft",
    "mk-color", "hero-bg", "frame", "gold"],
  // fonts: Advanced → Fonts, any family in src/data/fonts.js
  fonts: ["display", "display-alt", "serif", "sans", "num"],
  // sliders: [min, max, step]
  ranges: { "q-scale": [0.7, 1.4, 0.01], "h1-scale": [0.6, 1.4, 0.01], "mname-scale": [0.7, 1.6, 0.01],
    "num-scale": [0.7, 1.4, 0.01], "mk-bw": [0.15, 1.2, 0.05] },
  // menus
  weights: ["300", "400", "500", "600", "700", "800", "900"],
  weightVars: ["h1-weight", "h1-em-weight", "mname-weight", "num-weight", "q-weight", "qb-weight"],
  choices: { "q-style": ["italic", "normal"], "h1-em-style": ["italic", "normal"], "mk-style": ["solid", "double", "dashed", "dotted"],
    "we-bg": ["var(--tint)", "var(--paper)"] },
  // day-mark shapes: [border-radius of rings, name, the corners of square marks that go with it]
  shapes: [["50%", "circle", "1.2mm"], ["0", "square", "0"], ["2.4mm", "rounded", ".8mm"], ["62% 0", "leaf", "3.5mm 0"],
    ["50% 50% .7mm .7mm", "arch", "3mm 3mm .5mm .5mm"], ["50% 50% 50% 0", "drop", "3mm 3mm 3mm 0"],
    ["1mm", "soft", ".6mm"], ["50% 50% .4mm .4mm", "sharparch", "3mm 3mm .5mm .5mm"]],
  // the corners of square marks, on their own
  corners: [["0", "sharp"], [".6mm", "slight"], [".8mm", "soft"], ["1.2mm", "round"], ["3.5mm 0", "leaf"],
    ["3mm 3mm .5mm .5mm", "arch"], ["3mm 3mm 3mm 0", "drop"]],
};
