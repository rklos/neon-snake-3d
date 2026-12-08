import assert from 'node:assert/strict';
import { test } from 'node:test';
import { demoFrame, demoPeriod } from './menuDemo.ts';

test('the menu demo drives one board in a continuous loop without crashing', () => {
  const first = demoFrame(0).previous;
  assert.ok(demoPeriod > 12_000);
  assert.equal(demoPeriod % 155, 0);

  for (let time = 0; time < demoPeriod; time += 155) {
    const { current } = demoFrame(time);
    assert.equal(current.status, 'playing');
    assert.equal(current.level, first.level);
    assert.equal(current.snake.length, first.snake.length);
  }

  assert.deepEqual(demoFrame(demoPeriod - 1).current.snake, first.snake);
  assert.deepEqual(demoFrame(demoPeriod + 42), demoFrame(42));
});
