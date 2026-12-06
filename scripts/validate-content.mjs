import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const config = YAML.parse(fs.readFileSync(path.join(root, '.pages.yml'), 'utf8'));
const errors = [];
const fail = (at, message) => errors.push(`${at}: ${message}`);

function validate(fields, data, at) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    fail(at, 'Expected an object.');
    return;
  }
  for (const field of fields) {
    const key = `${at}.${field.name}`;
    const v = data[field.name];
    if (v == null || v === '') {
      if (field.required || field.type === 'object') fail(key, 'This field is required.');
      continue;
    }
    if (field.list) {
      if (!Array.isArray(v)) { fail(key, 'Expected a list.'); continue; }
      const minimum = typeof field.list === 'object' ? field.list.min ?? 0 : field.required ? 1 : 0;
      if (v.length < minimum) fail(key, `At least ${minimum} item(s) required.`);
      v.forEach((item, i) => validate([{...field, list:false, name:'value'}], {value:item}, `${key}[${i}]`));
    } else if (field.type === 'object') {
      validate(field.fields, v, key);
    } else if (typeof v !== 'string') {
      fail(key, 'Expected text.');
    } else {
      if (field.required && !v.trim()) fail(key, 'Text cannot be blank.');
      if (field.type === 'select' && !field.options.values.includes(v)) fail(key, 'Choose a supported value.');
      if (field.type === 'image') {
        // Keep uploads on this site and fail the build if a referenced image was removed.
        const parts = v.split('/');
        if (!v.startsWith('/images/') || parts.some(p => p === '.' || p === '..') || /[\\%?#]/.test(v) || !/\.(jpe?g|png|webp)$/i.test(v)) {
          fail(key, 'Choose a JPG, PNG or WebP from the image library.');
        } else if (!fs.existsSync(path.join(root, 'public', v.slice(1)))) {
          fail(key, `Image not found: ${v}`);
        }
      }
    }
  }
}

for (const item of config.content.filter(item => item.type === 'file')) {
  try {
    validate(item.fields, JSON.parse(fs.readFileSync(path.join(root, item.path), 'utf8')), item.path);
  } catch (error) { fail(item.path, error.message); }
}
const contact = JSON.parse(fs.readFileSync(path.join(root, 'src/content-data/contact.json'), 'utf8'));
if (typeof contact.whatsapp !== 'string' || !/^\+[1-9][\d ()-]+$/.test(contact.whatsapp) || !/^[1-9]\d{6,14}$/.test(contact.whatsapp.replace(/\D/g,''))) {
  fail('contact.whatsapp', 'Use an international phone number beginning with + and the country code.');
}
if (typeof contact.email !== 'string' || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(contact.email)) fail('contact.email', 'Use a valid email address.');
if (errors.length) {
  console.error('Content validation failed. Fix these fields before publishing:\n' + errors.map(e => `- ${e}`).join('\n'));
  process.exitCode = 1;
} else console.log(`Validated ${config.content.filter(item => item.type === 'file').length} editable content files and their image references.`);
