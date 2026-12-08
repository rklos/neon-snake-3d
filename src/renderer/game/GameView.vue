<script setup lang="ts">
  import { ref } from 'vue';
  import type { Level } from '../../game/board/board.ts';
  import GameHud from './components/GameHud.vue';
  import GameOverlay from './components/GameOverlay.vue';
  import { useGame } from './useGame.ts';

  const props = defineProps<{ playtest?: Level; campaign?: boolean; backLabel?: string }>();
  const emit = defineEmits<{ back: [] }>();
  const viewport = ref<HTMLDivElement>();
  const {
    mode, finalBoard, score, pathMultiplier, side, seconds, evolutionRemaining, evolutionTarget, boost, health, maxHealth, levelName,
    hasFinish, pathCount, hasCrossing, pathsCleared, shieldCharges, shieldActive, bonusLetterCount, bonusLettersRemaining,
    bonusBoard, bonusUnlocked, nextTravelItem, lifeLetters, extraLives, letterWord, checkpoint, failed, start, togglePause, introduction, layout,
  } = useGame(viewport, props.playtest, props.campaign);
</script>

<template>
  <main class="game">
    <div ref="viewport" class="viewport" aria-hidden="true"></div>
    <GameHud
      :score="score"
      :path-multiplier="pathMultiplier"
      :side="side"
      :seconds="seconds"
      :evolution-remaining="evolutionRemaining"
      :evolution-target="evolutionTarget"
      :boost="boost"
      :health="health"
      :max-health="maxHealth"
      :shield-charges="shieldCharges"
      :shield-active="shieldActive"
      :next-travel-item="nextTravelItem"
      :level-name="levelName"
      :has-finish="hasFinish"
      :path-count="pathCount"
      :has-crossing="hasCrossing"
      :paths-cleared="pathsCleared"
      :bonus-letter-count="bonusLetterCount"
      :bonus-letters-remaining="bonusLettersRemaining"
      :life-letters="lifeLetters"
      :extra-lives="extraLives"
      :letter-word="letterWord"
      :playing="mode === 'playing'"
    />
    <GameOverlay
      v-if="mode !== 'playing'"
      :mode="mode"
      :score="score"
      :failed="failed"
      :introduction="introduction"
      :sharp-keys="layout === 'right-hand' ? 'U / O' : 'Q / E'"
      :has-paths="pathCount > 0"
      :can-continue="checkpoint !== null"
      :campaign="campaign"
      :campaign-completed="campaign && !playtest && finalBoard && (mode === 'won' || (bonusBoard && mode === 'lost'))"
      :timed="evolutionRemaining !== null"
      :bonus-board="bonusBoard"
      :bonus-unlocked="bonusUnlocked"
      @action="mode === 'paused' ? togglePause() : start()"
      @resume-checkpoint="start(true)"
    />
    <footer v-if="mode !== 'playing'" class="controls">
      <span><kbd>←</kbd> <kbd>→</kbd> or <kbd>{{ layout === 'right-hand' ? 'J' : 'A' }}</kbd> <kbd>{{ layout === 'right-hand' ? 'L' : 'D' }}</kbd> Turn</span>
      <span><kbd>{{ layout === 'right-hand' ? 'U' : 'Q' }}</kbd> <kbd>{{ layout === 'right-hand' ? 'O' : 'E' }}</kbd> Sharp turn on hex tiles</span>
      <span><kbd>Space</kbd> Boost <kbd>Shift</kbd> Slow</span>
      <span><kbd>V</kbd> View <kbd>Z</kbd> <kbd>X</kbd> Glance</span>
      <span><kbd>Esc</kbd> Pause</span>
      <button type="button" @click="emit('back')">{{ backLabel ?? 'Main menu' }}</button>
    </footer>
  </main>
</template>

<style scoped>
  .game {
    isolation: isolate;
    min-height: 100dvh;
    overflow: hidden;
    position: relative;
  }

  .viewport {
    position: absolute;
    inset: 0;
    z-index: -1;
  }

  .viewport :deep(canvas) {
    display: block;
    width: 100%;
    height: 100%;
  }

  .controls {
    position: absolute;
    inset-inline: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: .5rem 1.25rem;
    padding: 1.25rem 1.6rem;
    pointer-events: none;
    color: #c2d4e5;
    font-size: .83rem;
    background: linear-gradient(transparent, #040611ed);
  }

  .controls button {
    pointer-events: auto;
  }

  kbd {
    font-family: ui-monospace, monospace;
    font-size: .79rem;
    letter-spacing: .12em;
    border: 1px solid #617891;
    border-radius: .25rem;
    padding: .08rem .3rem;
  }
</style>
