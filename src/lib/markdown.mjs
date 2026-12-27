import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeSanitize from 'rehype-sanitize';
import rehypeStringify from 'rehype-stringify';

// Raw HTML is disabled; the sanitizer also rejects unsafe link protocols.
const markdown = unified().use(remarkParse).use(remarkRehype).use(rehypeSanitize).use(rehypeStringify);

export async function renderMarkdown(body, imageAttributes) {
  const tree = await markdown.run(markdown.parse(body));
  async function prepare(node) {
    // The CMS article title already owns the page's h1.
    if (node.tagName === 'h1') node.tagName = 'h2';
    if (node.tagName === 'img' && node.properties.src && imageAttributes) {
      Object.assign(node.properties, await imageAttributes(node.properties.src));
    }
    if (node.children) await Promise.all(node.children.map(prepare));
  }
  await prepare(tree);
  return markdown.stringify(tree);
}
