import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import { themes as prismThemes } from 'prism-react-renderer';
import reactSparPackage from '../../packages/react-spar/package.json';
import sparPackage from '../../packages/spar/package.json';
import tokensPackage from '../../packages/tokens/package.json';
import tailwindPlugin from './plugins/tailwind';
import headlessScopePlugin from './plugins/headless-scope';
import packageChangelogsPlugin from './plugins/package-changelogs';
import rawSourcePlugin from './plugins/raw-source';

interface RegistryComponent {
  slug: string;
  title: string;
  category: string;
}

// Component list from the per-component registry sources (component.json + docs page title),
// so the landing page never goes stale.
function loadRegistryComponents(): RegistryComponent[] {
  const dir = resolve(__dirname, '../../packages/react-spar/src/components');
  const components: RegistryComponent[] = [];

  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const jsonPath = resolve(dir, entry.name, 'component.json');

    if (!entry.isDirectory() || !existsSync(jsonPath)) {
      continue;
    }

    const { category } = JSON.parse(readFileSync(jsonPath, 'utf8')) as { category: string };
    const docPath = resolve(__dirname, 'docs/components', `${entry.name}.mdx`);
    const title = existsSync(docPath) ? /^title:\s*(.+)$/mu.exec(readFileSync(docPath, 'utf8'))?.[1]?.trim() : undefined;

    components.push({ slug: entry.name, title: title ?? entry.name, category });
  }

  return components.sort((a, b) => a.title.localeCompare(b.title));
}

const registryComponents = loadRegistryComponents();

