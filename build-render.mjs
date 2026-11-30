import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const source = new URL('.', import.meta.url);
const publish = new URL('dist/', source);
const privatePages = new Set(['criar-gestores.html', 'tokens-referencia.html']);
const privateAssets = /^(popular-banco|tokens-referencia)(?:[.-]|$)/;
const fixedCompanyCode = /ARL-([A-Z]+)-[A-Z0-9]{4,}/g;

await mkdir(publish, { recursive: true });

for (const name of await readdir(source)) {
  if (!name.endsWith('.html') || privatePages.has(name)) continue;
  const html = await readFile(new URL(name, source), 'utf8');
  await writeFile(new URL(name, publish), html.replace(fixedCompanyCode, 'DEMO-$1'));
}

for (const folder of ['assets', 'IMG', 'css', 'js']) {
  const destination = new URL(folder + '/', publish);
  await mkdir(destination, { recursive: true });
  for (const item of await readdir(new URL(folder + '/', source), { withFileTypes: true })) {
    if (privateAssets.test(item.name)) continue;
    const path = join(folder, item.name).replaceAll('\\', '/');
    const input = new URL(path, source);
    const output = new URL(path, publish);
    if (item.isFile() && /\.(js|mjs)$/.test(item.name)) {
      const script = await readFile(input, 'utf8');
      await writeFile(output, script.replace(fixedCompanyCode, 'DEMO-$1'));
    } else {
      await cp(input, output, { recursive: true });
    }
  }
}
