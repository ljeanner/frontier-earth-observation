import { cp, copyFile, mkdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

if (!process.env.npm_execpath) throw new Error('Run this build with npm run prepare:explorer.');
const explorer = new URL('../eo-operator-explorer/', import.meta.url);
const result = spawnSync(process.execPath, [
  process.env.npm_execpath, 'run', 'build', '--', '--outDir', 'notebook-embed-dist',
], { cwd: fileURLToPath(explorer), stdio: 'inherit' });
if (result.error) throw result.error;
if (result.status !== 0) throw new Error(`Explorer build failed (${result.status}).`);
const build = new URL('notebook-embed-dist/', explorer);
const target = new URL('./operator-explorer/', import.meta.url);
await mkdir(target, { recursive: true });
await copyFile(new URL('embed.html', build), new URL('index.html', target));
for (const directory of ['assets', 'textures']) {
  await cp(new URL(`${directory}/`, build), new URL(`${directory}/`, target), { recursive: true });
}
console.log('Packaged the local, globe-only Explorer. No remote application was deployed.');
