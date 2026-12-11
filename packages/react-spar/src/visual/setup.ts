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
