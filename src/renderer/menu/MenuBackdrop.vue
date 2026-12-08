<script setup lang="ts">
  import { onMounted, onUnmounted, ref } from 'vue';
  import { GameScene } from '../game/scene/GameScene.ts';
  import { demoFrame } from './menuDemo.ts';

  const viewport = ref<HTMLDivElement>();
  let scene: GameScene | undefined;
  let frame = 0;
  let lastTime: number | undefined;
  let clock = 0;

  function animate(time: number) {
    const dt = Math.min(time - (lastTime ?? time), 50);
    lastTime = time;
    clock += dt;
    const { previous, current, progress } = demoFrame(clock);
    scene?.draw(previous, current, progress, dt, 'playing');
    frame = requestAnimationFrame(animate);
  }

  onMounted(() => {
    if (!viewport.value) {
      return;
    }

    try {
      scene = new GameScene(viewport.value, true);
      frame = requestAnimationFrame(animate);
    } catch (error) {
      console.warn('Could not render the menu demo.', error);
    }
  });

  onUnmounted(() => {
    cancelAnimationFrame(frame);
    scene?.dispose();
  });
</script>

<template>
  <div ref="viewport" class="backdrop" aria-hidden="true"></div>
</template>

<style scoped>
  .backdrop {
    position: absolute;
    inset: 0;
    overflow: hidden;
    background: #02080a;
    pointer-events: none;
  }
</style>
