import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { validateEditorial } from '../src/lib/editorial.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const data = Object.fromEntries(['posts','stories','categories'].map(name => {
  const folder = path.join(root, 'src/content-data', name);
  return [name, (fs.existsSync(folder) ? fs.readdirSync(folder) : []).filter(file => file.endsWith('.json')).sort().map(file => {
    try { return JSON.parse(fs.readFileSync(path.join(folder, file), 'utf8')); }
    catch (error) { throw new Error(`${name}/${file}: ${error.message}`); }
  })];
}));
const errors = validateEditorial(data, asset => fs.existsSync(path.join(root, 'public', asset.slice(1))));
// Enforce the Pages asset-size limit before a CMS upload breaks deployment.
const mediaFolder = path.join(root, 'public/media');
for (const file of fs.readdirSync(mediaFolder, {recursive:true})) {
  const stat = fs.statSync(path.join(mediaFolder, file));
  if (stat.isFile() && stat.size >= 25 * 1024 * 1024) errors.push(`public/media/${file}: Compress videos to less than 25 MiB.`);
}
if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; }
else console.log(`Validated ${data.posts.length} posts, ${data.stories.length} stories and ${data.categories.length} categories; incomplete drafts stay unpublished.`);
