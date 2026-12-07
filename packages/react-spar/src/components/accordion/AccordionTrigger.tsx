import { Children, isValidElement, type ElementType, type ReactNode } from 'react';

import { AccordionTrigger as SparAccordionTrigger } from '@turkish-technology/spar';

import { useSlots, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { AccordionIndicator } from './AccordionIndicator';
import { AccordionTriggerBase } from './base';
import { useAccordionOwnContext } from './context';
import type { AccordionTriggerProps } from './types';

export const AccordionTrigger = <T extends ElementType = 'button'>(props: AccordionTriggerProps<T>) => {
  const theme = useComponentTheme('AccordionTrigger');
  const slot = useSlots(AccordionTriggerBase, theme, props);
  // Boundary guard only: names the part when rendered outside the root.
  useAccordionOwnContext('Accordion.Trigger');

  const { rootAttrs, rest } = composeRootAttrs(AccordionTriggerBase, props as AccordionTriggerProps<'button'>, theme);
  const { children, startContent, ref, ...spar } = rest;

  const startContentNode = startContent !== undefined && startContent !== null && <span {...slot('startContent')}>{startContent}</span>;

  // Split direct children into title content and standalone indicators so the
  // `tk-accordion-item-title` slot keeps `flex-grow: 1` and pushes any sibling
  // indicator to the opposite edge — consumers drop in text and an
  // `<Accordion.Indicator />` without reaching for a compound title part.
  const inlineNodes: ReactNode[] = [];
  let titleBuffer: ReactNode[] = [];
  let titleKey = 0;
  const flushTitle = () => {
    if (titleBuffer.length === 0) return;
    inlineNodes.push(
      <span key={`title-${titleKey++}`} {...slot('title')}>
        {titleBuffer}
      </span>,
    );
    titleBuffer = [];
  };

  Children.toArray(children).forEach(child => {
    if (isValidElement(child) && child.type === AccordionIndicator) {
      flushTitle();
      inlineNodes.push(child);
    } else {
      titleBuffer.push(child);
    }
  });
  flushTitle();

  return (
    <SparAccordionTrigger {...spar} {...rootAttrs} ref={ref}>
      {startContentNode}
      {inlineNodes}
    </SparAccordionTrigger>
  );
};

AccordionTrigger.displayName = 'Accordion.Trigger';
