// Real token CSS: variables (light + [data-theme='dark']), reset, typography,
// fonts and every component recipe — what a consumer imports.
import '@takeoff-design/tokens/css/default/theme.css';

// No motion in screenshots: transitions and animations are mid-flight pixels.
const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after {
    animation: none !important;
    transition: none !important;
    caret-color: transparent !important;
    scroll-behavior: auto !important;
  }
`;
document.head.append(style);

// The tokens name the family `TK Text` / `TK Display` but their @font-face
// rules say `tk-text` / `tk-display`, so the files never apply and the text
// falls back to whatever the machine has installed — a different font on every
// platform. Register the shipped files under the names the tokens use, so the
// baselines never depend on installed fonts.
import tkText from '@takeoff-design/tokens/css/assets/fonts/tk-font/tk-text/tk-text.woff2?url';
import tkDisplay from '@takeoff-design/tokens/css/assets/fonts/tk-font/tk-display/tk-display.woff2?url';

for (const [family, url] of [
  ['TK Text', tkText],
  ['TK Display', tkDisplay],
] as const) {
  const face = new FontFace(family, `url(${url}) format('woff2')`);
  document.fonts.add(face);
  void face.load();
}
