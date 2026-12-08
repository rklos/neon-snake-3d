import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnExtraSnake } from '../../../game/rules/extraSnake.ts';
import { area, top } from '../../../game/levels/levelGeometry.ts';
import type { Level } from '../../../game/board/board.ts';
import { GameSession } from './GameSession.ts';

const level: Level = {
  name: 'Extra Snake fixture', grid: 'square', tiles: area(1, 7),
  start: { ...top(0, 5), dir: 0 }, obstacles: [], energy: [top(0, 6)], edges: [],
};

test('Extra Snake appears only on a successful roll and avoids occupied tiles', () => {
  assert.equal(spawnExtraSnake(level, () => 0.15), null);
  assert.deepEqual(spawnExtraSnake(level, () => 0), { ...top(0, 0), kind: 'extraSnake' });
  assert.equal(spawnExtraSnake({ ...level, speedCells: [...level.tiles.values()].map(tile => ({ ...top(tile.x, tile.z), speed: 'fast', steps: 2 })) }, () => 0), null);
});

test('collecting Extra Snake adds a life once and a collision spends it on retry', () => {
  const session = new GameSession([level], new Map(), () => 0);
  session.start();
  for (let i = 0; i < 5; i++) {
    session.advance(220);
  }
  assert.equal(session.hud.extraLives, 1);
  session.advance(220);
  assert.equal(session.hud.extraLives, 0);
  assert.equal(session.hud.mode, 'playing');
});
