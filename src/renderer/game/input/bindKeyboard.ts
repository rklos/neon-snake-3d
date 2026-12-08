import type { Turn } from '../../../game/board/board.ts';
import type { DesktopPreferences } from '../../menu/desktopPreferences.ts';
import type { Glance } from '../scene/FollowCamera.ts';
import type { Mode } from '../session/GameSession.ts';

type Controls = {
  mode: () => Mode;
  start: () => void;
  togglePause: () => void;
  pause: () => void;
  turn: (turn: Turn) => void;
  holdBoost: (held: boolean) => void;
  holdSlow: (held: boolean) => void;
  cycleView: () => void;
  activateItem: () => void;
  holdGlance: (side: Glance, held: boolean) => void;
};

const turns: ReadonlyMap<string, Turn> = new Map([
  ['arrowleft', -1], ['a', -1], ['arrowright', 1], ['d', 1], ['q', -2], ['e', 2],
]);

const rightHandTurns: ReadonlyMap<string, Turn> = new Map([
  ['arrowleft', -1], ['j', -1], ['arrowright', 1], ['l', 1], ['u', -2], ['o', 2],
]);

export function bindKeyboard(controls: Controls, layout: DesktopPreferences['layout']) {
  const steering = layout === 'right-hand' ? rightHandTurns : turns;
  const heldActions = new Map<string, (held: boolean) => void>([
    [' ', controls.holdBoost],
    ['shift', controls.holdSlow],
    ['z', held => controls.holdGlance(-1, held)],
    ['x', held => controls.holdGlance(1, held)],
  ]);

  function onKeyDown(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    const mode = controls.mode();

    const heldAction = heldActions.get(key);
    if (heldAction && mode === 'playing') {
      event.preventDefault();
      if (!event.repeat || key === ' ' || key === 'shift') {
        heldAction(true);
      }
      return;
    }

    const action = key === 'v' ? controls.cycleView : key === '7' ? controls.activateItem : undefined;
    if (action && mode === 'playing') {
      event.preventDefault();
      if (!event.repeat) {
        action();
      }
      return;
    }

    const turn = steering.get(key);
    const enter = key === 'enter' && !(event.target instanceof HTMLButtonElement);

    if (!enter && turn === undefined && key !== 'escape') {
      return;
    }

    event.preventDefault();
    if (event.repeat) {
      return;
    }

    if (enter && mode !== 'playing' && mode !== 'paused') {
      controls.start();
    } else if (key === 'escape') {
      controls.togglePause();
    } else if (turn !== undefined) {
      controls.turn(turn);
    }
  }

  function onKeyUp(event: KeyboardEvent) {
    const key = event.key.toLowerCase();
    if (key === 'shift' && event.shiftKey) {
      return;
    }

    heldActions.get(key)?.(false);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', controls.pause);

  return () => {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', controls.pause);
  };
}
