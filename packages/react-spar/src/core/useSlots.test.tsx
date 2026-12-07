import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { buildSlotAttrs } from './buildSlotAttrs';
import { createComponentBase } from './createComponentBase';
import { useSlots } from './useSlots';

type CardSlot = 'root' | 'icon' | 'title';

const CardBase = createComponentBase<object, CardSlot>({
  name: 'Card',
  slots: ['root', 'icon', 'title'],
  classes: { root: 'tk-card', icon: 'tk-card-icon', title: 'tk-card-title' },
});

describe('useSlots', () => {
  it('returns the canonical data-slot and class when there are no layers', () => {
    const { result } = renderHook(() => useSlots(CardBase, undefined));
    expect(result.current('icon')).toEqual({ 'data-slot': 'icon', 'className': 'tk-card-icon' });
  });

  it('matches buildSlotAttrs for theme and instance layers', () => {
    const theme = { classNames: { icon: 'theme-icon' }, slotProps: { icon: { id: 'theme-id', title: 'theme' } } };
    const instance = { classNames: { icon: 'inst-icon' }, slotProps: { icon: { id: 'inst-id' } } };
    const { result } = renderHook(() => useSlots(CardBase, theme, instance));

    expect(result.current('icon')).toEqual(
      buildSlotAttrs(CardBase.getSlotProps('icon'), 'icon', {
        themeSlotProps: theme.slotProps,
        themeClassNames: theme.classNames,
        instanceSlotProps: instance.slotProps,
        instanceClassNames: instance.classNames,
      }),
    );
    expect(result.current('icon')).toMatchObject({ id: 'inst-id', title: 'theme', className: 'tk-card-icon theme-icon inst-icon' });
  });

  it('forwards attrs to getSlotProps so canonical data attrs win and classes add up', () => {
    const { result } = renderHook(() => useSlots(CardBase, { slotProps: { title: { 'data-size': 'x' } as object } }, { slotProps: { title: { 'data-size': 'y' } as object } }));
    expect(result.current('title', { 'data-size': 'sm', 'className': 'extra' })).toEqual({ 'data-slot': 'title', 'data-size': 'sm', 'className': 'tk-card-title extra' });
  });

  it('applies the theme className shortcut and the instance className on the root slot only', () => {
    const { result } = renderHook(() => useSlots(CardBase, { className: 'theme-root' }, {}, { className: 'inst-root' }));
    expect(result.current('root').className).toBe('tk-card theme-root inst-root');
    expect(result.current('icon').className).toBe('tk-card-icon inst-root');
  });

  it('never reads className off the instance props', () => {
    const { result } = renderHook(() => useSlots(CardBase, undefined, { className: 'leak', classNames: { icon: 'x' } } as object));
    expect(result.current('icon').className).toBe('tk-card-icon x');
  });

  it('drops theme slotProps keys the instance sets on the element itself', () => {
    const { result } = renderHook(() => useSlots(CardBase, { slotProps: { root: { id: 'theme', title: 'theme' } } }, {}, { props: { id: 'mine' } }));
    expect(result.current('root')).toEqual({ 'data-slot': 'root', 'className': 'tk-card', 'title': 'theme' });
  });

  it('keeps the same function while its inputs are unchanged', () => {
    const theme = { classNames: { icon: 'a' } };
    const instance = { classNames: { icon: 'b' } };
    const { result, rerender } = renderHook(() => useSlots(CardBase, theme, instance));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
