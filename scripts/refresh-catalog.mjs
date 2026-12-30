import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const productDir = path.join(root, 'assets', 'images');
const infoPath = path.join(productDir, 'catalog-info.json');
const settingsPath = path.join(productDir, 'catalog-settings.json');
const outputPath = path.join(productDir, 'catalog.js');
const supported = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const categories = new Set(['knits', 'jackets', 'bottoms', 'hoodies', 'leather']);

function guessCategory(filename) {
  const name = filename.toLowerCase();
  if (/knit|sweater/.test(name)) return 'knits';
  if (/jacket|leather/.test(name)) return name.includes('leather') ? 'leather' : 'jackets';
  if (/pant|jogger|trouser/.test(name)) return 'bottoms';
  if (/hoodie|hooded/.test(name)) return 'hoodies';
  return 'other';
}

function titleFromFilename(filename) {
  return path.posix.basename(filename, path.posix.extname(filename))
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, letter => letter.toUpperCase());
}

const previous = JSON.parse(await readFile(infoPath, 'utf8'));
let settings = { nextCode: 1 };
try {
  settings = JSON.parse(await readFile(settingsPath, 'utf8'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const detailsByImage = new Map(previous.map(item => [item.image, item]));

async function findImages(folder, relative = '') {
  const entries = await readdir(folder, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const childRelative = relative ? `${relative}/${entry.name}` : entry.name;
    const childPath = path.join(folder, entry.name);
    if (entry.isDirectory()) results.push(...await findImages(childPath, childRelative));
    else if (entry.isFile() && supported.has(path.extname(entry.name).toLowerCase())) results.push(childRelative);
  }
  return results;
}

const foundFiles = (await findImages(productDir))
  .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
const foundSet = new Set(foundFiles);
const newFiles = foundFiles.filter(filename => !detailsByImage.has(filename));
const savedOrder = previous.map(item => item.image).filter(filename => foundSet.has(filename));
const files = [...newFiles, ...savedOrder];
let nextCode = Math.max(Number(settings.nextCode) || 1, Math.max(0, ...previous.map(item => Number(/^CL-(\d+)$/.exec(item.code || '')?.[1] || 0))) + 1);

const products = files.map(image => {
  const saved = detailsByImage.get(image);
  if (saved) {
    const item = { ...saved, image, code: saved.code || `CL-${String(nextCode++).padStart(3, '0')}` };
    delete item.sizes;
    return item;
  }
  const folder = image.split('/')[0];
  const category = categories.has(folder) ? folder : guessCategory(image);
  return {
    image,
    code: `CL-${String(nextCode++).padStart(3, '0')}`,
    title: titleFromFilename(image),
    alt: titleFromFilename(image),
    category,
    badge: 'New find',
    description: 'New arrival',
    price: 'Enquire ↗'
  };
});

await writeFile(infoPath, `${JSON.stringify(products, null, 2)}\n`);
await writeFile(settingsPath, `${JSON.stringify({ nextCode }, null, 2)}\n`);
await writeFile(outputPath, `window.CLOTH_PRODUCTS = ${JSON.stringify(products, null, 2)};\n`);
console.log(`Catalog refreshed: ${products.length} product photos found.`);
