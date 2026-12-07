import { render } from '@testing-library/react';
import { axe } from 'vitest-axe';
import { Listbox, ListboxContent, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxLabel, ListboxSeparator } from '../index';

const Example = ({ multiple }: { multiple?: boolean }) => (
  <Listbox multiple={multiple} defaultValue={multiple ? ['apple'] : 'apple'}>
    <ListboxLabel>Food</ListboxLabel>
    <ListboxContent>
      <ListboxGroup>
        <ListboxGroupLabel>Fruit</ListboxGroupLabel>
        <ListboxItem value="apple">Apple</ListboxItem>
        <ListboxItem value="banana" disabled>
          Banana
        </ListboxItem>
      </ListboxGroup>
      <ListboxSeparator />
      <ListboxItem value="leek">Leek</ListboxItem>
    </ListboxContent>
  </Listbox>
);

describe('Listbox Accessibility', () => {
  it('has no axe violations in single and multiple mode', async () => {
    const { container, rerender } = render(<Example />);
    expect(await axe(container)).toHaveNoViolations();
    rerender(<Example multiple />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
