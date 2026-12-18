import { Node } from '@tiptap/react';

import { isDevelopment } from '../../utils';

const HOST_ENTRY = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;
// Two-label public suffixes (com.tr, co.uk, ...): listing one would open every site under it.
const SHARED_SUFFIX = /^(com|co|org|net|gov|edu|ac)\.[a-z]{2}$/i;

/**
 * Keeps only usable `embedHosts` entries: bare host names with at least one dot (`youtube.com`).
 * Schemes, paths, wildcards (`*.youtube.com`), single labels (`com`) and shared suffixes (`co.uk`)
 * are ignored, with a development warning, because they would never match (or match far too much).
 */
export const normalizeEmbedHosts = (hosts: readonly string[] | undefined): string[] => {
  const kept: string[] = [];
  for (const raw of hosts ?? []) {
    const entry = raw.trim();
    if (HOST_ENTRY.test(entry) && !SHARED_SUFFIX.test(entry)) kept.push(entry.toLowerCase());
    else if (isDevelopment()) {
      // eslint-disable-next-line no-console
      console.warn(
        `Editor: embedHosts entry "${raw}" is ignored. Use a bare host name such as "youtube.com" (subdomains match): no scheme, path or wildcard, and not a shared suffix like "com" or "co.uk".`,
      );
    }
  }
  return kept;
};

const clampSize = (value: string | null, max: number, fallback: string): string => {
  const n = Number.parseInt(value ?? '', 10);
  return Number.isFinite(n) && n >= 50 ? String(Math.min(n, max)) : fallback;
};

const ID = /^[\w-]+$/;

/** `t=90`, `t=90s`, `t=1m30s` to seconds. */
const startSeconds = (value: string | null): number => {
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/.exec(value ?? '');
  if (!match) return 0;
  return Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
};

/** `host` is allowed when it equals an entry or is a subdomain of one. Only `https` is ever embedded. */
export const isEmbedAllowed = (src: string, hosts: readonly string[]): boolean => {
  try {
    const url = new URL(src);
    if (url.protocol !== 'https:') return false;
    const host = url.hostname.toLowerCase();
    return hosts.some(entry => {
      const allowed = entry.toLowerCase();
      return host === allowed || host.endsWith(`.${allowed}`);
    });
  } catch {
    return false;
  }
};

/**
 * Turns a pasted page URL into the matching player URL for the two common video hosts
 * (YouTube watch / short links, Vimeo); anything else is returned as typed.
 */
export const toEmbedUrl = (input: string): string => {
  const value = input.trim();
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./i, '').toLowerCase();
    const youtube = (id: string | undefined | null) => {
      if (!id || !ID.test(id)) return value; // not a video id: left as typed, then refused by the host check
      const start = startSeconds(url.searchParams.get('t') ?? url.searchParams.get('start'));
      return `https://www.youtube.com/embed/${id}${start ? `?start=${start}` : ''}`;
    };
    if (host === 'youtu.be') return youtube(url.pathname.slice(1));
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      if (url.pathname === '/watch') return youtube(url.searchParams.get('v'));
      const short = /^\/shorts\/([^/]+)/.exec(url.pathname);
      if (short) return youtube(short[1]);
    }
    if (host === 'vimeo.com' && /^\/\d+$/.test(url.pathname)) return `https://player.vimeo.com/video${url.pathname}`;
  } catch {
    // Not a URL: returned unchanged, then refused by the host check.
  }
  return value;
};

/**
 * A sandboxed `<iframe>` block. It is only part of the schema when the consumer passes `embedHosts`,
 * and an iframe whose address is not on that list is dropped while parsing (`value`, the source
 * view, paste), not just refused in the panel.
 */
export const createEmbed = (hosts: readonly string[]) =>
  Node.create({
    name: 'embed',
    group: 'block',
    atom: true,
    draggable: true,
    addAttributes() {
      return {
        src: { default: null },
        // Parsed here, not in the rule's getAttrs: Tiptap lets attribute parsers win over getAttrs.
        width: { default: '560', parseHTML: (element: HTMLElement) => clampSize(element.getAttribute('width'), 1920, '560') },
        height: { default: '315', parseHTML: (element: HTMLElement) => clampSize(element.getAttribute('height'), 1080, '315') },
        title: { default: null },
      };
    },
    parseHTML() {
      return [
        {
          tag: 'iframe[src]',
          getAttrs: element => {
            const src = (element as HTMLElement).getAttribute('src') ?? '';
            if (!isEmbedAllowed(src, hosts)) return false;
            const node = element as HTMLElement;
            return { src, title: node.getAttribute('title') };
          },
        },
      ];
    },
    renderHTML({ HTMLAttributes }) {
      return [
        'iframe',
        {
          ...HTMLAttributes,
          allowfullscreen: 'true',
          allow: 'fullscreen; picture-in-picture',
          loading: 'lazy',
          referrerpolicy: 'strict-origin-when-cross-origin',
          sandbox: 'allow-scripts allow-same-origin allow-presentation allow-popups',
        },
      ];
    },
  });
