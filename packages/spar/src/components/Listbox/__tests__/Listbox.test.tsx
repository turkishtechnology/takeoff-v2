import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Field, FieldDescription, FieldErrorMessage, FieldLabel } from '../../Field';
import {
  Listbox,
  ListboxContent,
  ListboxGroup,
  ListboxGroupLabel,
  ListboxItem,
  ListboxLabel,
  ListboxSeparator,
  useListboxContext,
  type ListboxProps,
  type ListboxValue,
} from '../index';

const Example = ({ withLabel = true, ...props }: Partial<ListboxProps> & { withLabel?: boolean }) => (
  <Listbox {...props}>
    {withLabel && <ListboxLabel>Fruits</ListboxLabel>}
    <ListboxContent>
      <ListboxItem value="apple">Apple</ListboxItem>
      <ListboxItem value="banana">Banana</ListboxItem>
      <ListboxItem value="blueberry" disabled>
        Blueberry
      </ListboxItem>
      <ListboxItem value="cherry">Cherry</ListboxItem>
    </ListboxContent>
  </Listbox>
);

const option = (name: string) => screen.getByRole('option', { name });
const activeOption = () => {
  const id = screen.getByRole('listbox').getAttribute('aria-activedescendant');
  return id ? document.getElementById(id) : null;
};

