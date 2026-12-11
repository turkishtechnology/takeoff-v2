import React from 'react';

import { setPreviewDirection, usePreviewDirection } from './index';

interface DirectionToggleNavbarItemProps {
  mobile?: boolean;
}

/**
 * The site-wide right-to-left switch. It flips the whole document, so it sits
 * in the navbar with the other site-wide controls rather than on each example.
 */
export function DirectionToggleNavbarItem({ mobile }: DirectionToggleNavbarItemProps) {
  const direction = usePreviewDirection();
  const pressed = direction === 'rtl';

  const button = (
    <button
      className={mobile ? 'menu__link navbar__direction-toggle' : 'navbar__item navbar__direction-toggle'}
      type="button"
      onClick={() => setPreviewDirection(pressed ? 'ltr' : 'rtl')}
      aria-pressed={pressed}
      aria-label="Right-to-left layout"
      title="Show the site and every example right-to-left"
    >
      RTL
    </button>
  );

  return mobile ? <li className="menu__list-item">{button}</li> : button;
}
