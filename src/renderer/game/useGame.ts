import { onMounted, onUnmounted, ref, toRefs, type Ref } from 'vue';
import type { Level } from '../../game/board/board.ts';
import { campaignBonuses } from '../../game/levels/campaignBonuses.ts';
import { openingStages } from '../../game/levels/openingStages.ts';
import { loadPreferences, saveRecord } from '../menu/desktopPreferences.ts';
import { bindKeyboard } from './input/bindKeyboard.ts';
import { GameAudio } from './audio/GameAudio.ts';
import { GameScene } from './scene/GameScene.ts';
import { GameSession } from './session/GameSession.ts';

export function useGame(viewport: Ref<HTMLDivElement | undefined>, playtest?: Level, campaign = false) {
  const checkpointKey = campaign ? 'snake.campaign.checkpoint.v1' : 'snake.prototype.checkpoint.v1';
  const lifeProgressKey = 'snake.campaign.life-progress.v1';
  const stages = campaign ? openingStages : undefined;
  const campaignRun = campaign && !playtest;
  const session = new GameSession(playtest ? [playtest] : stages, campaignRun ? campaignBonuses : undefined, campaignRun ? Math.random : undefined);
  const preferences = loadPreferences(window.localStorage);
  const audio = new GameAudio();
  const hud = ref(session.hud);
  const failed = ref(false);
  const checkpoint = ref<number | null>(null);
  const introduction = ref<'paths' | 'speed' | 'hex' | null>(null);
  let resumeAfterIntroduction = false;

  try {
    const saved = playtest ? 0 : Number(window.localStorage.getItem(checkpointKey));
    if (session.canContinueFrom(saved)) {
      checkpoint.value = saved;
    }
  } catch (error) {
    console.warn('Could not read the campaign checkpoint.', error);
  }
  let scene: GameScene | undefined;
  let unbindKeyboard: (() => void) | undefined;
  let lastTime = 0;
  let frame = 0;

  function readLifeProgress(index: number) {
    if (!campaign) {
      return undefined;
    }

    const saved = JSON.parse(window.localStorage.getItem(lifeProgressKey) ?? 'null');
    if (saved?.index === index && typeof saved.letters === 'string') {
      return { letters: saved.letters, extraLives: saved.extraLives };
    }

    return undefined;
  }

  function start(continueGame = false) {
    if (introduction.value) {
      continueGame = resumeAfterIntroduction;
      introduction.value = null;
    } else if (campaignRun) {
      const next = continueGame ? checkpoint.value : session.nextRegularStage;
      const topic = next === 1 ? 'paths' : next === 6 ? 'hex' : next === 9 ? 'speed' : null;
      if (topic) {
        introduction.value = topic;
        resumeAfterIntroduction = continueGame;
        return;
      }
    }

    if (continueGame && checkpoint.value !== null) {
      let progress: ReturnType<typeof readLifeProgress>;
      try {
        progress = readLifeProgress(checkpoint.value);
      } catch (error) {
        console.warn('Could not read extra life progress.', error);
      }
      session.continueFrom(checkpoint.value, progress);
    } else {
      session.start();
    }

    scene?.reset();
    Object.assign(hud.value, session.hud);
    if (preferences.sound) {
      audio.enable(session.soundtrackIndex);
    }
  }

  function togglePause() {
    session.togglePause();
    if (session.hud.mode === 'paused') {
      audio.stopBeat();
    } else if (session.hud.mode === 'playing') {
      audio.resume();
    }
    scene?.clearGlance();
    Object.assign(hud.value, session.hud);
  }

  function animate(time: number) {
    const dt = Math.min(time - (lastTime || time), 50);
    lastTime = time;

    const { pathsCleared, mode } = hud.value;
    const timedOut = session.frame.timeoutBurst !== null;
    session.advance(dt);
    const { previous, current, progress, moveIntervalMs, timeoutBurst } = session.frame;
    if (timedOut && timeoutBurst === null) {
      scene?.reset();
    }
    Object.assign(hud.value, session.hud);
    if (!playtest && mode !== 'won' && hud.value.mode === 'won') {
      if (campaign) {
        try {
          saveRecord(window.localStorage, hud.value.levelName, hud.value.score);
        } catch (error) {
          console.warn('Could not save the campaign result.', error);
        }
      }
      if (!hud.value.bonusBoard) {
        saveCheckpoint();
      }
    }
    if (hud.value.pathsCleared > pathsCleared) {
      audio.playPathChime();
    }

    let beat: number | undefined;
    if (hud.value.mode === 'playing' && timeoutBurst === null) {
      beat = audio.pulse(moveIntervalMs);
    } else {
      audio.stopBeat();
    }
    scene?.draw(previous, current, progress, dt, hud.value.mode, timeoutBurst, beat);
    frame = requestAnimationFrame(animate);
  }

  function saveCheckpoint() {
    checkpoint.value = session.nextCheckpoint;
    try {
      if (checkpoint.value === null) {
        window.localStorage.removeItem(checkpointKey);
      } else {
        window.localStorage.setItem(checkpointKey, String(checkpoint.value));
      }
      if (campaign) {
        window.localStorage.setItem(lifeProgressKey, JSON.stringify({ index: checkpoint.value, ...session.lifeProgress }));
      }
    } catch (error) {
      console.warn('Could not save the campaign checkpoint.', error);
    }
  }

  onMounted(() => {
    if (!viewport.value) {
      return;
    }

    try {
      scene = new GameScene(viewport.value);
    } catch (error) {
      console.error(error);
      failed.value = true;
      return;
    }

    unbindKeyboard = bindKeyboard({
      mode: () => hud.value.mode,
      start,
      togglePause,
      pause: () => {
        session.pause();
        audio.stopBeat();
        scene?.clearGlance();
        Object.assign(hud.value, session.hud);
      },
      turn: turn => session.turn(turn),
      holdBoost: held => session.holdBoost(held),
      holdSlow: held => session.holdSlow(held),
      cycleView: () => scene?.cycleView(),
      activateItem: () => session.activateItem(),
      holdGlance: (side, held) => scene?.holdGlance(side, held),
    }, preferences.layout);
    frame = requestAnimationFrame(animate);
  });

  onUnmounted(() => {
    unbindKeyboard?.();
    cancelAnimationFrame(frame);
    scene?.dispose();
    audio.dispose();
  });

  return { ...toRefs(hud.value), checkpoint, failed, start, togglePause, introduction, layout: preferences.layout };
}
