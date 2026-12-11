// Run after `next build`: the build only proves the code compiles. This proves
// react-spar actually rendered on the server, by looking for its text in the
// prerendered HTML of each page.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../.next/server/app/', import.meta.url));

const expected = {
  'index.html': ['Server button', 'Server badge'],
  'client.html': ['Accordion trigger', 'Accordion content', 'Open dialog'],
};

let failed = false;
for (const [file, texts] of Object.entries(expected)) {
  const html = readFileSync(dir + file, 'utf8');
  for (const text of texts) {
    if (!html.includes(text)) {
      console.error(`FAIL ${file}: prerendered HTML does not contain "${text}"`);
      failed = true;
    }
  }
  if (!/data-theme="light"|data-slot=/.test(html)) {
    console.error(`FAIL ${file}: no react-spar markup (data-theme / data-slot) found`);
    failed = true;
  }
}
if (failed) process.exit(1);
console.log('next-smoke: prerendered HTML contains react-spar output');
