import { Node } from '@tiptap/react';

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
    if (host === 'youtu.be') return `https://www.youtube.com/embed/${url.pathname.slice(1)}`;
    if (host === 'youtube.com' || host === 'm.youtube.com') {
      const id = url.searchParams.get('v');
      if (url.pathname === '/watch' && id) return `https://www.youtube.com/embed/${id}`;
      const short = /^\/shorts\/([\w-]+)/.exec(url.pathname);
      if (short) return `https://www.youtube.com/embed/${short[1]}`;
    }
    if (host === 'vimeo.com' && /^\/\d+/.test(url.pathname)) return `https://player.vimeo.com/video${url.pathname}`;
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
        width: { default: null },
        height: { default: null },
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
            return { src, width: node.getAttribute('width'), height: node.getAttribute('height'), title: node.getAttribute('title') };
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
