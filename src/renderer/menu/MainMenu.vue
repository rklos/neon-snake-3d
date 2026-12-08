<script setup lang="ts">
  import { ref } from 'vue';
  import type { Level } from '../../game/board/board.ts';
  import DesktopOptions from './DesktopOptions.vue';
  import MenuBackdrop from './MenuBackdrop.vue';

  const props = defineProps<{ boards: Level[] }>();
  const emit = defineEmits<{ campaign: []; prototype: []; editor: []; play: [level: Level]; quit: []; reset: [] }>();
  const selected = ref(0);
  const instructions = ref<HTMLDialogElement>();

  function playCustom() {
    const level = props.boards[selected.value];
    if (level) {
      emit('play', level);
    }
  }
</script>

<template>
  <main class="menu">
    <MenuBackdrop />
    <section class="panel" aria-labelledby="menu-title">
      <h1 id="menu-title">Neon Snake 3D</h1>
      <button type="button" class="primary" @click="emit('campaign')">Campaign</button>
      <form class="custom" @submit.prevent="playCustom">
        <label for="custom-board">Custom board</label>
        <select id="custom-board" v-model.number="selected" :disabled="!boards.length">
          <option v-if="!boards.length" :value="0">No saved boards</option>
          <option v-for="(board, index) in boards" :key="board.name" :value="index">{{ board.name }}</option>
        </select>
        <button type="submit" :disabled="!boards.length">Play custom board</button>
      </form>
      <button type="button" @click="emit('editor')">Level editor</button>
      <button type="button" @click="emit('prototype')">Extra maps</button>
      <button type="button" @click="instructions?.showModal()">Instructions</button>
      <DesktopOptions @reset="selected = 0; emit('reset')" />
      <button type="button" @click="emit('quit')">Quit game</button>
    </section>
    <dialog ref="instructions" class="instructions" aria-labelledby="instructions-title">
      <h2 id="instructions-title">Instructions</h2>
      <p>Keep moving and avoid walls and your tail. In the campaign, empty the blue Evolution meter before time runs out. Collect Energy and follow marked Power Paths from either end.</p>
      <dl>
        <dt>Turn</dt><dd><kbd>←</kbd> / <kbd>→</kbd>, or <kbd>A</kbd> / <kbd>D</kbd> (<kbd>J</kbd> / <kbd>L</kbd> in the alternate layout)</dd>
        <dt>Sharp hex turn</dt><dd><kbd>Q</kbd> / <kbd>E</kbd>, or <kbd>U</kbd> / <kbd>O</kbd> in the alternate layout</dd>
        <dt>Boost / slow</dt><dd>Hold <kbd>Space</kbd> / <kbd>Shift</kbd></dd>
        <dt>Use stored item</dt><dd><kbd>7</kbd></dd>
        <dt>Camera</dt><dd><kbd>V</kbd> to change view, hold <kbd>Z</kbd> / <kbd>X</kbd> to glance, scroll to zoom</dd>
        <dt>Pause / resume</dt><dd><kbd>Esc</kbd></dd>
      </dl>
      <form method="dialog"><button type="submit" autofocus>Close</button></form>
    </dialog>
  </main>
</template>

<style scoped>
  .menu {
    position: relative;
    min-height: 100dvh;
    display: grid;
    align-items: center;
    padding: 1rem clamp(1rem, 5vw, 4rem);
  }

  .panel {
    position: relative;
    display: grid;
    gap: .55rem;
    width: min(20rem, 100%);
    padding: 1.25rem;
    border: 1px solid #378b91;
    border-radius: .65rem;
    background: #071423f0;
    box-shadow: 0 0 2rem #24f0da25;
  }

  h1 {
    margin: 0 0 .45rem;
    font-size: clamp(1.65rem, 4vw, 2.45rem);
  }

  .custom {
    display: grid;
    gap: .35rem;
    padding: .35rem 0;
    font-size: .85rem;
  }

  button, select {
    width: 100%;
    min-width: 0;
    min-height: 2rem;
    padding: .35rem .7rem;
    border: 1px solid #4a778b;
    border-radius: .3rem;
    background: #132838;
    color: #f0fbff;
    font: inherit;
  }

  button:not(:disabled) {
    cursor: pointer;
  }

  button:not(:disabled):hover, button:focus-visible, select:focus-visible {
    border-color: #75fff0;
  }

  button:disabled, select:disabled {
    opacity: .6;
  }

  .instructions {
    width: min(28rem, calc(100% - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 1.25rem;
    border: 1px solid #378b91;
    border-radius: .65rem;
    background: #071423;
    color: #ebfbff;
  }

  .instructions::backdrop {
    background: #010308b0;
  }

  .instructions h2 {
    margin-top: 0;
  }

  .instructions dl {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: .5rem 1rem;
  }

  .instructions dd {
    margin: 0;
  }

  .primary {
    background: #6cf7eb;
    color: #051518;
    font-weight: 700;
  }
</style>
