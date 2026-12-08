import assert from 'node:assert/strict';
import { test } from 'node:test';
import { startingSnake, tileKey } from '../board/board.ts';
import { copyLevel, toggleDraftTile, validateGeometry } from './levelDraft.ts';
import { levels } from './levels.ts';
import { openingStages } from './openingStages.ts';
import { campaignBonuses } from './campaignBonuses.ts';

test('changing a draft does not change built-in tiles, pickups, or objectives', () => {
  const original = levels[0];
  const draft = copyLevel(original);
  assert.deepEqual(draft, original);

  const key = tileKey(original.start);
  draft.tiles.get(key)!.x += 1;
  draft.tiles.delete(key);
  draft.energy[0].x += 1;
  draft.powerPaths!.routes[0][0].x += 1;

  assert.equal(original.tiles.get(key)?.x, original.start.x);
  assert.notEqual(draft.energy[0].x, original.energy[0].x);
  assert.notEqual(draft.powerPaths!.routes[0][0].x, original.powerPaths!.routes[0][0].x);
});

test('all built-in geometries are valid', () => {
  for (const level of [...levels, ...openingStages, ...campaignBonuses.values()]) {
    assert.deepEqual(validateGeometry(level), [], level.name);
  }
});

test('missing spawn tiles and same-face walls make a draft invalid', () => {
  const draft = copyLevel(levels[0]);
  const tail = startingSnake(draft).at(-1)!;
  draft.obstacles.push({ ...tail, side: -1 });
  assert.deepEqual(validateGeometry(draft), []);
  draft.obstacles.push(tail);
  assert.ok(validateGeometry(draft).includes('The starting snake needs five clear tiles in a row.'));
  draft.obstacles.splice(-2);
  draft.tiles.delete(tileKey(tail));
  assert.ok(validateGeometry(draft).includes('The starting snake needs five clear tiles in a row.'));
});

test('removing a tile with a placed pickup invalidates the draft', () => {
  const draft = copyLevel(levels[0]);
  draft.tiles.delete(tileKey(draft.energy[0]));
  assert.ok(validateGeometry(draft).includes('All placed objects and route markers must be on tiles.'));
});

test('removing a wrapping corner drops only edges touching that tile in the copy', () => {
  const original = openingStages[0];
  const draft = copyLevel(original);
  const corner = { x: 0, z: 0 };
  const key = tileKey(corner);
  const retained = original.edges!.filter(({ from, to }) => tileKey(from) !== key && tileKey(to) !== key);
  assert.ok(retained.length < original.edges!.length);

  toggleDraftTile(draft, corner);

  assert.deepEqual(draft.edges, retained);
  assert.deepEqual(validateGeometry(draft), []);
  assert.ok(original.tiles.has(key));
  assert.ok(original.edges!.length > retained.length);
});

test('pickup limits apply per playable face', () => {
  const draft = copyLevel(openingStages[0]);
  const energy = draft.energy[0];
  draft.energyMax = [{ ...energy, side: -1 }];
  assert.deepEqual(validateGeometry(draft), []);
  draft.energyMax = [energy];
  assert.ok(validateGeometry(draft).includes('Place at most one pickup per tile face.'));
});

test('edited paths must be connected and Evolution must be attainable', () => {
  const draft = copyLevel(openingStages[1]);
  draft.powerPaths = { routes: [[draft.powerPaths!.routes[0][0], draft.powerPaths!.routes[0][4]]] };
  assert.ok(validateGeometry(draft).includes('Power Path 1 needs at least two connected, distinct cells.'));
  draft.evolution = { ...draft.evolution!, target: 99 };
  assert.ok(validateGeometry(draft).includes('The Evolution target exceeds what the placed Energy and unlocked paths can provide.'));
});
