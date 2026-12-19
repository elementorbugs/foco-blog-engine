// The style block every Hebrew page and post gets: the two Hebrew fonts (inlined, Hebrew letters only, so
// English words keep the site's own fonts) plus rtl.css. Rubik for headings, menu and buttons, Heebo for
// body text (Adi, 2026-12-19). Fonts: Rubik and Heebo, SIL Open Font License, from @fontsource-variable.
const fs = require('fs');
const path = require('path');

const RANGE = 'U+0307-0308,U+0590-05FF,U+200C-2010,U+20AA,U+25CC,U+FB1D-FB4F';
const face = (name, file) => "@font-face{font-family:'" + name + "';font-style:normal;font-display:swap;font-weight:100 900;src:url(data:font/woff2;base64," + fs.readFileSync(path.join(__dirname, 'fonts', file)).toString('base64') + ") format('woff2');unicode-range:" + RANGE + '}';

module.exports = function heCss() {
  return face('FOCO Rubik', 'rubik-hebrew-wght-normal.woff2') + face('FOCO Heebo', 'heebo-hebrew-wght-normal.woff2') + ' ' +
    fs.readFileSync(path.join(__dirname, 'rtl.css'), 'utf8').replace(/\s*\n\s*/g, ' ');
};
