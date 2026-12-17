import {build} from 'esbuild';
import {readFileSync, writeFileSync, existsSync} from 'node:fs';
import path from 'node:path';

const options = {
  bundle: true,
  format: 'esm',
  minify: true,
  target: 'es2022',
  outdir: '../app/static',
  metafile: true,
  logLevel: 'info',
};
await build({...options, entryPoints:['src/ha-ops.js']});
// Lower fixture template literals through esbuild, preserving cooked strings while
// keeping generated raw tabs before LF out of Git’s trailing-whitespace gate.
const result = await build({
  ...options,
  entryPoints:['src/cm6-prototype.js'],
  supported:{'template-literal':false},
});
// Preserve notices for every package actually included in the separate fixture.
const fixture = result.metafile.outputs['../app/static/cm6-prototype.js'];
const packages = new Set(Object.keys(fixture.inputs).flatMap(input => {
  const match = input.match(/^node_modules\/(?:@[^/]+\/)?[^/]+/);
  return match ? [match[0]] : [];
}));
const notices = new Map();
for (const root of [...packages].sort()) {
  const metadata = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  const license = ['LICENSE', 'LICENSE.txt', 'LICENSE.md', 'COPYING']
    .map(name => path.join(root, name)).find(existsSync);
  if (!license) throw Error(`Missing distribution notice for ${metadata.name}`);
  const text = readFileSync(license, 'utf8').replace(/\r\n/g, '\n').trim();
  const names = notices.get(text) || [];
  names.push(`${metadata.name} ${metadata.version}`);
  notices.set(text, names);
}
writeFileSync('../app/static/cm6-prototype-LICENSE.txt',
  'Third-party notices for the isolated CM6 prototype bundle.\n\n' +
  [...notices].map(([text, names]) => names.join('\n') + '\n\n' + text).join('\n\n-----\n\n') + '\n');
