import { Description as DescriptionRoot } from './Description';
import { DescriptionItem } from './DescriptionItem';
import { DescriptionLabel } from './DescriptionLabel';
import { DescriptionValue } from './DescriptionValue';

const Description = Object.assign(DescriptionRoot, {
  Item: DescriptionItem,
  Label: DescriptionLabel,
  Value: DescriptionValue,
});

export { Description };

export type { DescriptionColumns, DescriptionItemProps, DescriptionLabelProps, DescriptionOrientation, DescriptionProps, DescriptionType, DescriptionValueProps } from './types';
