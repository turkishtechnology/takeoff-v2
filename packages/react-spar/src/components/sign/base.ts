import { createComponentBase } from '../../core';

import type { SignProps, SignSlot } from './types';

// @archetype react-enhancement — Spar ships no sign primitive and the box has
// no behavior to own (no state, keyboard, focus or ARIA lifecycle). If a Spar
// primitive lands upstream, Sign must migrate to Inherited in the same release
// (composition-archetype rule 3). The `icon` slot is internal and decorative.
export const SignBase = createComponentBase<SignProps, SignSlot>({
  name: 'Sign',
  slots: ['root', 'icon'] as const,
  classes: {
    root: 'tk-sign',
    icon: 'tk-sign-icon',
  },
});
