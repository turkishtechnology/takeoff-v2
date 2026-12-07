import { Anchor as AnchorRoot } from './Anchor';
import { AnchorGroup } from './AnchorGroup';
import { AnchorLink } from './AnchorLink';

const Anchor = Object.assign(AnchorRoot, {
  Link: AnchorLink,
  Group: AnchorGroup,
});

export { Anchor };

export type { AnchorContainer, AnchorGroupProps, AnchorHashMode, AnchorLinkProps, AnchorPlacement, AnchorProps, AnchorSize } from './types';
