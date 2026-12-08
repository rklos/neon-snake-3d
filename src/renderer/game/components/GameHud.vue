<script setup lang="ts">
  import { computed } from 'vue';
  import type { Side } from '../../../game/board/board.ts';
  import { maxBoost } from '../../../game/rules/game.ts';

  const props = defineProps<{
    score: number;
    pathMultiplier: number | null;
    side: Side;
    seconds: number;
    evolutionRemaining: number | null;
    evolutionTarget: number;
    boost: number;
    health: number | null;
    maxHealth: number;
    shieldCharges: number;
    shieldActive: boolean;
    nextTravelItem: 'tunnel' | 'hyperspace' | null;
    levelName: string;
    hasFinish: boolean;
    pathCount: number;
    hasCrossing: boolean;
    pathsCleared: number;
    bonusLetterCount: number;
    bonusLettersRemaining: number;
    letterWord: string;
    lifeLetters: string;
    extraLives: number | null;
    playing: boolean;
  }>();

  const crossingHint = computed(() =>
    props.hasCrossing && props.playing && props.pathCount > props.pathsCleared,
  );

  const clock = computed(() => {
    const minutes = Math.floor(props.seconds / 60);
    const seconds = props.seconds % 60;
    return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  });
</script>

<template>
  <header class="hud">
    <div class="face" :class="{ underside: side < 0 }">
      {{ levelName.toUpperCase() }} / {{ side === 1 ? '▲ TOP' : '▼ UNDERSIDE' }}
    </div>
    <div class="readout">
      <div class="score" :aria-label="`Score: ${score}`">
        {{ String(score).padStart(6, '0') }}
        <span v-if="pathMultiplier !== null" class="path-multiplier" :aria-label="`Next path multiplier: ${pathMultiplier}`">×{{ pathMultiplier }}</span>
      </div>
      <progress
        v-if="evolutionRemaining !== null"
        class="evolution-meter"
        aria-label="Evolution Power"
        :value="evolutionRemaining"
        :max="evolutionTarget"
      />
      <div
        v-else-if="pathCount"
        class="evolution"
        role="progressbar"
        aria-label="Evolution Power"
        :aria-valuenow="pathCount - pathsCleared"
        :aria-valuemax="pathCount"
        :aria-valuetext="`${pathsCleared} of ${pathCount} paths completed`"
      >
        <span v-for="n in pathCount" :key="n" :class="{ drained: n > pathCount - pathsCleared }" aria-hidden="true"></span>
      </div>
    </div>
    <span v-if="playing && pathMultiplier !== null && pathMultiplier > 1" :key="pathsCleared" class="path-flash" aria-hidden="true">×{{ pathMultiplier }}</span>
    <p v-if="crossingHint" class="objective" role="status">Follow the marker through the opening.</p>
    <div v-else-if="playing && hasFinish" class="objective causeway">
      <span>Reach the checkered finish on top.</span>
      <span class="detour">Blue: detour</span>
      <span class="shortcut">Gold: shortcut with bonus energy</span>
    </div>
    <div class="gauges">
      <template v-if="health !== null">
        <label for="snake-energy">Energy</label>
        <progress id="snake-energy" :value="health" :max="maxHealth" />
      </template>
      <label for="boost-charge">Boost</label>
      <progress id="boost-charge" :value="boost" :max="maxBoost" />
    </div>
    <div class="status">
      <time class="clock" :aria-label="`${evolutionRemaining === null ? 'Elapsed time' : 'Time remaining'}: ${clock}`">
        {{ clock }}
      </time>
      <span v-if="bonusLetterCount" class="bonus-letters" role="status">
        {{ letterWord }}: {{ letterWord === 'NGAGE' && extraLives !== null ? lifeLetters.length : bonusLetterCount - bonusLettersRemaining }}/{{ letterWord.length }}
      </span>
      <span v-if="extraLives" role="status">Extra lives: {{ extraLives }}</span>
      <span v-if="shieldActive" role="status">Shield active</span>
      <span v-else-if="shieldCharges" role="status">Shield ×{{ shieldCharges }} · Press 7</span>
      <span v-if="nextTravelItem && (shieldActive || !shieldCharges)" role="status">
        {{ nextTravelItem === 'tunnel' ? 'Tunnel' : 'Hyperspace' }} · Press 7
      </span>
    </div>
  </header>
