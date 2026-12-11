import { useState, type JSX } from 'react';
import { translate } from '@docusaurus/Translate';
import styles from './InstallBlock.module.css';

type PackageManager = 'pnpm' | 'npm' | 'yarn' | 'bun';

const INSTALL_COMMANDS: Record<PackageManager, string> = {
  pnpm: 'pnpm add @takeoff-ui/react-spar @takeoff-design/tokens',
  npm: 'npm install @takeoff-ui/react-spar @takeoff-design/tokens',
  yarn: 'yarn add @takeoff-ui/react-spar @takeoff-design/tokens',
  bun: 'bun add @takeoff-ui/react-spar @takeoff-design/tokens',
};

const CSS_IMPORT = `import '@takeoff-design/tokens/css/default/theme.css';`;

const PROVIDER_SNIPPET = `import { TakeoffSparProvider } from '@takeoff-ui/react-spar';
import '@takeoff-design/tokens/css/default/theme.css';

export function App({ children }) {
  return (
    <TakeoffSparProvider colorMode="light">
      {children}
    </TakeoffSparProvider>
  );
}`;

function CopyButton({ value }: { value: string }): JSX.Element {
  const [copied, setCopied] = useState(false);
  const onCopy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // noop — clipboard denied
    }
  };
  return (
    <button
      type="button"
      className={`${styles.copyBtn} ${copied ? styles.copied : ''}`}
      onClick={onCopy}
      aria-label={
        copied
          ? translate({ id: 'landing.install.copiedToClipboard', message: 'Copied to clipboard', description: 'Accessible name of a landing install copy button after copying' })
          : translate({ id: 'landing.install.copyToClipboard', message: 'Copy to clipboard', description: 'Accessible name of a landing install copy button' })
      }
    >
      {copied
        ? translate({ id: 'landing.install.copied', message: 'Copied', description: 'Label of a landing install copy button after copying' })
        : translate({ id: 'landing.install.copy', message: 'Copy', description: 'Label of a landing install copy button' })}
    </button>
  );
}

function InstallCommandCode({ command }: { command: string }): JSX.Element {
  const [tool, verb, ...packages] = command.split(' ');

  return (
    <code className={styles.code}>
      <span className={styles.codeLine}>
        <span className={styles.prompt}>$</span>
        <span className={styles.cliTool}>{tool}</span>
        <span className={styles.punct}> </span>
        <span className={styles.cliVerb}>{verb}</span>
        {packages.map(pkg => (
          <span key={pkg}>
            <span className={styles.punct}> </span>
            <span className={styles.cliPackage}>{pkg}</span>
          </span>
        ))}
      </span>
    </code>
  );
}

function ImportTokensCode(): JSX.Element {
  return (
    <code className={styles.code}>
      <span className={styles.codeLine}>
        <span className={styles.kw}>import</span>
        <span className={styles.punct}> </span>
        <span className={styles.str}>'@takeoff-design/tokens/css/default/theme.css'</span>
        <span className={styles.punct}>;</span>
      </span>
    </code>
  );
}

function ProviderCode(): JSX.Element {
  return (
    <code className={styles.code}>
      <span className={styles.codeLine}>
        <span className={styles.kw}>import</span>
        <span className={styles.punct}> {'{ '}</span>
        <span className={styles.fn}>TakeoffSparProvider</span>
        <span className={styles.punct}>{' }'}</span>
        <span className={styles.punct}> </span>
        <span className={styles.kw}>from</span>
        <span className={styles.punct}> </span>
        <span className={styles.str}>'@takeoff-ui/react-spar'</span>
        <span className={styles.punct}>;</span>
      </span>
      <span className={styles.codeLine}>
        <span className={styles.kw}>import</span>
        <span className={styles.punct}> </span>
        <span className={styles.str}>'@takeoff-design/tokens/css/default/theme.css'</span>
        <span className={styles.punct}>;</span>
      </span>
      <span className={styles.codeLine}> </span>
      <span className={styles.codeLine}>
        <span className={styles.kw}>export</span>
        <span className={styles.punct}> </span>
        <span className={styles.kw}>function</span>
        <span className={styles.punct}> </span>
        <span className={styles.fn}>App</span>
        <span className={styles.punct}>({'{ '}</span>
        <span className={styles.attr}>children</span>
        <span className={styles.punct}>
          {' }'}) {'{'}
        </span>
      </span>
      <span className={styles.codeLine}>
        {'  '}
        <span className={styles.kw}>return</span>
        <span className={styles.punct}> (</span>
      </span>
      <span className={styles.codeLine}>
        {'    '}
        <span className={styles.punct}>&lt;</span>
        <span className={styles.tag}>TakeoffSparProvider</span>
        <span className={styles.punct}> </span>
        <span className={styles.attr}>colorMode</span>
        <span className={styles.punct}>=</span>
        <span className={styles.str}>"light"</span>
        <span className={styles.punct}>&gt;</span>
      </span>
      <span className={styles.codeLine}>
        {'      '}
        <span className={styles.punct}>{'{'}</span>
        <span className={styles.attr}>children</span>
        <span className={styles.punct}>{'}'}</span>
      </span>
      <span className={styles.codeLine}>
        {'    '}
        <span className={styles.punct}>&lt;/</span>
        <span className={styles.tag}>TakeoffSparProvider</span>
        <span className={styles.punct}>&gt;</span>
      </span>
      <span className={styles.codeLine}>
        {'  '}
        <span className={styles.punct}>);</span>
      </span>
      <span className={styles.codeLine}>
        <span className={styles.punct}>{'}'}</span>
      </span>
    </code>
  );
}

