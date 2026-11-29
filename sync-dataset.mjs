import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const root = dirname(fileURLToPath(import.meta.url));
const source = resolve(root, '..', 'meridian-dataset.json');
const destination = resolve(root, 'data', 'meridian.json');
const data = JSON.parse(await readFile(source, 'utf8'));
if (data.fleet.satellites !== data.fleet.radar + data.fleet.optical ||
    data.fleet.satellites !== data.fleet.orbitalPlanes * data.fleet.satellitesPerPlane ||
    data.groundStations.count !== data.groundStations.items.length) {
  throw new Error('Shared Meridian dataset is inconsistent. No local copy was updated.');
}
await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);
const scenarioSource = resolve(root, '..', 'scenarios', 'attica.ts');
const requestSource = resolve(root, '..', 'eo-operator-explorer', 'src', 'data', 'requests.json');
const { attica, FIRST_CONTACT, RETRY_CONTACT, contactTimestamp } = await import(pathToFileURL(scenarioSource));
const requests = JSON.parse(await readFile(requestSource, 'utf8'));
if (requests.length + 1 !== data.requests.count ||
    [...requests.map(request => request.id), attica.legacyRequestId].some(id => !data.requests.ids.includes(id)))
  throw new Error('Teaching requests differ from the shared Meridian dataset.');
const fixture = {
  source: 'scenarios/attica.ts and eo-operator-explorer/src/data/requests.json',
  scenarioSha256: createHash('sha256').update(await readFile(scenarioSource)).digest('hex'),
  evidence: attica.evidence ?? {
    type: 'synthetic',
    historicalAlignment: 'pending',
    note: 'These application controls use the legacy synthetic scenario, which has not yet been aligned with the revised Varnavas-inspired Explorer mission.',
  },
  attica,
  contacts: [FIRST_CONTACT, RETRY_CONTACT].map(contact => ({
    start: contactTimestamp(contact.start), end: contactTimestamp(contact.downlinkEnd),
  })),
  requests,
};
await writeFile(resolve(root, 'mission-data.js'), `// Generated from the shared sources by sync-dataset.mjs; do not edit.\nexport const missionData = ${JSON.stringify(fixture, null, 2)};\n`);
console.log(`Synchronized Meridian dataset v${data.version}.`);
