// Headless tests for the shared simulation. Run with: npm test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as S from '../public/sim.js';

const names = JSON.parse(fs.readFileSync(new URL('../data/prisoner-names.json', import.meta.url)));
const crimes = JSON.parse(fs.readFileSync(new URL('../data/prisoner-crimes.json', import.meta.url)));
const pools = { first: names.first, last: names.last, crimes: [...crimes.fromDesignDoc, ...crimes.generated] };

function fresh() { const s = S.createState(pools); S.addPlayer(s, 'p1', 'Tester'); return s; }
function run(s, seconds) { for (let i = 0; i < seconds * S.TICK_RATE && !s.over; i++) S.step(s, pools); }

test('starts with 5 named inmates', () => {
  const s = fresh();
  assert.equal(S.living(s).length, S.START_PRISONERS);
  for (const p of s.prisoners) assert.ok(p.first && p.last && p.crime);
});

test('building costs resources and respects placement rules', () => {
  const s = fresh();
  assert.equal(S.applyCommand(s, 'p1', { type: 'build', building: 'foundry', x: 10, y: 80 }, pools), null);
  assert.equal(s.res.funds, 50);
  assert.ok(S.applyCommand(s, 'p1', { type: 'build', building: 'foundry', x: 11, y: 81 }, pools), 'overlap rejected');
  assert.ok(S.applyCommand(s, 'p1', { type: 'build', building: 'foundry', x: 10, y: 10 }, pools), 'outside camp rejected');
});

test('workers produce resources; inmates keep arriving', () => {
  const s = fresh();
  run(s, 30);
  assert.ok(s.res.funds > 150, 'tax office produced funds');
  assert.ok(S.living(s).length > S.START_PRISONERS, 'new inmates arrived');
});

test('inmates sent north take weapons and buy precious seconds', () => {
  const s = fresh();
  assert.equal(S.applyCommand(s, 'p1', { type: 'sendNorth', count: 2 }, pools), null);
  const north = s.prisoners.filter(p => p.status === 'north');
  assert.equal(north.length, 2);
  assert.ok(north.every(p => p.weapon === 'shiv'), 'starting shivs equipped');
  run(s, 120);
  assert.ok(s.kills > 0 || s.secondsBought > 0);
});

test('failing an edict angers Garry and empowers the Kan\'adians', () => {
  const s = fresh();
  s.approval = 50;
  s.edict = { kind: 'tribute', amount: 99999, t: 0.05, dur: 45, progress: 0, done: false, text: 'x' };
  run(s, 1);
  assert.ok(s.approval < 50);
  assert.ok(S.kanBuff(s) > 1);
  assert.equal(S.garryMood(s), 'evil');
});

test('a full unattended game ends with the wall falling and stays serializable', () => {
  const s = fresh();
  run(s, 60 * 20);
  assert.ok(s.over);
  assert.doesNotThrow(() => JSON.parse(JSON.stringify(s)));
  assert.ok(!JSON.stringify(s).match(/moose|meese|\belk\b/i), 'never mention moose');
});

test('inmate looks follow their state', () => {
  const s = fresh();
  const p = s.prisoners[0];
  p.crime = 'Jaywalked';
  assert.ok(p.skin >= 0 && p.skin < S.SKINS.length);
  assert.equal(S.lookOf(p), 'fresh');
  run(s, 2); // auto-assigned to the Tax Office
  const worker = s.prisoners.find(q => q.job != null && q.crime === 'Jaywalked') || s.prisoners.find(q => q.job != null && !S.STRIPED_CRIMES.includes(q.crime));
  assert.equal(S.lookOf(worker), 'classic');
  worker.train = 3;
  assert.equal(S.lookOf(worker), 'striped');
  S.applyCommand(s, 'p1', { type: 'sendNorth', ids: [worker.id] }, pools);
  assert.equal(S.lookOf(worker), 'meatshield');
});