export default function InstallBlock(): JSX.Element {
  const [pm, setPm] = useState<PackageManager>('pnpm');
  const activeCommand = INSTALL_COMMANDS[pm];

  return (
    <section className={styles.section} aria-labelledby="runway-install-title">
      <div className={styles.inner}>
        <div className={styles.copy}>
          <span className={styles.eyebrow}>
            {translate({ id: 'landing.install.eyebrow', message: 'Installation', description: 'Eyebrow of the installation section on the landing page' })}
          </span>
          <h2 id="runway-install-title" className={styles.title}>
            {translate({ id: 'landing.install.title', message: 'Install once. Theme from the root.', description: 'Title of the installation section on the landing page' })}
          </h2>
          <p className={styles.lede}>
            {translate({
              id: 'landing.install.lede',
              message:
                'Install the React package with the token package, import one theme file, and wrap your app once. Spar primitives are pulled in by the React package unless you import them directly.',
              description: 'Paragraph of the installation section on the landing page',
            })}
          </p>
        </div>

        <div className={styles.steps}>
          <div className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepLabel}>
                <span className={styles.stepIndex}>01</span>
                {translate({ id: 'landing.install.step.install', message: 'Install', description: 'Label of installation step 1 on the landing page' })}
              </span>
              <div
                className={styles.tabs}
                role="tablist"
                aria-label={translate({
                  id: 'landing.install.packageManager',
                  message: 'Package manager',
                  description: 'Accessible name of the package manager tabs on the landing page',
                })}
              >
                {(['pnpm', 'npm', 'yarn', 'bun'] as PackageManager[]).map(candidate => (
                  <button
                    key={candidate}
                    type="button"
                    role="tab"
                    aria-selected={pm === candidate}
                    className={`${styles.tab} ${pm === candidate ? styles.tabActive : ''}`}
                    onClick={() => setPm(candidate)}
                  >
                    {candidate}
                  </button>
                ))}
              </div>
            </div>
            <div className={styles.codeWrap}>
              <pre>
                <InstallCommandCode command={activeCommand} />
              </pre>
              <CopyButton value={activeCommand} />
            </div>
          </div>

          <div className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepLabel}>
                <span className={styles.stepIndex}>02</span>
                {translate({ id: 'landing.install.step.importTokens', message: 'Import tokens', description: 'Label of installation step 2 on the landing page' })}
              </span>
              <span className={styles.tab}>
                {translate({ id: 'landing.install.appEntry', message: 'app entry', description: 'Lowercase tag naming the file where step 2 goes (the app entry file)' })}
              </span>
            </div>
            <div className={styles.codeWrap}>
              <pre>
                <ImportTokensCode />
              </pre>
              <CopyButton value={CSS_IMPORT} />
            </div>
          </div>

          <div className={styles.step}>
            <div className={styles.stepHead}>
              <span className={styles.stepLabel}>
                <span className={styles.stepIndex}>03</span>
                {translate({ id: 'landing.install.step.wrapApp', message: 'Wrap the app', description: 'Label of installation step 3 on the landing page' })}
              </span>
              <span className={styles.tab}>root.tsx</span>
            </div>
            <div className={styles.codeWrap}>
              <pre>
                <ProviderCode />
              </pre>
              <CopyButton value={PROVIDER_SNIPPET} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