function loadEnvFile(fileName: string): void {
  const filePath = resolve(process.cwd(), fileName);

  if (!existsSync(filePath)) {
    return;
  }

  const fileContents = readFileSync(filePath, 'utf8');

  for (const rawLine of fileContents.split(/\r?\n/u)) {
    const line = rawLine.trim();

    if (!line || line.startsWith('#')) {
      continue;
    }

    const separatorIndex = line.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = line.slice(0, separatorIndex).trim();
    const rawValue = line.slice(separatorIndex + 1).trim();
    const normalizedValue = rawValue.replace(/^['"]|['"]$/gu, '');

    if (key && process.env[key] === undefined) {
      process.env[key] = normalizedValue;
    }
  }
}

loadEnvFile('.env.local');
loadEnvFile('.env');

// The Algolia search key is supplied at build time and never committed. Builds
// without it (local dev, CI) ship without the search box.
const algoliaSearchApiKey = process.env.ALGOLIA_SEARCH_API_KEY;

if (!algoliaSearchApiKey) {
  console.warn('[docs] ALGOLIA_SEARCH_API_KEY is not set; building without Algolia search.');
}

// Takeoff Icons is consumed from npm; its version is the one installed for the docs.
const iconsVersion = (JSON.parse(readFileSync(resolve(process.cwd(), 'node_modules/@takeoff-icons/core/package.json'), 'utf8')) as { version: string }).version;

const config: Config = {
  title: 'Takeoff Spar',
  tagline: 'Product docs for the React-first Spar wrapper layer.',
  favicon: 'img/favicon.ico',
  // The AWS deploy (deploy-docs.yml) sets DOCS_SITE_URL so canonical links and the
  // sitemap name the host the build is served from.
  url: process.env.DOCS_SITE_URL || 'https://v2.takeoffui.com',
  // A per-PR preview (deploy-docs-pr.yml) is served from a sub-path, e.g. /pr/123/.
  baseUrl: process.env.DOCS_BASE_URL || '/',
  // The develop preview (next.*) sets DOCS_NOINDEX so it adds <meta name="robots" content="noindex">
  // next to the X-Robots-Tag header CloudFront sends.
  noIndex: process.env.DOCS_NOINDEX === 'true',
  stylesheets: ['https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&display=swap'],
  onBrokenLinks: 'throw',
  customFields: {
    // Counted from the per-component registry sources so the landing page never goes stale.
    componentCount: registryComponents.length,
    // Shown next to the product name in the navbar switcher.
    productVersions: {
      react: reactSparPackage.version,
      headless: sparPackage.version,
      icons: iconsVersion,
      tokens: tokensPackage.version,
    },
  },
  i18n: {
    defaultLocale: 'en',
    // English stays at the root, so every existing URL keeps working; the other
    // languages live under /tr/, /de/, /fr/ and /ar/. A page with no translation
    // shows its English content inside the translated site chrome.
    // DOCS_LOCALES (comma-separated) builds a subset, e.g. `DOCS_LOCALES=en` for a quick local build.
    locales: process.env.DOCS_LOCALES ? process.env.DOCS_LOCALES.split(',').map(locale => locale.trim()) : ['en', 'tr', 'de', 'fr', 'ar'],
    localeConfigs: {
      en: { label: 'English', htmlLang: 'en' },
      tr: { label: 'Türkçe', htmlLang: 'tr' },
      de: { label: 'Deutsch', htmlLang: 'de' },
      fr: { label: 'Français', htmlLang: 'fr' },
      // Arabic sets <html dir="rtl">: the whole site and every live example render right-to-left.
      ar: { label: 'العربية', htmlLang: 'ar', direction: 'rtl' },
    },
  },
  markdown: {
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  presets: [
    [
      'classic',
      {
        blog: false,
        docs: {
          sidebarPath: './sidebars.ts',
          sidebarCollapsed: false,
        },
        theme: {
          // headless/index.scss is scoped to /headless routes by plugins/headless-scope.ts.
          customCss: ['./src/css/custom.css', './src/css/headless/index.scss'],
        },
      } satisfies Preset.Options,
    ],
  ],
  plugins: [
    tailwindPlugin,
    // After tailwind: it replaces the PostCSS plugin list, this one appends to it.
    headlessScopePlugin,
    'docusaurus-plugin-sass',
    packageChangelogsPlugin,
    // After every plugin that adds JS or CSS loaders: it makes their rules skip `?raw` imports.
    rawSourcePlugin,
    [
      '@docusaurus/plugin-content-docs',
      {
        id: 'icons',
        path: 'icons',
        routeBasePath: 'icons',
        sidebarPath: './sidebars.icons.ts',
        sidebarCollapsed: false,
      },
    ],
    [
      // Takeoff Headless: the @turkish-technology/spar primitives, moved from the
      // standalone Spar site (spar.app.turkishtechlab.com). Its landing and
      // accessibility pages live in src/pages/headless.
      '@docusaurus/plugin-content-docs',
      {
        id: 'headless',
        path: 'headless',
        routeBasePath: 'headless/docs',
        sidebarPath: './sidebars.headless.ts',
      },
    ],
    [
      // Takeoff Blocks: copy-paste compositions of react-spar components. Their
      // source lives in src/blocks and is type-checked and built with the site.
      '@docusaurus/plugin-content-docs',
      {
        id: 'blocks',
        path: 'blocks',
        routeBasePath: 'blocks',
        sidebarPath: './sidebars.blocks.ts',
        sidebarCollapsed: false,
      },
    ],
  ],
  themeConfig: {
    image: 'img/takeoff-og.jpg',
    prism: {
      theme: prismThemes.github,
      darkTheme: prismThemes.vsDark,
    },
    colorMode: {
      defaultMode: 'light',
      respectPrefersColorScheme: false,
    },
    navbar: {
      title: 'Takeoff Spar',
      logo: {
        alt: 'Takeoff Spar',
        src: 'img/brand-mark.svg',
        srcDark: 'img/brand-mark-dark.svg',
        width: 22,
        height: 22,
      },
      hideOnScroll: false,
      items: [
        // Takeoff React · Takeoff Headless · Takeoff Icons, with the current product's version.
        {
          type: 'custom-productSwitcher',
          position: 'left',
        },
        // The product's own links (Docs, Changelog, …), defined in src/components/ProductSwitcher.
        {
          type: 'custom-productNav',
          position: 'left',
        },
        {
          type: 'search',
          position: 'right',
        },
        // Language menu; Docusaurus keeps the reader on the same page in the other language.
        {
          type: 'localeDropdown',
          position: 'right',
          className: 'navbar__locale-dropdown',
        },
        // Right-to-left switch for the whole site, defined in src/components/PreviewDirection.
        {
          type: 'custom-directionToggle',
          position: 'right',
        },
        // GitHub link and "Get started" button of the product being read.
        {
          type: 'custom-productActions',
          position: 'right',
        },
      ],
    },
    ...(algoliaSearchApiKey
      ? {
          algolia: {
            appId: process.env.ALGOLIA_APP_ID || 'UG7TKIU7YU',
            apiKey: algoliaSearchApiKey,
            indexName: process.env.ALGOLIA_INDEX_NAME || 'takeoff_v2_docs',
            contextualSearch: true,
            searchPagePath: 'search',
            insights: false,
          },
        }
      : {}),
  } satisfies Preset.ThemeConfig,
};

export default config;
