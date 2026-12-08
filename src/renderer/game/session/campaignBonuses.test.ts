import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Turn } from '../../../game/board/board.ts';
import { campaignBonuses } from '../../../game/levels/campaignBonuses.ts';
import { openingStages } from '../../../game/levels/openingStages.ts';
import { validateGeometry } from '../../../game/levels/levelDraft.ts';
import { GameSession } from './GameSession.ts';

const routes = [
  'LRSSSSSLSRLLRLSSSRLSSSSRSSSSSRSSSSSSSS',
  'SSSSSSSSRSSRLRSSLSRLRSSLSRSLLSSSSSSSSS',
  'LLSSSLLSSSSRSSSLRLRSLLSRLRSSS',
  'SSSSSRSSSLRLRLRSLRLRRSRSLRLRSLRLRLSLRLRLSRLRLSRLR',
  'LSRSSSSSLRLLSSSSSSRSSSRSSSSSLRLLSSSSSSSSRS',
  'LRSSSLRSSLSSRLLSSSSSSSSSRSSSSSSRSSSSSLRSSSS',
];

const stageSixDirect = 'SSSSSRSRSLSRSSSRSRS LSSRSLSLSSSSLSSS'.replaceAll(' ', '');
const stageSixDetour = 'SSLSRSSSRRSSL LS'.replaceAll(' ', '');

function drive(session: GameSession, route: string) {
  for (const key of route) {
    assert.equal(session.hud.mode, 'playing');
    const head = session.frame.current.snake[0];
    session.turn(('LSR'.indexOf(key) - 1) as Turn);
    for (let time = 0; session.frame.current.snake[0] === head && time < 360; time++) {
      session.advance(1);
    }
    assert.notEqual(session.frame.current.snake[0], head);
  }
  session.advance(340);
}

test('all six authored bonuses have a valid route within their deadline', () => {
  assert.deepEqual([...campaignBonuses.keys()], [6, 12, 18, 24, 30, 36]);
  for (const [[stage, board], route] of [...campaignBonuses].map((entry, index) => [entry, routes[index]] as const)) {
    assert.deepEqual(validateGeometry(board), []);
    assert.equal(openingStages[stage - 1].bonusLetters?.map(cell => cell.letter).join(''), 'SNAKES');
    const session = new GameSession([board]);
    session.start();
    drive(session, route);
    assert.equal(session.hud.mode, 'won', board.name);
    assert.ok(session.hud.seconds > 0);
  }
});

test('after Pulse Circuit, the bonus is optional and its result does not change the regular checkpoint', () => {
  for (const outcome of ['skip', 'win', 'lose'] as const) {
    const session = new GameSession(openingStages, campaignBonuses);
    session.continueFrom(5);
    drive(session, outcome === 'skip' ? stageSixDirect : stageSixDetour + stageSixDirect.slice(5));
    assert.equal(session.hud.mode, 'won');
    assert.equal(session.nextCheckpoint, 6);
    assert.equal(session.hud.bonusUnlocked, outcome !== 'skip');
    session.start();

    if (outcome !== 'skip') {
      assert.equal(session.hud.bonusBoard, true);
      if (outcome === 'win') {
        drive(session, routes[0]);
      } else {
        for (let index = 0; index < 12; index++) {
          session.advance(220);
        }
      }
      assert.equal(session.hud.mode, outcome === 'win' ? 'won' : 'lost');
      session.start();
    }

    assert.equal(session.hud.bonusBoard, false);
    assert.equal(session.hud.levelName, openingStages[6].name);
  }
});
