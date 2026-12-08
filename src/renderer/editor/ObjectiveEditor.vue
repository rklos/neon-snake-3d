<script setup lang="ts">
  import type { Level } from '../../game/board/board.ts';

  const props = defineProps<{ level: Level }>();
  const emit = defineEmits<{ evolution: [value: Level['evolution']]; addRoute: []; removeRoute: []; trimRoute: [] }>();
  const routeIndex = defineModel<number>('route-index', { required: true });
  const defaults = { timeLimitMs: 30_000, target: 4, energyPower: 1, pathPower: 4, pathUnlockPickups: 0 };
  const fields = [
    ['timeLimitMs', 'Time limit (ms)', 1], ['target', 'Evolution target', 1], ['energyPower', 'Power per Energy', 0],
    ['pathPower', 'Power per path', 0], ['pathUnlockPickups', 'Pickups to reveal paths', 0],
  ] as const;

  function update(field: keyof typeof defaults, event: Event) {
    if (event.target instanceof HTMLInputElement && props.level.evolution) {
      emit('evolution', { ...props.level.evolution, [field]: event.target.valueAsNumber });
    }
  }
</script>

<template>
  <fieldset>
    <legend>Stage objectives</legend>
    <label><input type="checkbox" :checked="!!level.evolution" @change="emit('evolution', level.evolution ? undefined : defaults)" /> Timed Evolution</label>
    <template v-if="level.evolution">
      <label v-for="[field, label, min] in fields" :key="field">{{ label }}
        <input type="number" :min="min" :value="level.evolution[field]" @input="update(field, $event)" />
      </label>
    </template>
    <label v-if="level.powerPaths?.routes.length">Power Path
      <select v-model="routeIndex">
        <option v-for="(cells, index) in level.powerPaths.routes" :key="index" :value="index">{{ index + 1 }} ({{ cells.length }} tiles)</option>
      </select>
    </label>
    <button type="button" @click="emit('addRoute')">Add path</button>
    <template v-if="level.powerPaths?.routes[routeIndex]">
      <button type="button" @click="emit('trimRoute')">Remove last tile</button>
      <button type="button" @click="emit('removeRoute')">Delete path</button>
      <small>Select the Power Path tool, then click neighboring tiles in order. Numbers show the order of the selected path.</small>
    </template>
  </fieldset>
</template>

<style scoped>
  fieldset { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin-bottom: .75rem; }
  input[type='number'] { width: 7rem; }
  small { flex-basis: 100%; }
</style>
