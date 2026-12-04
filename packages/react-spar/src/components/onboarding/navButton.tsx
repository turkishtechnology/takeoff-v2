import type { ElementType } from 'react';

import { Button, type ButtonProps } from '../button';

type NavButtonProps = ButtonProps & { buttonAs?: ElementType };

/**
 * Element Spar's `TourPrev` / `TourNext` render as (`as={NavButton}`): a
 * Takeoff Button, so the Button recipe, sizes and focus ring apply unchanged.
 * Spar's `as` is taken by this component, so the consumer's own `as` travels
 * as `buttonAs` and becomes the Button's.
 */
export const NavButton = ({ buttonAs, ...props }: NavButtonProps) => <Button {...props} as={buttonAs} />;
