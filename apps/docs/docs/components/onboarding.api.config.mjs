/**
 * API table source-of-truth for the Onboarding docs page.
 *
 * Picked up by `apps/docs/scripts/generate-api-mdx.mjs`, which rewrites the
 * API block of the sibling `onboarding.mdx` whenever this file or
 * `packages/react-spar/src/components/onboarding/types.ts` changes.
 */

const onboardingTypesFile = 'packages/react-spar/src/components/onboarding/types.ts';
const sparTourDocsUrl = 'https://v2.takeoffui.com/headless/docs/Components/Tour';

const rootDataAttribute = {
  attribute: 'data-slot="root"',
  appliedWhen: 'Always',
  purpose: 'Stable selector for wrapper styling on the root slot.',
};

const part = (typeName, displayName, headingBase, dataAttributes = []) => ({
  sourceFile: onboardingTypesFile,
  typeName,
  displayName,
  headingBase,
  prependPropNames: ['children'],
  appendPropNames: ['className'],
  skipPropNames: ['ref'],
  dataAttributes: [rootDataAttribute, ...dataAttributes],
});

export default {
  components: [
    {
      sourceFile: onboardingTypesFile,
      typeName: 'OnboardingProps',
      displayName: 'Onboarding',
      headingBase: 'onboarding',
      prependPropNames: ['children'],
      sparDocsUrl: sparTourDocsUrl,
      sparDocsLabel: 'Spar Tour docs',
      dataAttributes: [],
    },
    {
      sourceFile: onboardingTypesFile,
      typeName: 'OnboardingStepProps',
      displayName: 'Onboarding.Step',
      headingBase: 'onboarding-step',
      prependPropNames: ['children'],
      dataAttributes: [],
    },
    part('OnboardingOverlayProps', 'Onboarding.Overlay', 'onboarding-overlay', [
      { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while rendered. Emitted by Spar.' },
      { attribute: 'data-spotlight', appliedWhen: 'When the active step has a target.', purpose: 'The overlay has a cutout around the target.' },
    ]),
    part('OnboardingContentProps', 'Onboarding.Content', 'onboarding-content', [
      { attribute: 'data-type', appliedWhen: 'Always', purpose: 'Reflects the root `type` (card surface).' },
      { attribute: 'data-state', appliedWhen: 'Always', purpose: '`open` while rendered. Emitted by Spar.' },
      { attribute: 'data-placement', appliedWhen: 'Always', purpose: 'Resolved side, or `center` when the step has no target (modal layout).' },
      { attribute: 'data-side', appliedWhen: 'Targeted steps', purpose: 'Resolved side after flipping.' },
      { attribute: 'data-align', appliedWhen: 'Targeted steps', purpose: 'Resolved alignment.' },
      { attribute: 'data-reference-hidden', appliedWhen: 'When the target is scrolled out of view.', purpose: 'Hook to hide or fade the card.' },
    ]),
    part('OnboardingArrowProps', 'Onboarding.Arrow', 'onboarding-arrow'),
    part('OnboardingHeaderProps', 'Onboarding.Header', 'onboarding-header', [
      { attribute: 'data-header-type', appliedWhen: 'Always', purpose: 'Reflects the resolved `headerType`.' },
    ]),
    part('OnboardingIconProps', 'Onboarding.Icon', 'onboarding-icon'),
    part('OnboardingTitleProps', 'Onboarding.Title', 'onboarding-title'),
    part('OnboardingCloseProps', 'Onboarding.Close', 'onboarding-close', [{ attribute: 'data-tour-close', appliedWhen: 'Always', purpose: 'Emitted by Spar.' }]),
    part('OnboardingBodyProps', 'Onboarding.Body', 'onboarding-body'),
    part('OnboardingMediaProps', 'Onboarding.Media', 'onboarding-media'),
    part('OnboardingDescriptionProps', 'Onboarding.Description', 'onboarding-description'),
    part('OnboardingFooterProps', 'Onboarding.Footer', 'onboarding-footer', [
      { attribute: 'data-footer-type', appliedWhen: 'Always', purpose: 'Reflects the resolved `footerType`.' },
    ]),
    part('OnboardingProgressProps', 'Onboarding.Progress', 'onboarding-progress', [
      { attribute: 'data-type', appliedWhen: 'Always', purpose: 'Reflects the resolved progress `type`.' },
      { attribute: 'data-complete', appliedWhen: 'On the last step', purpose: 'Every step is reached.' },
      { attribute: 'data-state', appliedWhen: 'On `item` slots (dot, stepper)', purpose: '`complete`, `current` or `upcoming`.' },
    ]),
    part('OnboardingActionsProps', 'Onboarding.Actions', 'onboarding-actions'),
    part('OnboardingPrevProps', 'Onboarding.Prev', 'onboarding-prev', [
      { attribute: 'data-tour-prev', appliedWhen: 'Always', purpose: 'Emitted by Spar. Not rendered on the first step.' },
    ]),
    part('OnboardingNextProps', 'Onboarding.Next', 'onboarding-next', [
      { attribute: 'data-tour-next', appliedWhen: 'Always', purpose: 'Emitted by Spar.' },
      { attribute: 'data-last', appliedWhen: 'On the last step', purpose: 'Next finishes the tour.' },
    ]),
  ],
};
