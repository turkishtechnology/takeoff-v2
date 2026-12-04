import { Anchor as AnchorRoot } from './Anchor';
import { AnchorLink } from './AnchorLink';
export { useAnchorContext } from './hooks';

const Anchor = AnchorRoot as typeof AnchorRoot & {
  Root: typeof AnchorRoot;
  Link: typeof AnchorLink;
};

Anchor.Root = AnchorRoot;
Anchor.Link = AnchorLink;

export { Anchor, AnchorRoot, AnchorLink };

export type { AnchorProps, AnchorLinkProps, AnchorContextValue, AnchorContainer, AnchorHashMode } from './types';