describe('Listbox', () => {
  describe('rendering', () => {
    it('renders a listbox named by its label, with options', () => {
      render(<Example id="fruits" />);
      const listbox = screen.getByRole('listbox', { name: 'Fruits' });
      expect(listbox).toHaveAttribute('id', 'fruits-listbox');
      expect(listbox).toHaveAttribute('tabindex', '0');
      expect(listbox).not.toHaveAttribute('aria-multiselectable');
      expect(screen.getAllByRole('option')).toHaveLength(4);
      expect(option('Apple')).toHaveAttribute('aria-selected', 'false');
      expect(option('Apple')).toHaveAttribute('data-state', 'unchecked');
      expect(option('Blueberry')).toHaveAttribute('aria-disabled', 'true');
      expect(option('Blueberry')).toHaveAttribute('data-disabled', '');
    });

    it('lets aria-label or aria-labelledby on the content win over the label', () => {
      const { rerender } = render(
        <Listbox>
          <ListboxLabel>Fruits</ListboxLabel>
          <ListboxContent aria-label="Produce">
            <ListboxItem value="apple">Apple</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      expect(screen.getByRole('listbox', { name: 'Produce' })).not.toHaveAttribute('aria-labelledby');

      rerender(
        <Listbox>
          <span id="other">Other</span>
          <ListboxContent aria-labelledby="other">
            <ListboxItem value="apple">Apple</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      expect(screen.getByRole('listbox', { name: 'Other' })).toBeInTheDocument();
    });

    it('stays unnamed without a label', () => {
      render(<Example withLabel={false} />);
      expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-labelledby');
    });

    it('supports function children with the option state', async () => {
      render(
        <Listbox defaultValue="a">
          <ListboxContent aria-label="Letters">
            <ListboxItem value="a">{({ isSelected, isHighlighted, disabled }) => `A ${isSelected} ${isHighlighted} ${disabled}`}</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      expect(screen.getByRole('option')).toHaveTextContent('A true false false');
      await userEvent.tab();
      expect(screen.getByRole('option')).toHaveTextContent('A true true false');
    });

    it('renders groups named by their label and a hidden separator', () => {
      render(
        <Listbox>
          <ListboxContent aria-label="Food">
            <ListboxGroup>
              <ListboxGroupLabel>Fruit</ListboxGroupLabel>
              <ListboxItem value="apple">Apple</ListboxItem>
            </ListboxGroup>
            <ListboxSeparator data-testid="separator" />
            <ListboxGroup aria-label="Vegetables">
              <ListboxItem value="leek">Leek</ListboxItem>
            </ListboxGroup>
          </ListboxContent>
        </Listbox>,
      );
      expect(screen.getByRole('group', { name: 'Fruit' })).toContainElement(option('Apple'));
      expect(screen.getByRole('group', { name: 'Vegetables' })).not.toHaveAttribute('aria-labelledby');
      const separator = screen.getByTestId('separator');
      expect(separator).toHaveAttribute('role', 'presentation');
      expect(separator).toHaveAttribute('aria-hidden', 'true');
    });

    it('throws outside a Listbox', () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      expect(() => render(<ListboxItem value="a">A</ListboxItem>)).toThrow('Listbox components must be used within a Listbox');
      expect(() =>
        render(
          <Listbox>
            <ListboxGroupLabel>Orphan</ListboxGroupLabel>
          </Listbox>,
        ),
      ).toThrow('ListboxGroupLabel must be used within a ListboxGroup');
      spy.mockRestore();
    });
  });

  describe('single selection', () => {
    it('selects on click when uncontrolled and never deselects', async () => {
      const onValueChange = jest.fn();
      render(<Example onValueChange={onValueChange} />);
      await userEvent.click(option('Banana'));
      expect(option('Banana')).toHaveAttribute('aria-selected', 'true');
      expect(option('Banana')).toHaveAttribute('data-state', 'checked');
      expect(onValueChange).toHaveBeenLastCalledWith('banana');

      await userEvent.click(option('Banana'));
      expect(option('Banana')).toHaveAttribute('aria-selected', 'true');
      expect(onValueChange).toHaveBeenCalledTimes(1);

      await userEvent.click(option('Apple'));
      expect(option('Apple')).toHaveAttribute('aria-selected', 'true');
      expect(option('Banana')).toHaveAttribute('aria-selected', 'false');
      expect(onValueChange).toHaveBeenLastCalledWith('apple');
    });

    it('ignores clicks on disabled options', async () => {
      const onValueChange = jest.fn();
      render(<Example onValueChange={onValueChange} />);
      await userEvent.click(option('Blueberry'));
      expect(onValueChange).not.toHaveBeenCalled();
      expect(option('Blueberry')).not.toHaveAttribute('data-highlighted');
    });

    it('follows a controlled value', async () => {
      const Controlled = () => {
        const [value, setValue] = useState<ListboxValue>('cherry');
        return (
          <>
            <Example value={value} onValueChange={setValue} />
            <output>{String(value)}</output>
          </>
        );
      };
      render(<Controlled />);
      expect(option('Cherry')).toHaveAttribute('aria-selected', 'true');
      await userEvent.click(option('Apple'));
      expect(screen.getByRole('status')).toHaveTextContent('apple');
      expect(option('Apple')).toHaveAttribute('aria-selected', 'true');
    });

    it('does not change a controlled value without a handler', async () => {
      render(<Example value="cherry" />);
      await userEvent.click(option('Apple'));
      expect(option('Cherry')).toHaveAttribute('aria-selected', 'true');
    });
  });

  describe('multiple selection', () => {
    it('toggles options and reports arrays', async () => {
      const onValueChange = jest.fn();
      render(<Example multiple defaultValue={['cherry']} onValueChange={onValueChange} />);
      expect(screen.getByRole('listbox')).toHaveAttribute('aria-multiselectable', 'true');
      await userEvent.click(option('Apple'));
      expect(onValueChange).toHaveBeenLastCalledWith(['cherry', 'apple']);
      await userEvent.click(option('Cherry'));
      expect(onValueChange).toHaveBeenLastCalledWith(['apple']);
      expect(option('Apple')).toHaveAttribute('aria-selected', 'true');
      expect(option('Cherry')).toHaveAttribute('aria-selected', 'false');
    });

    it('starts empty without a default', async () => {
      const onValueChange = jest.fn();
      render(<Example multiple onValueChange={onValueChange} />);
      expect(screen.queryAllByRole('option', { selected: true })).toHaveLength(0);
      await userEvent.click(option('Banana'));
      expect(onValueChange).toHaveBeenLastCalledWith(['banana']);
    });

    it('toggles the highlighted option with Space and Enter', async () => {
      const onValueChange = jest.fn();
      render(<Example multiple onValueChange={onValueChange} />);
      await userEvent.tab();
      await userEvent.keyboard(' ');
      expect(onValueChange).toHaveBeenLastCalledWith(['apple']);
      await userEvent.keyboard('{ArrowDown}{Enter}');
      expect(onValueChange).toHaveBeenLastCalledWith(['apple', 'banana']);
      await userEvent.keyboard(' ');
      expect(onValueChange).toHaveBeenLastCalledWith(['apple']);
    });
  });

  describe('keyboard', () => {
    it('highlights the first enabled option on focus and moves without wrapping, skipping disabled ones', async () => {
      render(<Example />);
      await userEvent.tab();
      expect(screen.getByRole('listbox')).toHaveFocus();
      expect(activeOption()).toBe(option('Apple'));
      expect(option('Apple')).toHaveAttribute('data-highlighted', '');

      await userEvent.keyboard('{ArrowUp}');
      expect(activeOption()).toBe(option('Apple'));
      await userEvent.keyboard('{ArrowDown}{ArrowDown}');
      expect(activeOption()).toBe(option('Cherry'));
      await userEvent.keyboard('{ArrowDown}');
      expect(activeOption()).toBe(option('Cherry'));
      await userEvent.keyboard('{Home}');
      expect(activeOption()).toBe(option('Apple'));
      await userEvent.keyboard('{End}');
      expect(activeOption()).toBe(option('Cherry'));
    });

    it('highlights the selected option on focus', async () => {
      render(<Example defaultValue="cherry" />);
      await userEvent.tab();
      expect(activeOption()).toBe(option('Cherry'));
    });

    it('keeps the highlight across blur and refocus', async () => {
      render(
        <>
          <Example />
          <button type="button">After</button>
        </>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      await userEvent.tab();
      await userEvent.tab({ shift: true });
      expect(activeOption()).toBe(option('Banana'));
    });

    it('selects the highlighted option with Space or Enter', async () => {
      const onValueChange = jest.fn();
      render(<Example onValueChange={onValueChange} />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown} ');
      expect(onValueChange).toHaveBeenLastCalledWith('banana');
      await userEvent.keyboard('{End}{Enter}');
      expect(onValueChange).toHaveBeenLastCalledWith('cherry');
    });

    it('jumps with typeahead, using textValue when given', async () => {
      render(
        <Listbox>
          <ListboxContent aria-label="Cities">
            <ListboxItem value="ist">Istanbul</ListboxItem>
            <ListboxItem value="ank" textValue="Ankara">
              <span aria-hidden>🛫</span> Ankara
            </ListboxItem>
            <ListboxItem value="izm">Izmir</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      await userEvent.tab();
      await userEvent.keyboard('an');
      expect(activeOption()).toHaveTextContent('Ankara');
    });

    it('highlights the last option on ArrowUp and the first on ArrowDown when nothing is highlighted', async () => {
      // Clears the highlight without taking focus from the list.
      const Clear = () => {
        const { setHighlightedValue } = useListboxContext();
        return (
          <button
            type="button"
            tabIndex={-1}
            onMouseDown={event => {
              event.preventDefault();
              setHighlightedValue(null);
            }}
          >
            Clear
          </button>
        );
      };
      render(
        <Listbox>
          <Clear />
          <ListboxContent aria-label="Letters">
            <ListboxItem value="a">A</ListboxItem>
            <ListboxItem value="b">B</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      await userEvent.tab();
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      expect(screen.getByRole('listbox')).toHaveFocus();
      expect(activeOption()).toBeNull();
      await userEvent.keyboard('{ArrowUp}');
      expect(activeOption()).toBe(screen.getByRole('option', { name: 'B' }));
      await userEvent.click(screen.getByRole('button', { name: 'Clear' }));
      await userEvent.keyboard('{ArrowDown}');
      expect(activeOption()).toBe(screen.getByRole('option', { name: 'A' }));
    });

    it('ignores other keys and lets consumers veto', async () => {
      const onValueChange = jest.fn();
      render(
        <Listbox onValueChange={onValueChange}>
          <ListboxContent aria-label="Letters" onKeyDown={event => event.key === 'Enter' && event.preventDefault()}>
            <ListboxItem value="a">A</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      await userEvent.tab();
      await userEvent.keyboard('{Enter}{Tab}');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('moves the highlight to the clicked option', async () => {
      render(<Example />);
      await userEvent.click(option('Cherry'));
      expect(screen.getByRole('listbox')).toHaveFocus();
      expect(activeOption()).toBe(option('Cherry'));
      await userEvent.keyboard('{ArrowUp}');
      expect(activeOption()).toBe(option('Banana'));
    });

    it('drops the highlight when the highlighted option unmounts', async () => {
      const Filtered = () => {
        const [showBanana, setShowBanana] = useState(true);
        return (
          <Listbox>
            <button type="button" onClick={() => setShowBanana(false)}>
              Hide
            </button>
            <ListboxContent aria-label="Fruits">
              <ListboxItem value="apple">Apple</ListboxItem>
              {showBanana && <ListboxItem value="banana">Banana</ListboxItem>}
            </ListboxContent>
          </Listbox>
        );
      };
      render(<Filtered />);
      await userEvent.click(option('Banana'));
      expect(activeOption()).toBe(option('Banana'));
      await userEvent.click(screen.getByRole('button', { name: 'Hide' }));
      expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-activedescendant');
    });

    it('scrolls the highlighted option into view', async () => {
      const scrollIntoView = jest.spyOn(HTMLElement.prototype, 'scrollIntoView');
      render(<Example />);
      await userEvent.tab();
      await userEvent.keyboard('{ArrowDown}');
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'nearest', inline: 'nearest' });
      scrollIntoView.mockRestore();
    });

    it('keeps keys from nested controls away from the list', async () => {
      const onValueChange = jest.fn();
      render(
        <Listbox onValueChange={onValueChange}>
          <ListboxContent aria-label="Letters">
            <ListboxItem value="a">
              A <button type="button">Inner</button>
            </ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      screen.getByRole('button', { name: 'Inner' }).focus();
      await userEvent.keyboard('{ArrowDown}');
      expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-activedescendant');
      expect(onValueChange).not.toHaveBeenCalled();
    });
  });

  describe('disabled, invalid, required and forms', () => {
    it('disables the whole list', async () => {
      const onValueChange = jest.fn();
      render(<Example disabled onValueChange={onValueChange} />);
      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveAttribute('tabindex', '-1');
      expect(listbox).toHaveAttribute('aria-disabled', 'true');
      expect(option('Apple')).toHaveAttribute('aria-disabled', 'true');
      await userEvent.click(option('Apple'));
      listbox.focus();
      await userEvent.keyboard('{ArrowDown} ');
      expect(onValueChange).not.toHaveBeenCalled();
    });

    it('exposes invalid and required', () => {
      const { container } = render(<Example invalid required />);
      const listbox = screen.getByRole('listbox');
      expect(listbox).toHaveAttribute('aria-invalid', 'true');
      expect(listbox).toHaveAttribute('aria-required', 'true');
      expect(listbox).toHaveAttribute('data-invalid', '');
      expect(container.firstElementChild).toHaveAttribute('data-invalid', '');
      expect(container.firstElementChild).toHaveAttribute('data-required', '');
    });

    it('submits every selected value through hidden inputs', async () => {
      const { container, rerender } = render(<Example name="fruit" multiple defaultValue={['apple', 'cherry']} />);
      const values = () => Array.from(container.querySelectorAll<HTMLInputElement>('input[type="hidden"][name="fruit"]')).map(input => input.value);
      expect(values()).toEqual(['apple', 'cherry']);
      rerender(<Example name="fruit" value="" />);
      expect(values()).toEqual([]);
    });

    it('inherits label, description, error and state from a Field', () => {
      const { rerender } = render(
        <Field required>
          <FieldLabel>Fruit</FieldLabel>
          <Example withLabel={false} />
          <FieldDescription>Pick one</FieldDescription>
        </Field>,
      );
      const listbox = screen.getByRole('listbox', { name: 'Fruit' });
      expect(listbox).toHaveAccessibleDescription('Pick one');
      expect(listbox).toHaveAttribute('aria-required', 'true');

      rerender(
        <Field invalid disabled>
          <FieldLabel>Fruit</FieldLabel>
          <Example withLabel={false} />
          <FieldErrorMessage>Required</FieldErrorMessage>
        </Field>,
      );
      expect(screen.getByRole('listbox')).toHaveAccessibleDescription('Required');
      expect(screen.getByRole('listbox')).toHaveAttribute('aria-disabled', 'true');
    });

    it('lets direct props override the Field', () => {
      render(
        <Field invalid disabled>
          <FieldLabel>Fruit</FieldLabel>
          <Example withLabel={false} invalid={false} disabled={false} />
        </Field>,
      );
      expect(screen.getByRole('listbox')).not.toHaveAttribute('aria-invalid');
      expect(screen.getByRole('listbox')).toHaveAttribute('tabindex', '0');
    });
  });

  describe('context', () => {
    it('exposes the selection and the highlight', async () => {
      const Probe = () => {
        const { value, selectedValues, highlightedValue, multiple, selectItem } = useListboxContext();
        return (
          <button type="button" onClick={() => selectItem('banana')}>
            {`${JSON.stringify(value)} ${selectedValues.length} ${highlightedValue} ${multiple}`}
          </button>
        );
      };
      render(
        <Listbox multiple>
          <Probe />
          <ListboxContent aria-label="Fruits">
            <ListboxItem value="apple">Apple</ListboxItem>
            <ListboxItem value="banana">Banana</ListboxItem>
          </ListboxContent>
        </Listbox>,
      );
      const probe = screen.getByRole('button');
      expect(probe).toHaveTextContent('[] 0 null true');
      await userEvent.click(probe);
      expect(probe).toHaveTextContent('["banana"] 1 null true');
      await userEvent.click(option('Apple'));
      expect(probe).toHaveTextContent('["banana","apple"] 2 apple true');
    });
  });
});
