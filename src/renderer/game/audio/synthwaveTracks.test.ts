import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barAt, tracks } from './synthwaveTracks.ts';

for (const track of tracks) {
  test(`${track.title} has a varied arrangement that loops after about a minute`, () => {
    const bars = track.sections.length * 4;
    const seconds = bars * 4 * 60 / track.bpm;
    assert.ok(seconds >= 55 && seconds <= 65);

    const arrangement = Array.from({ length: bars }, (_, bar) => barAt(track, bar));
    assert.ok(arrangement.every(bar => bar.chord.pad.length >= 3));
    assert.ok(arrangement.some(bar => bar.melody.length === 0));
    assert.ok(new Set(arrangement.filter(bar => bar.melody.length).map(bar => bar.phrase)).size >= 2);
    assert.deepEqual(barAt(track, bars), arrangement[0]);
  });
}
