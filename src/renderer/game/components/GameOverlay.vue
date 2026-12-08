<script setup lang="ts">
  import { computed } from 'vue';
  import type { Mode } from '../session/GameSession.ts';

  const props = defineProps<{
    mode: Exclude<Mode, 'playing'>;
    score: number;
    failed: boolean;
    hasPaths: boolean;
    canContinue: boolean;
    campaign?: boolean;
    campaignCompleted?: boolean;
    bonusBoard: boolean;
    bonusUnlocked: boolean;
    timed: boolean;
    introduction: 'paths' | 'speed' | 'hex' | null;
    sharpKeys: string;
  }>();
  defineEmits<{ action: []; resumeCheckpoint: [] }>();

  const introductions = {
    paths: { title: 'Power Paths', text: 'Collect Energy to reveal the blue route. Enter at either end and follow every marked tile without leaving the path.' },
    speed: { title: 'Speed tiles', text: 'Green speed tiles make you go faster for a short stretch. Red ones slow you down. Space and Shift let you change speed while you have Boost.' },
    hex: { title: 'Turning on hex tiles', text: 'Left and right turn 60 degrees. Use the sharp-turn keys to turn 120 degrees.' },
  };

  const copy = computed(() => {
    if (props.mode === 'won' && props.bonusUnlocked) {
      return { heading: 'Bonus unlocked', action: 'Play bonus' };
    }

    if (props.bonusBoard && (props.mode === 'won' || props.mode === 'lost')) {
      return {
        heading: props.mode === 'won' ? 'Bonus cleared' : 'Bonus ended',
        action: props.campaignCompleted ? 'Restart campaign' : 'Continue campaign',
      };
    }

    return {
      ready: { heading: props.hasPaths ? 'Follow the Power Paths' : 'Collect Energy', action: 'Start' },
      paused: { heading: 'Paused', action: 'Resume' },
      lost: { heading: 'Crash', action: 'Play again' },
      won: props.campaignCompleted
        ? { heading: 'Campaign cleared', action: 'Restart campaign' }
        : { heading: 'Board cleared', action: 'Next board' },
    }[props.mode];
  });
</script>

<template>
  <div class="overlay" :class="{ preview: mode === 'ready' && hasPaths && !failed }">
    <section class="panel">
      <p v-if="bonusBoard" class="eyebrow">BONUS STAGE</p>
      <p v-else class="eyebrow">{{ campaign ? 'CAMPAIGN' : 'NEON SNAKE 3D' }}</p>
      <template v-if="failed">
        <h1>Could not start the 3D scene</h1>
        <p>WebGL 2 may be unavailable. Try restarting with <code>npm run start:software</code>.</p>
      </template>
      <template v-else-if="introduction">
        <h1>{{ introductions[introduction].title }}</h1>
        <p>{{ introductions[introduction].text }}</p>
        <p v-if="introduction === 'hex'">Sharp-turn keys: <kbd>{{ sharpKeys }}</kbd>.</p>
        <button type="button" @click="$emit('action')">Start stage</button>
      </template>
      <template v-else>
        <h1>{{ copy.heading }}</h1>
        <p v-if="mode === 'ready' && timed && hasPaths">Collect Energy to reveal the blue route. Enter at either end and follow it before time runs out.</p>
        <p v-else-if="mode === 'ready' && timed">Collect Energy until the blue meter empties. Avoid blocks and your tail, and watch the time.</p>
        <p v-else-if="mode === 'ready' && hasPaths">Enter at either diamond and follow every marked tile to clear the routes.</p>
        <p v-else-if="mode === 'ready'">Follow the board objective and avoid blocks and your tail.</p>
        <p v-else-if="mode === 'lost' || mode === 'won'">Your score: {{ score }}</p>
        <div class="actions">
          <button type="button" @click="$emit('action')">{{ copy.action }}</button>
          <button v-if="mode === 'ready' && canContinue" type="button" @click="$emit('resumeCheckpoint')">
            Continue Game
          </button>
        </div>
      </template>
    </section>
  </div>
</template>

<style scoped>
  .overlay {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    background: #04061170;
  }

  .overlay.preview {
    justify-items: start;
    background: linear-gradient(90deg, #04061180, transparent 70%);
  }

  .preview .panel {
    max-width: min(16rem, 37vw);
    padding: 1.25rem;
  }

  .panel {
    max-width: 32rem;
    margin: 1rem;
    padding: 1.8rem 2.2rem;
    background: #0a1422f5;
    border: 1px solid #317c88;
    border-radius: .65rem;
    box-shadow: 0 0 2.5rem #24f0da25;
  }

  .eyebrow {
    margin: 0 0 .75rem;
    color: #44f7e9;
    font-family: ui-monospace, monospace;
    font-size: .79rem;
    letter-spacing: .12em;
  }

  h1 {
    margin: 0;
    font-size: 2rem;
    line-height: 1.1;
  }

  .panel p:not(.eyebrow) {
    color: #c2d4e5;
    line-height: 1.5;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem;
    padding-top: .75rem;
  }

  .panel > button {
    margin-top: .75rem;
  }

  button {
    padding: .55rem 1.15rem;
    border: 1px solid transparent;
    border-radius: .35rem;
    background: #44f7e9;
    color: #081522;
    font: inherit;
    font-weight: 700;
    cursor: pointer;
  }

  button:hover {
    background: #98fff6;
  }

  button:focus-visible {
    outline: 2px solid #fff;
    outline-offset: 3px;
  }
</style>
