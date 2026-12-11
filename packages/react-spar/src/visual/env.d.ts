// Vite handles these imports in the visual tests; declare only what they need
// (not `vite/client`, whose `import.meta.glob` clashes with another test).
declare module '*.woff2?url' {
  const url: string;
  export default url;
}

declare module '@takeoff-design/tokens/css/*.css';
