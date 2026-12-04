import type { ElementType, MutableRefObject, ReactNode } from 'react';
import type { Orientation, PolymorphicProps } from '../../types';
import type { TabsTriggerProps } from '../Tabs/types';

/**
 * What opens a mega menu panel: pointer hover (with keyboard and click still
 * working), or click only.
 */
export type MegaMenuOpenOn = 'hover' | 'click';

/**
 * Context value shared by the MegaMenu parts
 * @internal
 */
export interface MegaMenuContextValue {
  /** Value of the open item, `''` when every panel is closed */
  value: string;
  /** Opens the item with this value, or closes every panel with `''` */
  setValue: (value: string) => void;
  /** What opens a panel */
  openOn: MegaMenuOpenOn;
  /** Direction of the list; decides the arrow keys */
  orientation: Orientation;
  /** Whether the whole menu is disabled */
  disabled: boolean;
  /** Base id for the trigger / content ids */
  baseId: string;
  /** Opens an item after `openDelay`, or at once while another one is open */
  scheduleOpen: (value: string) => void;
  /** Cancels a pending hover open */
  cancelOpen: () => void;
  /** Time of the last hover open, so a click right after it does not close the panel again */
  hoverOpenedAt: MutableRefObject<number>;
  /** Trigger elements by item value, refocused when Escape closes a panel */
  triggers: MutableRefObject<Map<string, HTMLElement>>;
  /** Item whose panel should focus its first focusable element once it mounts */
  focusOnOpen: MutableRefObject<string>;
}

/**
 * Context value shared by the parts of one MegaMenuItem
 * @internal
 */
export interface MegaMenuItemContextValue {
  /** The item's value */
  value: string;
  /** Whether this item's panel is open */
  isOpen: boolean;
  /** Whether the item (or the whole menu) is disabled */
  disabled: boolean;
  /** Id of the item's trigger */
  triggerId: string;
  /** Id of the item's content */
  contentId: string;
  /** Whether a MegaMenuContent is mounted for the item */
  hasContent: boolean;
  /** Registers a mounted MegaMenuContent */
  setHasContent: (hasContent: boolean) => void;
}

/**
 * Own props for MegaMenu
 */
export interface MegaMenuOwnProps {
  /**
   * Base id for ARIA relationships. Generated when omitted.
   */
  id?: string;
  /**
   * Controlled value of the open item; `''` closes every panel.
   */
  value?: string;
  /**
   * Initially open item for uncontrolled usage.
   * @defaultValue ''
   */
  defaultValue?: string;
  /**
   * Called when a panel opens (with its item's value) or every panel closes
   * (with `''`).
   * @param value - The open item's value, or `''`
   */
  onValueChange?: (value: string) => void;
  /**
   * What opens a panel. With `'hover'` a mouse pointer resting on a trigger
   * opens its panel, and leaving the menu closes it after `closeDelay`;
   * click, Enter, Space and the arrow key toward the panel open it in both
   * modes. Touch and pen never open on hover.
   * @defaultValue 'hover'
   */
  openOn?: MegaMenuOpenOn;
  /**
   * Milliseconds the pointer rests on a trigger before its panel opens
   * (`openOn="hover"`). Moving from one open panel's trigger to another
   * switches at once.
   * @defaultValue 150
   */
  openDelay?: number;
  /**
   * Milliseconds after the pointer leaves the menu before the open panel
   * closes (`openOn="hover"`). Coming back within that time keeps it open.
   * @defaultValue 300
   */
  closeDelay?: number;
  /**
   * Direction of the list. Horizontal lists move between triggers with
   * ArrowLeft / ArrowRight and open with ArrowDown; vertical lists with
   * ArrowUp / ArrowDown and open with ArrowRight.
   * @defaultValue 'horizontal'
   */
  orientation?: Orientation;
  /**
   * Disables every trigger and closes nothing that is open.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for MegaMenu
 * @remarks Disclosure navigation menu whose items open large panels
 */
export type MegaMenuProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuOwnProps>;

/**
 * Props for MegaMenuList
 * @remarks The list of top-level items; owns arrow-key movement between them
 */
export type MegaMenuListProps<T extends ElementType = 'ul'> = PolymorphicProps<'ul', T>;

/**
 * Own props for MegaMenuItem
 */
export interface MegaMenuItemOwnProps {
  /**
   * Unique value of the item, passed to `onValueChange` when its panel opens.
   */
  value: string;
  /**
   * Disables the item's trigger.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for MegaMenuItem
 * @remarks One top-level entry: a trigger with its panel, or a plain link
 */
export type MegaMenuItemProps<T extends ElementType = 'li'> = PolymorphicProps<'li', T, MegaMenuItemOwnProps>;

/**
 * Render props provided to MegaMenuTrigger children
 */
export interface MegaMenuTriggerRenderProps {
  /** Whether the trigger's panel is open */
  isOpen: boolean;
}

/**
 * Own props for MegaMenuTrigger
 */
export interface MegaMenuTriggerOwnProps {
  /**
   * Trigger content, or a render function receiving `{ isOpen }`
   */
  children?: ReactNode | ((props: MegaMenuTriggerRenderProps) => ReactNode);
}

/**
 * Props for MegaMenuTrigger
 * @remarks Button that opens and closes its item's panel
 */
export type MegaMenuTriggerProps<T extends ElementType = 'button'> = PolymorphicProps<'button', T, MegaMenuTriggerOwnProps>;

/**
 * Own props for MegaMenuContent
 */
export interface MegaMenuContentOwnProps {
  /**
   * Keeps the panel in the DOM while closed (with `hidden`), e.g. so
   * search engines and the browser's find-in-page see its links.
   * @defaultValue false
   */
  forceMount?: boolean;
}

/**
 * Props for MegaMenuContent
 * @remarks The panel of an item, rendered while the item is open
 */
export type MegaMenuContentProps<T extends ElementType = 'div'> = PolymorphicProps<'div', T, MegaMenuContentOwnProps>;

/**
 * Own props for MegaMenuLink
 */
export interface MegaMenuLinkOwnProps {
  /**
   * Marks the link as the current page: sets `aria-current="page"` (unless
   * `aria-current` is passed) and `data-active`.
   * @defaultValue false
   */
  active?: boolean;
  /**
   * Disables the link: drops `href`, sets `aria-disabled` and
   * `data-disabled`, and ignores presses.
   * @defaultValue false
   */
  disabled?: boolean;
}

/**
 * Props for MegaMenuLink
 * @remarks Link in a panel, or a top-level item with no panel; closes the menu when pressed
 */
export type MegaMenuLinkProps<T extends ElementType = 'a'> = PolymorphicProps<'a', T, MegaMenuLinkOwnProps>;

/**
 * Props for MegaMenuTab
 * @remarks A `TabsTrigger` that a mouse pointer also selects on hover, for category tabs inside a panel
 */
export type MegaMenuTabProps<T extends ElementType = 'button'> = TabsTriggerProps<T>;
