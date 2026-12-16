import { type ReactNode, useEffect, useRef, useState } from 'react';
import { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useColorMode, useStorageSlot } from '@docusaurus/theme-common';
import { Highlight, themes } from 'prism-react-renderer';
import { ToggleButtonGroup } from '@takeoff-ui/react-spar';
import { CheckIconOutlinedRounded } from '@takeoff-icons/react/check';
import { CopyIconOutlinedRounded } from '@takeoff-icons/react/copy';
import { toPlainCss } from '@site/src/blocks/plain-css.mjs';
import { toTailwind } from '@site/src/blocks/tailwind.mjs';
import { CollapsibleCodeBlock } from '@site/src/components/LiveCode/CollapsibleCodeBlock';
import { ReactSparDemoRoot } from '@site/src/components/ReactSparDocs';
import '@site/src/components/LiveCode/LiveCode.css';
import styles from './styles.module.css';

export interface BlockFile {
  name: string;
  code: string;
}

export interface BlockExample {
  state: 'default' | 'loading' | 'empty' | 'error';
  preview: ReactNode;
  /** The files to copy, the block itself first. Import them with `?raw`. */
  files: readonly BlockFile[];
}

interface BlockPreviewProps {
  /** Folder of the block under src/blocks, e.g. "flight-ops/flight-progress-header". `gen:llms` reads the files from it. */
  block: string;
  examples: readonly BlockExample[];
}

type Width = 'full' | 'tablet' | 'mobile';
type Styling = 'modules' | 'css' | 'tailwind';

const getStateLabels = (): Record<BlockExample['state'], string> => ({
  default: translate({ id: 'blockPreview.state.default', message: 'Default', description: 'Block example: the usual state' }),
  loading: translate({ id: 'blockPreview.state.loading', message: 'Loading', description: 'Block example: data is loading' }),
  empty: translate({ id: 'blockPreview.state.empty', message: 'Empty', description: 'Block example: there is no data' }),
  error: translate({ id: 'blockPreview.state.error', message: 'Error', description: 'Block example: loading failed' }),
});

function CopyButton({ code }: { code: string }) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const timeoutRef = useRef<number | undefined>(undefined);
  const isCopied = copiedCode === code;

  useEffect(() => () => window.clearTimeout(timeoutRef.current), []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      return;
    }
    setCopiedCode(code);
    window.clearTimeout(timeoutRef.current);
    timeoutRef.current = window.setTimeout(() => setCopiedCode(null), 2000);
  };

  return (
    <button
      className="live-code-action-button"
      type="button"
      onClick={handleCopy}
      aria-label={
        isCopied
          ? translate({ id: 'liveCode.copiedToClipboard', message: 'Copied to clipboard', description: 'Accessible name of the code copy button after copying' })
          : translate({ id: 'liveCode.copyCode', message: 'Copy code', description: 'Accessible name of the code copy button' })
      }
      data-copied={isCopied ? '' : undefined}
    >
      {isCopied ? <CheckIconOutlinedRounded /> : <CopyIconOutlinedRounded />}
    </button>
  );
}

/**
 * Live preview of a block with the files to copy underneath. The preview
 * renders the real modules and the code panel shows their text, so the two
 * cannot differ.
 */
