import type { ElementType, ReactNode } from 'react';
import { useTourContext } from '@turkish-technology/spar';

import { buildSlotAttrs, composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';
import { formatLabel } from '../../utils';

import { OnboardingProgressBase } from './base';
import { useOnboardingContext } from './context';
import { DEFAULT_PROGRESS_TYPE } from './defaults';
import type { OnboardingProgressProps, OnboardingProgressSlot } from './types';

const pad = (value: number) => String(value).padStart(2, '0');

type ItemState = 'complete' | 'current' | 'upcoming';

const itemState = (index: number, active: number): ItemState => (index < active ? 'complete' : index === active ? 'current' : 'upcoming');

export const OnboardingProgress = <T extends ElementType = 'div'>(props: OnboardingProgressProps<T>) => {
  const theme = useComponentTheme('OnboardingProgress');
  const { labels } = useOnboardingContext('Onboarding.Progress');
  const { active, count } = useTourContext();

  const current = Math.min(active + 1, count);
  const total = count;
  const isComplete = total > 0 && current === total;

  const { rootAttrs, rest } = composeRootAttrs<OnboardingProgressProps, OnboardingProgressSlot>(OnboardingProgressBase, props as OnboardingProgressProps<'div'>, theme, {
    stateAttrs: ({ type = DEFAULT_PROGRESS_TYPE }) => ({
      'data-type': type,
      'data-complete': isComplete ? '' : undefined,
    }),
  });
  const { as, type = DEFAULT_PROGRESS_TYPE, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  const slot = (name: Exclude<OnboardingProgressSlot, 'root'>) =>
    buildSlotAttrs(OnboardingProgressBase.getSlotProps(name), name, {
      themeSlotProps: theme?.slotProps,
      themeClassNames: theme?.classNames,
      instanceSlotProps: props.slotProps,
      instanceClassNames: props.classNames,
    });

  let content: ReactNode;
  if (type === 'text') {
    // Split the template on `{current}` so the step number can take the
    // accent colour while a translation keeps its own word order.
    const [before = '', after = ''] = labels.progressText.split('{current}');
    content = (
      <>
        {formatLabel(before, { total })}
        <span {...slot('current')}>{current}</span>
        {formatLabel(after, { total })}
      </>
    );
  } else if (type === 'slider') {
    const percent = total > 0 ? (current / total) * 100 : 0;
    content = (
      <>
        <span {...slot('count')} data-current="">
          {pad(current)}
        </span>
        <span {...slot('track')}>
          <span {...slot('bar')} style={{ width: `${percent}%` }} />
        </span>
        <span {...slot('count')}>{pad(total)}</span>
      </>
    );
  } else {
    content = Array.from({ length: total }, (_, index) => <span key={index} {...slot('item')} data-state={itemState(index, active)} />);
  }

  // One image for assistive tech: "Step 2 of 5". The visual parts are hidden.
  return (
    <Component role="img" aria-label={formatLabel(labels.progress, { current, total })} {...nativeProps} {...rootAttrs} ref={ref}>
      <span aria-hidden="true" style={{ display: 'contents' }}>
        {content}
      </span>
    </Component>
  );
};

OnboardingProgress.displayName = 'Onboarding.Progress';
