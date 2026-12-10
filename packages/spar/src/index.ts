// Public API barrel file
// Re-export types and components from this package.
export * from './types';
export * from './components';

// The masks Spar ships, as `MaskResolver` factories. `mask={{ date: true }}` is
// sugar for `createDateMask({ date: true })`; these are exported so a built-in
// mask can be composed, wrapped or extended with the same tools userland has.
export { createDateMask, createNumberMask, createTimeMask } from './utils';

// The controlled/uncontrolled state hook React Spar builds its stateful parts
// on. The mode is fixed on the first render, like native inputs.
export { useControllableState } from './hooks/useControllableState';
