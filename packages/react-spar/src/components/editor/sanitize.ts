/**
 * Prepares HTML that enters the editor from outside the typing path (initial content, `value`, the
 * source view, pasted HTML):
 *  - `<img>` whose source `allowImage` refuses is dropped;
 *  - every link gets `rel="noopener noreferrer"` whatever it said (`rel="opener"` would hand a new
 *    tab control of this page), and keeps `target` only when it is `_blank`.
 * On the server there is no DOM and no editing surface, so the HTML is returned as is.
 */
export const prepareHtml = (html: string, allowImage: ((src: string) => boolean) | undefined): string => {
  if (typeof DOMParser === 'undefined' || !/<(img|a)[\s>]/i.test(html)) return html;
  const doc = new DOMParser().parseFromString(html, 'text/html');
  if (allowImage) {
    doc.body.querySelectorAll('img').forEach(image => {
      if (!allowImage(image.getAttribute('src') ?? '')) image.remove();
    });
  }
  doc.body.querySelectorAll('a').forEach(link => {
    link.setAttribute('rel', 'noopener noreferrer');
    if (link.getAttribute('target') !== '_blank') link.removeAttribute('target');
  });
  return doc.body.innerHTML;
};
