import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown } from '../src/lib/markdown.mjs';

test('article headings keep one page title and images receive safe generated attributes', async () => {
  const content = '# Subtitle\n\n![Lake shore](/images/lake.jpg)\n\n<script>bad()</script>';
  const html = await renderMarkdown(content, async src => {
    assert.equal(src,'/images/lake.jpg');
    return {src:'/_astro/lake.webp', width:720, height:480, loading:'lazy'};
  });
  assert.match(html, /<h2>Subtitle<\/h2>/);
  assert.doesNotMatch(html, /<h1|<script/);
  assert.match(html, /src="\/_astro\/lake.webp" alt="Lake shore"/);
  assert.match(html, /width="720" height="480" loading="lazy"/);
});
