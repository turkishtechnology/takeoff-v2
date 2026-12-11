import React, { useEffect } from 'react';
import { useLocation } from '@docusaurus/router';
import { HtmlClassNameProvider } from '@docusaurus/theme-common';
import useBaseUrl from '@docusaurus/useBaseUrl';

import { usePreviewDirection, useRtlLocale } from '../components/PreviewDirection';

// Sync Docusaurus dark mode (data-theme='dark') → our token system (data-scheme='dark')
function SchemeSyncer() {
  useEffect(() => {
    const html = document.documentElement;

    const sync = () => {
      const docTheme = html.getAttribute('data-theme');
      if (docTheme === 'dark') {
        html.setAttribute('data-scheme', 'dark');
      } else {
        html.removeAttribute('data-scheme');
      }
    };

    // Initial sync
    sync();

    // Observe Docusaurus theme changes
    const observer = new MutationObserver(mutations => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') {
          sync();
        }
      }
    });
    observer.observe(html, { attributes: true, attributeFilter: ['data-theme'] });

    return () => observer.disconnect();
  }, []);

  return null;
}

// The live previews' RTL switch flips the whole document, so portalled content
// (dialogs, drawers, toasts) is right-to-left too, as it would be in a real
// right-to-left app. Docusaurus owns `<html dir>` and writes it again on
// navigation, so the choice is re-applied whenever it is overwritten.
// On a right-to-left language (Arabic) Docusaurus already writes `dir="rtl"`
// and the switch is hidden, so the syncer leaves the document alone.
function PreviewDirectionSyncer() {
  const direction = usePreviewDirection();
  const rtlLocale = useRtlLocale();

  useEffect(() => {
    if (rtlLocale) return;

    const html = document.documentElement;

    if (direction !== 'rtl') {
      // Runs after every cleanup of the same commit, so it also undoes a
      // provider restoring an `rtl` it captured from this syncer.
      if (html.dir === 'rtl') html.dir = 'ltr';
      return;
    }

    const apply = () => {
      if (html.dir !== 'rtl') html.dir = 'rtl';
    };
    apply();
    const observer = new MutationObserver(apply);
    observer.observe(html, { attributes: true, attributeFilter: ['dir'] });

    return () => observer.disconnect();
  }, [direction, rtlLocale]);

  return null;
}

// Every /headless route gets `headless-scope` on <html>; the Takeoff Headless styles
// only match below it (see plugins/headless-scope.ts). Set during SSR too, so no flash.
function HeadlessScope({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const headlessBase = useBaseUrl('/headless');
  const inHeadless = pathname === headlessBase || pathname.startsWith(`${headlessBase}/`);

  return inHeadless ? <HtmlClassNameProvider className="headless-scope">{children}</HtmlClassNameProvider> : <>{children}</>;
}

export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SchemeSyncer />
      <PreviewDirectionSyncer />
      <HeadlessScope>{children}</HeadlessScope>
    </>
  );
}
