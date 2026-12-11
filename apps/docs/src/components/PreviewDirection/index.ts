import { useSyncExternalStore } from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

export type PreviewDirection = 'ltr' | 'rtl';

// One direction for every live preview on the site, kept for the browser tab
// so it survives moving between component pages. A module-level store rather
// than React context: the previews, the toggle buttons and the document
// syncer in `theme/Root` live in separate trees.
const STORAGE_KEY = 'takeoff-docs-preview-direction';
const listeners = new Set<() => void>();
let current: PreviewDirection | undefined;

const read = (): PreviewDirection => {
  if (current === undefined) {
    try {
      current = window.sessionStorage.getItem(STORAGE_KEY) === 'rtl' ? 'rtl' : 'ltr';
    } catch {
      current = 'ltr';
    }
  }
  return current;
};

export const setPreviewDirection = (next: PreviewDirection) => {
  if (read() === next) return;
  current = next;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts until reload.
  }
  listeners.forEach(listener => listener());
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

// The server always renders left-to-right; a stored choice applies after hydration.
const readOnServer = (): PreviewDirection => 'ltr';

export const usePreviewDirection = (): PreviewDirection => useSyncExternalStore(subscribe, read, readOnServer);

/**
 * True on a right-to-left language (Arabic). Docusaurus then writes `<html dir="rtl">`
 * itself, so the RTL switch is hidden and the document syncer stays out of the way.
 */
export const useRtlLocale = (): boolean => {
  const { i18n } = useDocusaurusContext();
  return i18n.localeConfigs[i18n.currentLocale]?.direction === 'rtl';
};
