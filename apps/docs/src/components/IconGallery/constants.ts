/** Shared vocabulary for the gallery's controls. */
import { translate } from '@docusaurus/Translate';

export type IconStyle = 'outlined' | 'filled';

/** Called at render, so the labels are in the language being read. */
export const getIconStyles = (): { value: IconStyle; label: string }[] => [
  { value: 'outlined', label: translate({ id: 'icons.gallery.style.outlined', message: 'Outlined', description: 'Icon style option in the icon gallery' }) },
  { value: 'filled', label: translate({ id: 'icons.gallery.style.filled', message: 'Filled', description: 'Icon style option in the icon gallery' }) },
];

/** Called at render, so the labels are in the language being read. `TK` is a name and stays as is. */
export const getIconTypes = (): { value: string; label: string }[] => [
  { value: 'rounded', label: translate({ id: 'icons.gallery.type.rounded', message: 'Rounded', description: 'Icon type option (corner shape) in the icon gallery' }) },
  { value: 'sharp', label: translate({ id: 'icons.gallery.type.sharp', message: 'Sharp', description: 'Icon type option (corner shape) in the icon gallery' }) },
  { value: 'bevel', label: translate({ id: 'icons.gallery.type.bevel', message: 'Bevel', description: 'Icon type option (corner shape) in the icon gallery' }) },
  { value: 'tk', label: 'TK' },
];

/** Steps offered by the size picker. */
export const ICON_SIZES = [16, 20, 24, 32, 48] as const;

export const DEFAULT_ICON_SIZE = 32;

/** Brand red, shown as the colour box's placeholder while no override is set. */
export const PLACEHOLDER_COLOR = '#c90019';

/** `arrow-circle-down` -> `Arrow Circle Down`, the label shown under a cell. */
export function titleCase(name: string): string {
  return name
    .split('-')
    .map(part => (part ? part.charAt(0).toUpperCase() + part.slice(1) : part))
    .join(' ');
}