</template>

<style scoped>
  .hud {
    position: absolute;
    inset: 0;
    color: #b7c8c6;
    pointer-events: none;
  }

  .face {
    position: absolute;
    top: 4%;
    left: 10.8%;
    font: 600 .7rem ui-monospace, monospace;
    letter-spacing: .13em;
    color: #82a2a3;
  }

  .face.underside {
    color: #9bbeef;
  }

  .readout {
    position: absolute;
    top: 1.1%;
    left: 50%;
    translate: -50% 0;
    scale: 1.18 1;
  }

  .score {
    padding-inline: .09em;
    color: #090b15;
    font: 800 clamp(1.6rem, 4.5vw, 3.6rem) / 1 ui-monospace, monospace;
    font-variant-numeric: tabular-nums;
    letter-spacing: .15em;
    -webkit-text-stroke: 1px #f4f6ff;
  }

  .path-multiplier {
    position: absolute;
    top: .18em;
    left: 100%;
    margin-left: .25em;
    color: #f4f6ff;
    font: 700 clamp(.85rem, 2vw, 1.3rem) / 1 ui-monospace, monospace;
    letter-spacing: normal;
    -webkit-text-stroke: 0;
  }

  .path-flash {
    position: absolute;
    left: 50%;
    top: 45%;
    color: #141838;
    font: 800 clamp(3rem, 11vw, 8rem) / 1 ui-monospace, monospace;
    -webkit-text-stroke: 2px #b4c8ff;
    opacity: 0;
    animation: path-flash .85s ease-out;
  }

  @keyframes path-flash {
    0% { opacity: 1; transform: translate(-50%, -40%) scale(.8); }
    30% { opacity: 1; }
    100% { opacity: 0; transform: translate(-50%, -70%) scale(1.05); }
  }

  @media (prefers-reduced-motion: reduce) {
    .path-flash { animation: none; }
  }

  .evolution-meter {
    display: block;
    width: 100%;
    height: .55rem;
    margin-top: .22rem;
    accent-color: #6988ff;
  }

  .evolution {
    display: flex;
    gap: .3rem;
    margin-top: .22rem;
  }

  .evolution span {
    flex: 1;
    height: .28rem;
    border: 1px solid #6e80ff;
    border-radius: 2px;
    background: #9aabff;
    box-shadow: 0 0 .4rem #6e80ff;
    transition: background .2s, box-shadow .2s;
  }

  .evolution .drained {
    background: #14213a;
    box-shadow: none;
  }

  .objective {
    position: absolute;
    left: 50%;
    bottom: 11%;
    translate: -50% 0;
    margin: 0;
    padding: .4rem .8rem;
    border-radius: .25rem;
    background: #071523dc;
    color: #b7ffff;
    text-align: center;
    font-size: .85rem;
  }

  .causeway {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: .25rem .8rem;
    width: max-content;
    max-width: 90%;
  }

  .detour {
    color: #a7bfff;
  }

  .shortcut {
    color: #ffc15e;
  }

  .gauges, .status {
    position: absolute;
    bottom: 6%;
    display: grid;
    gap: .25rem .55rem;
    align-items: center;
    color: #f4f6ff;
    font: 600 .68rem ui-monospace, monospace;
    text-shadow: 1px 1px #090b15;
    text-transform: uppercase;
  }

  .gauges {
    right: 7%;
    grid-template-columns: auto 1fr;
  }

  .gauges progress {
    width: clamp(4.5rem, 12vw, 9rem);
    height: .65rem;
    accent-color: #ffc342;
  }

  .gauges #snake-energy {
    accent-color: #6bea60;
  }

  .status {
    left: 7%;
  }

  .clock {
    font-size: clamp(.85rem, 2vw, 1.35rem);
    font-variant-numeric: tabular-nums;
  }
</style>
