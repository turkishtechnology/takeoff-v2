import React from 'react';
import { translate } from '@docusaurus/Translate';

import { setPreviewDirection, usePreviewDirection, useRtlLocale } from './index';

interface DirectionToggleNavbarItemProps {
  mobile?: boolean;
}

/**
 * The site-wide right-to-left switch. It flips the whole document, so it sits
 * in the navbar with the other site-wide controls rather than on each example.
 * Hidden on a right-to-left language, where the site already is right-to-left;
 * on the others it stays, to check right-to-left behaviour while reading them.
 */
export function DirectionToggleNavbarItem({ mobile }: DirectionToggleNavbarItemProps) {
  const direction = usePreviewDirection();
  const rtlLocale = useRtlLocale();
  const pressed = direction === 'rtl';

  if (rtlLocale) return null;

  const button = (
    <button
      className={mobile ? 'menu__link navbar__direction-toggle' : 'navbar__item navbar__direction-toggle'}
      type="button"
      onClick={() => setPreviewDirection(pressed ? 'ltr' : 'rtl')}
      aria-pressed={pressed}
      aria-label={translate({ id: 'navbar.directionToggle.ariaLabel', message: 'Right-to-left layout', description: 'Accessible name of the navbar RTL switch' })}
      title={translate({
        id: 'navbar.directionToggle.title',
        message: 'Show the site and every example right-to-left',
        description: 'Tooltip of the navbar RTL switch',
      })}
    >
      RTL
    </button>
  );

  return mobile ? <li className="menu__list-item">{button}</li> : button;
}