export default function BlockPreview({ block, examples }: BlockPreviewProps) {
  const { colorMode } = useColorMode();
  const { siteConfig } = useDocusaurusContext();
  const [state, setState] = useState(examples[0].state);
  const [width, setWidth] = useState<Width>('full');
  const [fileName, setFileName] = useState('');
  const [isCollapsed, setIsCollapsed] = useState(false);
  // Remembered for every block, like the package manager tabs on other pages.
  const [storedStyling, stylingSlot] = useStorageSlot('takeoff.blocks.styling');
  const styling: Styling = storedStyling === 'css' || storedStyling === 'tailwind' ? storedStyling : 'modules';

  const stateLabels = getStateLabels();
  const example = examples.find(item => item.state === state) ?? examples[0];
  const prefix = block.split('/').at(-1) ?? block;
  const filesByStyling: Record<Styling, () => readonly BlockFile[]> = {
    modules: () => example.files,
    css: () => example.files.map(file => toPlainCss(file, prefix)),
    tailwind: () => toTailwind(example.files),
  };
  const files = filesByStyling[styling]();
  const file = files.find(item => item.name === fileName) ?? files[0];
  const code = file.code.trim();
  const { react: version } = siteConfig.customFields?.productVersions as { react: string };

  return (
    <div className="live-code-container not-prose">
      <div className={styles.toolbar}>
        <ToggleButtonGroup
          type="light"
          size="small"
          deselectable={false}
          value={state}
          onValueChange={value => setState(value as BlockExample['state'])}
          aria-label={translate({ id: 'blockPreview.state', message: 'State', description: 'Accessible name of the block state switch' })}
        >
          {examples.map(item => (
            <ToggleButtonGroup.Item key={item.state} value={item.state}>
              {stateLabels[item.state]}
            </ToggleButtonGroup.Item>
          ))}
        </ToggleButtonGroup>
        <ToggleButtonGroup
          type="light"
          size="small"
          deselectable={false}
          value={width}
          onValueChange={value => setWidth(value as Width)}
          aria-label={translate({ id: 'blockPreview.width', message: 'Preview width', description: 'Accessible name of the block width switch' })}
        >
          <ToggleButtonGroup.Item value="full">
            {translate({ id: 'blockPreview.width.full', message: 'Full width', description: 'Block preview as wide as the page' })}
          </ToggleButtonGroup.Item>
          <ToggleButtonGroup.Item value="tablet">
            {translate({ id: 'blockPreview.width.tablet', message: 'Tablet', description: 'Block preview at tablet width' })}
          </ToggleButtonGroup.Item>
          <ToggleButtonGroup.Item value="mobile">
            {translate({ id: 'blockPreview.width.mobile', message: 'Mobile', description: 'Block preview at phone width' })}
          </ToggleButtonGroup.Item>
        </ToggleButtonGroup>
      </div>

      <div className="live-preview-card">
        <div className="live-preview-wrapper">
          <div className="live-preview">
            <div lang="en" className={styles.frame} data-width={width}>
              <ReactSparDemoRoot>{example.preview}</ReactSparDemoRoot>
            </div>
          </div>
        </div>
      </div>

      <CollapsibleCodeBlock
        isCollapsed={isCollapsed}
        onToggle={() => setIsCollapsed(value => !value)}
        headerActions={
          <>
            <ToggleButtonGroup
              type="light"
              size="small"
              deselectable={false}
              value={styling}
              onValueChange={value => {
                stylingSlot.set(value as Styling);
                setFileName('');
              }}
              aria-label={translate({ id: 'blockPreview.styling', message: 'Styling', description: 'Accessible name of the switch between CSS Modules, plain CSS and Tailwind' })}
            >
              <ToggleButtonGroup.Item value="modules">CSS Modules</ToggleButtonGroup.Item>
              <ToggleButtonGroup.Item value="css">CSS</ToggleButtonGroup.Item>
              <ToggleButtonGroup.Item value="tailwind">Tailwind</ToggleButtonGroup.Item>
            </ToggleButtonGroup>
            <CopyButton code={code} />
          </>
        }
      >
        <div
          className={styles.files}
          role="group"
          aria-label={translate({ id: 'blockPreview.files', message: 'Files', description: 'Accessible name of the list of block files' })}
        >
          {files.map(item => (
            <button key={item.name} type="button" className={styles.file} aria-pressed={item.name === file.name} onClick={() => setFileName(item.name)}>
              {item.name}
            </button>
          ))}
        </div>
        <Highlight theme={colorMode === 'dark' ? themes.vsDark : themes.github} code={code} language={file.name.endsWith('.css') ? 'css' : 'tsx'}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            // Focusable, so the scrolling code can be read with the keyboard.
            <pre className={`${className} ${styles.code}`} style={style} tabIndex={0} aria-label={file.name}>
              {tokens.map((line, lineIndex) => (
                <div key={lineIndex} {...getLineProps({ line })}>
                  {line.map((token, tokenIndex) => (
                    <span key={tokenIndex} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </CollapsibleCodeBlock>

      <p className={styles.version}>
        {translate(
          { id: 'blockPreview.version', message: 'Built and checked with {package} {version}.', description: 'Library version a block works with' },
          { package: '@takeoff-ui/react-spar', version },
        )}
      </p>
    </div>
  );
}
