import { isEmbedAllowed } from './embed';

export interface PrepareOptions {
  allowImage?: (src: string) => boolean;
  embedHosts: readonly string[];
}

const TRANSPARENT = /^(transparent|inherit|initial|none|)$/i;

const cellBackground = (element: HTMLElement): string => element.style.backgroundColor || element.getAttribute('bgcolor') || '';

/**
 * Prepares HTML that enters the editor from outside the typing path (initial content, `value`, the
 * source view, pasted HTML), in a throw-away DOM before the schema parses it:
 *  - `<img>` whose source `allowImage` refuses is dropped;
 *  - every `<iframe>` not on `embedHosts` is removed whole (its fallback text must not turn into a paragraph);
 *  - every link gets `rel="noopener noreferrer"` whatever it said (`rel="opener"` would hand a new tab
 *    control of this page), and keeps `target` only when it is `_blank`;
 *  - `<mark>` becomes a background-colour span (the schema's one background mark);
 *  - legacy table markup is turned into the styles the schema keeps: `bgcolor` / `width` attributes on
 *    cells, a table `width`, and a row background (copied to its cells).
 * On the server there is no DOM and no editing surface, so the HTML is returned as is.
 */
export const prepareHtml = (html: string, { allowImage, embedHosts }: PrepareOptions): string => {
  if (typeof DOMParser === 'undefined' || !/<(img|a|iframe|mark|t[dhr]|table)[\s>]/i.test(html)) return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const body = doc.body;

  if (allowImage) {
    body.querySelectorAll('img').forEach(image => {
      if (!allowImage(image.getAttribute('src') ?? '')) image.remove();
    });
  }
  body.querySelectorAll('iframe').forEach(frame => {
    if (!isEmbedAllowed(frame.getAttribute('src') ?? '', embedHosts)) frame.remove();
  });
  body.querySelectorAll('a').forEach(link => {
    link.setAttribute('rel', 'noopener noreferrer');
    if (link.getAttribute('target') !== '_blank') link.removeAttribute('target');
  });
  body.querySelectorAll('mark').forEach(mark => {
    const span = doc.createElement('span');
    span.style.backgroundColor = mark.style.backgroundColor || '#ffff00';
    span.append(...Array.from(mark.childNodes));
    mark.replaceWith(span);
  });
  body.querySelectorAll<HTMLElement>('tr').forEach(row => {
    const color = cellBackground(row);
    if (TRANSPARENT.test(color)) return;
    row.querySelectorAll<HTMLElement>(':scope > td, :scope > th').forEach(cell => {
      if (TRANSPARENT.test(cellBackground(cell))) cell.style.backgroundColor = color;
    });
  });
  body.querySelectorAll<HTMLElement>('td, th').forEach(cell => {
    const color = cell.getAttribute('bgcolor');
    if (color && !cell.style.backgroundColor) cell.style.backgroundColor = color;
    const width = cell.getAttribute('width');
    if (width && !cell.style.width) cell.style.width = /^\d+$/.test(width) ? `${width}px` : width;
  });
  body.querySelectorAll<HTMLElement>('table').forEach(table => {
    const width = table.getAttribute('width');
    if (width && !table.style.width) table.style.width = /^\d+$/.test(width) ? `${width}px` : width;
  });
  return body.innerHTML;
};
