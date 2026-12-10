import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';

for (const page of ['homepage', 'bloho', 'cova', 'archive']) {
  const folder = `images/${page}-hero`;
  await mkdir(`public/${folder}`, { recursive: true });
  const entries = await readdir(`public/${folder}`, { withFileTypes: true });
  const images = entries
    .filter(entry => entry.isFile() && /\.(avif|webp|png|jpe?g|gif|svg)$/i.test(entry.name))
    .map(entry => entry.name)
    .sort()
    .map(name => `${folder}/${encodeURIComponent(name)}`);

  await writeFile(`public/${page}-images.js`, `window.pageHeroImages = ${JSON.stringify(images)};\n`);
}

const thoughts = JSON.parse(await readFile('thoughts.json', 'utf8'));
const slugs = new Set();
for (const thought of thoughts) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(thought.slug) || slugs.has(thought.slug)) {
    throw new Error('Each thought needs a unique lowercase, hyphenated slug.');
  }
  slugs.add(thought.slug);
  const folder = `images/thoughts/${thought.slug}`;
  await mkdir(`public/${folder}`, { recursive: true });
  const files = (await readdir(`public/${folder}`, { withFileTypes: true }))
    .filter(entry => entry.isFile() && /\.(avif|webp|png|jpe?g|gif|svg)$/i.test(entry.name))
    .map(entry => entry.name)
    .sort();
  const forefront = files.find(name => /^forefront\./i.test(name)) ?? files[0];
  thought.images = [forefront, ...files.filter(name => name !== forefront)]
    .filter(Boolean)
    .map(name => `${folder}/${encodeURIComponent(name)}`);
}
await writeFile('public/thoughts-data.js', `window.thoughts = ${JSON.stringify(thoughts)};\n`);

await mkdir('dist', { recursive: true });
await cp('public', 'dist', { recursive: true });
