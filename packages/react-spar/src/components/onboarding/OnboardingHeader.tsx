import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingHeaderBase } from './base';
import { useOnboardingContext } from './context';
import { DEFAULT_HEADER_TYPE } from './defaults';
import type { OnboardingHeaderProps, OnboardingHeaderSlot } from './types';

export const OnboardingHeader = <T extends ElementType = 'div'>(props: OnboardingHeaderProps<T>) => {
  const theme = useComponentTheme('OnboardingHeader');
  useOnboardingContext('Onboarding.Header');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingHeaderProps, OnboardingHeaderSlot>(OnboardingHeaderBase, props as OnboardingHeaderProps<'div'>, theme, {
    stateAttrs: ({ headerType = DEFAULT_HEADER_TYPE }) => ({ 'data-header-type': headerType }),
  });
  const { as, headerType: _headerType, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <Component {...nativeProps} {...rootAttrs} ref={ref}>
      {children}
    </Component>
  );
};

OnboardingHeader.displayName = 'Onboarding.Header';
