import React from 'react';
import { useLocation } from '@docusaurus/router';
import { translate } from '@docusaurus/Translate';
import useBaseUrl from '@docusaurus/useBaseUrl';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import DefaultNavbarItem from '@theme/NavbarItem/DefaultNavbarItem';
import DropdownNavbarItem from '@theme/NavbarItem/DropdownNavbarItem';
import HtmlNavbarItem from '@theme/NavbarItem/HtmlNavbarItem';

type ProductId = 'react' | 'headless' | 'icons' | 'blocks';

/** A navbar link of one product: an in-site route (`to`) or an external page (`href`). */
interface ProductLink {
  label: string;
  to?: string;
  href?: string;
  /** Marks the link active on matching routes, written from the site root (`^/docs/`); defaults to an exact `to` match. */
  activeBaseRegex?: string;
}

interface Product {
  id: ProductId;
  label: string;
  /** Route prefix that belongs to the product; `null` for the default product, which owns everything else. */
  prefix: string | null;
  home: string;
  /** The navbar links shown while this product is being read. */
  links: readonly ProductLink[];
  /** Where the product's source lives (the navbar GitHub link). */
  repo: string;
  /** Target of the navbar "Get started" button. */
  getStarted: string;
  /** Left out of the switcher menu; its pages still get their own navbar. */
  unlisted?: boolean;
}

// Built on each render, so the labels are in the language being read.
const getProducts = (): readonly Product[] => {
  const docs = translate({ id: 'navbar.product.docs', message: 'Docs', description: 'Navbar link to the docs of the product being read' });
  const changelog = translate({ id: 'navbar.product.changelog', message: 'Changelog', description: 'Navbar link to the changelog of the product being read' });
  const aiAssistants = translate({ id: 'navbar.product.aiAssistants', message: 'AI assistants', description: 'Navbar link to the AI assistants page' });
  const accessibility = translate({ id: 'navbar.product.accessibility', message: 'Accessibility', description: 'Navbar link to the Takeoff Headless accessibility page' });

  return [
    {
      id: 'react',
      label: 'Takeoff React',
      prefix: null,
      home: '/docs/',
      links: [
        { label: docs, to: '/docs/', activeBaseRegex: '^/docs/(?!ai-assistants)' },
        { label: changelog, to: '/changelog', activeBaseRegex: '^/changelog' },
        { label: aiAssistants, to: '/docs/ai-assistants', activeBaseRegex: '^/docs/ai-assistants' },
      ],
      repo: 'https://github.com/turkishtechnology/takeoff-v2',
      getStarted: '/docs/',
    },
    {
      id: 'headless',
      label: 'Takeoff Headless',
      prefix: '/headless',
      home: '/headless',
      links: [
        { label: docs, to: '/headless/docs/introduction', activeBaseRegex: '^/headless/docs/(?!changelog)' },
        { label: accessibility, to: '/headless/accessibility', activeBaseRegex: '^/headless/accessibility' },
        { label: changelog, to: '/headless/docs/changelog', activeBaseRegex: '^/headless/docs/changelog' },
      ],
      repo: 'https://github.com/turkishtechnology/takeoff-v2/tree/develop/packages/spar',
      getStarted: '/headless/docs/installation',
    },
    {
      id: 'icons',
      label: 'Takeoff Icons',
      prefix: '/icons',
      home: '/icons/',
      links: [
        { label: docs, to: '/icons/', activeBaseRegex: '^/icons/(?!changelog)' },
        { label: changelog, to: '/icons/changelog', activeBaseRegex: '^/icons/changelog' },
      ],
      repo: 'https://github.com/turkishtechnology/takeoff-icons',
      getStarted: '/icons/installation',
    },
    {
      id: 'blocks',
      label: 'Takeoff Blocks',
      prefix: '/blocks',
      home: '/blocks/',
      links: [{ label: docs, to: '/blocks/', activeBaseRegex: '^/blocks/' }],
      repo: 'https://github.com/turkishtechnology/takeoff-v2/tree/develop/apps/docs/src/blocks',
      getStarted: '/blocks/usage',
      // List it once there are a few blocks to browse.
      unlisted: true,
    },
  ];
};

function useCurrentProduct(): Product {
  const { pathname } = useLocation();
  const baseUrl = useBaseUrl('/');
  const path = `/${pathname.slice(baseUrl.length)}`;
  const owned = getProducts().find(product => product.prefix !== null && (path === product.prefix || path.startsWith(`${product.prefix}/`)));
  return owned ?? getProducts()[0];
}

function useProductVersion(id: ProductId): string | undefined {
  const { siteConfig } = useDocusaurusContext();
  const versions = siteConfig.customFields?.productVersions as Partial<Record<ProductId, string>> | undefined;
  return versions?.[id];
}

interface NavbarItemProps {
  mobile?: boolean;
  position?: 'left' | 'right';
}

/** Navbar dropdown that names the product being read and switches to the others. */
export function ProductSwitcherNavbarItem({ mobile, position }: NavbarItemProps) {
  const current = useCurrentProduct();
  const version = useProductVersion(current.id);

  const label = (
    <>
      {current.label}
      {version ? <span className="navbar__version-pill">v{version}</span> : null}
    </>
  );

  return (
    <DropdownNavbarItem
      mobile={mobile}
      position={position}
      label={label}
      className="navbar__product-switcher"
      items={getProducts()
        .filter(product => !product.unlisted)
        .map(product => ({
          label: product.label,
          to: product.home,
          className: product.id === current.id ? 'dropdown__link--active' : undefined,
        }))}
    />
  );
}

/** The navbar links of the product being read: its docs plus product-specific pages. */
export function ProductNavNavbarItem({ mobile, position }: NavbarItemProps) {
  const current = useCurrentProduct();
  // The regexes are matched against the full pathname, which starts with the base URL:
  // the language (/tr/) and a pull request preview's sub-path (/pr/123/).
  const baseUrl = useBaseUrl('/');
  const fromBase = (regex: string | undefined) => regex?.replace(/^\^\//u, `^${baseUrl.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}`);

  return (
    <>
      {current.links.map(link => (
        <DefaultNavbarItem
          key={link.to ?? link.href}
          mobile={mobile}
          position={position}
          label={link.label}
          to={link.to}
          href={link.href}
          activeBaseRegex={fromBase(link.activeBaseRegex)}
        />
      ))}
    </>
  );
}

/** The right-hand GitHub link and "Get started" button, pointing at the product being read. */
export function ProductActionsNavbarItem({ mobile }: NavbarItemProps) {
  const current = useCurrentProduct();
  const getStarted = useBaseUrl(current.getStarted);

  return (
    <>
      <DefaultNavbarItem
        mobile={mobile}
        position="right"
        label="GitHub"
        href={current.repo}
        className="navbar__github-link"
        aria-label={translate({ id: 'navbar.github.ariaLabel', message: 'GitHub repository', description: 'Accessible name of the navbar GitHub link' })}
      />
      {/* Same markup the static html item rendered, so the existing .navbar__cta-primary styles apply. */}
      <HtmlNavbarItem
        mobile={mobile}
        value={`<a class="navbar__cta-primary" href="${getStarted}">${translate({ id: 'navbar.getStarted', message: 'Get started', description: 'Navbar call-to-action button' })}</a>`}
      />
    </>
  );
}
