<script setup lang="ts">
  import { ref, shallowRef } from 'vue';
  import type { Level } from '../game/board/board.ts';
  import EditorView from './editor/EditorView.vue';
  import { loadBoards } from './editor/savedBoards.ts';
  import GameView from './game/GameView.vue';
  import MainMenu from './menu/MainMenu.vue';

  const screen = ref<'menu' | 'campaign' | 'prototype' | 'editor' | 'custom'>('menu');
  const boards = shallowRef<Level[]>([]);
  const playtest = shallowRef<Level>();

  function showMenu() {
    playtest.value = undefined;
    try {
      boards.value = loadBoards(window.localStorage);
    } catch (error) {
      boards.value = [];
      console.warn('Could not read custom boards.', error);
    }
    screen.value = 'menu';
  }

  function playCustom(level: Level) {
    playtest.value = level;
    screen.value = 'custom';
  }

  function quit() {
    (window as Window & { desktop?: { quit(): void } }).desktop?.quit();
  }

  showMenu();
</script>

<template>
  <MainMenu v-if="screen === 'menu'" :boards="boards"
    @campaign="screen = 'campaign'" @prototype="screen = 'prototype'" @editor="screen = 'editor'"
    @play="playCustom" @quit="quit" @reset="showMenu" />
  <template v-else-if="screen === 'editor'">
    <EditorView v-show="!playtest" @playtest="playtest = $event" @close="showMenu" />
    <GameView v-if="playtest" :playtest="playtest" @back="playtest = undefined" back-label="Back to editor" />
  </template>
  <GameView v-else :key="screen" :campaign="screen === 'campaign'" :playtest="screen === 'custom' ? playtest : undefined"
    @back="showMenu" />
</template>
