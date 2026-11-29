import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { missionData } from './mission-data.js';
import { createMissionState, queuesFor, transitionMission } from './mission-workflow.js';

const data = JSON.parse(await readFile(new URL('./data/meridian.json', import.meta.url), 'utf8'));
const pilotId = data.wildfireScenario.legacyRequestId;
const ids = records => records.map(record => record.id);

test('teaching records use exactly the shared request workload and unchanged scenario source', async () => {
  const requests = JSON.parse(await readFile(new URL('../eo-operator-explorer/src/data/requests.json', import.meta.url), 'utf8'));
  const scenario = await readFile(new URL('../scenarios/attica.ts', import.meta.url));
  assert.deepEqual(missionData.requests, requests);
  assert.equal(missionData.scenarioSha256, createHash('sha256').update(scenario).digest('hex'));
  const state = createMissionState(data);
  assert.deepEqual(ids(state.records).sort(), [...data.requests.ids].sort());
  const pilot = state.records.find(record => record.id === pilotId);
  assert.equal(pilot.reference, 'AR-1842');
  assert.equal(pilot.customer, 'Greek Civil Protection');
  assert.equal(pilot.product, 'Optical fire-impact map');
  assert.equal(pilot.aoi, 'Attica, Greece');
  assert.equal(Date.parse(pilot.deadline) - Date.parse(missionData.attica.start), 4 * 3600000);
});

test('each application enforces its own actionable eligibility, separate from incoming data and approvals', () => {
  const queues = queuesFor(createMissionState(data).records);
  assert.deepEqual(ids(queues.planner), ['req-flood-emilia']);
  assert.deepEqual(ids(queues.ground), ['req-maritime-med']);
  assert.deepEqual(ids(queues.production), ['req-crop-po']);
  assert.ok(ids(queues.incoming).includes('req-crop-andalusia'));
  assert.equal(queues.production.some(record => ids(queues.incoming).includes(record.id)), false);
  assert.deepEqual(ids(queues.validation), ['req-crop-andalusia']);
  assert.equal(queues.planner.some(record => record.id === pilotId), false);
});

test('unapproved intake and premature acquisition, reception and processing are explicitly rejected', () => {
  const state = createMissionState(data);
  for (const action of ['propose', 'reserve', 'validate', 'authorize', 'receive', 'process'])
    assert.throws(() => transitionMission(state, pilotId, action), /not eligible/);
  assert.throws(() => transitionMission(state, pilotId, 'approve-intake'), /three intake checks/);
  assert.equal(state.records.find(record => record.id === pilotId).intake, 'pending');
});

test('shared transitions require independent approval gates and never make the cloudy optical mission a success', () => {
  let state = transitionMission(createMissionState(data), pilotId, 'approve-intake', { entitlement: true, export: true, product: true });
  assert.ok(ids(queuesFor(state.records).planner).includes(pilotId));
  for (const [action, expected] of [['propose', 'planReview'], ['review-plan', 'ground'], ['reserve', 'validation'], ['validate', 'authorization'], ['authorize', 'reception'], ['receive', 'production']]) {
    state = transitionMission(state, pilotId, action);
    assert.ok(ids(queuesFor(state.records)[expected]).includes(pilotId), action);
  }
  state = transitionMission(state, pilotId, 'process');
  assert.equal(state.records.find(record => record.id === pilotId).processing, 'held');
  assert.throws(() => transitionMission(state, pilotId, 'process'), /not eligible/);
  const before = state.records.find(record => record.id === pilotId);
  state = transitionMission(state, pilotId, 'replan');
  const after = state.records.find(record => record.id === pilotId);
  assert.ok(after.planVersion > before.planVersion);
  assert.equal(after.authorizedVersion, null);
  assert.equal(after.validatedVersion, null);
  assert.equal(after.contact, false);
  assert.equal(after.received, false);
  assert.equal(after.product, 'Optical fire-impact map');
  assert.ok(ids(queuesFor(state.records).planner).includes(pilotId));
});
