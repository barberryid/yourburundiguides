import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

// Raw HTML is disabled; the sanitizer also rejects unsafe link protocols.
const markdown = unified().use(remarkParse).use(remarkRehype).use(rehypeSanitize).use(rehypeStringify);
export async function renderMarkdown(body) {
  return String(await markdown.process(body));
}
