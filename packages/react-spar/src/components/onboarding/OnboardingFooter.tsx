import type { ElementType } from 'react';

import { composeRootAttrs } from '../../core';
import { useComponentTheme } from '../../provider';

import { OnboardingFooterBase } from './base';
import { OnboardingFooterTypeProvider, useOnboardingContext } from './context';
import { DEFAULT_FOOTER_TYPE } from './defaults';
import type { OnboardingFooterProps, OnboardingFooterSlot } from './types';

export const OnboardingFooter = <T extends ElementType = 'div'>(props: OnboardingFooterProps<T>) => {
  const theme = useComponentTheme('OnboardingFooter');
  useOnboardingContext('Onboarding.Footer');

  const { rootAttrs, rest } = composeRootAttrs<OnboardingFooterProps, OnboardingFooterSlot>(OnboardingFooterBase, props as OnboardingFooterProps<'div'>, theme, {
    stateAttrs: ({ footerType = DEFAULT_FOOTER_TYPE }) => ({ 'data-footer-type': footerType }),
  });
  const { as, footerType = DEFAULT_FOOTER_TYPE, children, ref, ...nativeProps } = rest;
  const Component = (as ?? 'div') as ElementType;

  return (
    <OnboardingFooterTypeProvider value={footerType}>
      <Component {...nativeProps} {...rootAttrs} ref={ref}>
        {children}
      </Component>
    </OnboardingFooterTypeProvider>
  );
};

OnboardingFooter.displayName = 'Onboarding.Footer';
