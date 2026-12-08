<script setup lang="ts">
  import { computed, ref, shallowRef } from 'vue';
  import { sameCell, tileKey, type Grid, type Level, type Side, type Tile } from '../../game/board/board.ts';
  import { copyLevel, toggleDraftTile, validateGeometry, type LevelDraft } from '../../game/levels/levelDraft.ts';
  import { campaignBonuses } from '../../game/levels/campaignBonuses.ts';
  import { levels } from '../../game/levels/levels.ts';
  import { openingStages } from '../../game/levels/openingStages.ts';
  import ObjectiveEditor from './ObjectiveEditor.vue';
  import { loadBoards, saveBoard } from './savedBoards.ts';

  const emit = defineEmits<{ playtest: [level: Level]; close: [] }>();
  const draft = shallowRef<LevelDraft>();
  const saved = shallowRef<Level[]>([]);
  const selected = ref('');
  const storageMessage = ref('');

  try {
    saved.value = loadBoards(window.localStorage);
  } catch {
    storageMessage.value = 'Saved boards could not be loaded.';
  }
  const builtIns = [...levels, ...openingStages, ...campaignBonuses.values()];
  const source = ref(0);
  const grid = ref<Grid>('square');
  const side = ref<Side>(1);
  const tool = ref<'tiles' | 'energy' | 'obstacles' | 'start' | 'path'>('tiles');
  const routeIndex = ref(0);
  const direction = ref(0);
  const errors = computed(() => {
    if (!draft.value) {
      return [];
    }

    const issues = validateGeometry(draft.value);
    if (!draft.value.name.trim()) {
      issues.push('Enter a board name.');
    }

    if (!draft.value.energy.length && !draft.value.finish && !draft.value.powerPaths && !draft.value.evolution) {
      issues.push('Add at least one energy pickup.');
    }

    return issues;
  });

  const rows = computed(() => {
    const tiles = [...(draft.value?.tiles.values() ?? [])];
    const right = Math.max(11, ...tiles.map(tile => tile.x)) + 1;
    const bottom = Math.max(11, ...tiles.map(tile => tile.z)) + 1;
    return Array.from({ length: bottom + 1 }, (_, z) => Array.from({ length: right + 1 }, (_, x) => ({ x, z })));
  });

  function open(level: Level) {
    draft.value = copyLevel(level);
    routeIndex.value = 0;
    side.value = level.start.side;
    direction.value = level.start.dir;
  }

  function create() {
    const tiles = rows.value.slice(0, 12).flatMap(row => row.slice(0, 12));
    open({
      name: 'Custom board', grid: grid.value,
      tiles: new Map(tiles.map(tile => [tileKey(tile), tile])),
      start: { x: 5, z: 7, dir: 0, side: 1 },
      energy: [{ x: 5, z: 4, side: 1 }], obstacles: [],
    });
  }

  function copyBuiltIn() {
    const level = builtIns[source.value];
    open({ ...level, name: `${level.name} copy` });
  }

  function openSaved() {
    const level = saved.value.find(board => board.name === selected.value);
    if (level) {
      open(level);
    }
  }

  function save() {
    if (!draft.value || errors.value.length) {
      return;
    }

    const name = draft.value.name.trim();
    try {
      saved.value = saveBoard(window.localStorage, { ...draft.value, name });
      selected.value = name;
      storageMessage.value = `Saved ${name}.`;
    } catch {
      storageMessage.value = 'The board could not be saved.';
    }
  }

  function changeRoute(action: 'add' | 'trim' | 'delete') {
    if (!draft.value) {
      return;
    }

    const paths = draft.value.powerPaths;
    const routes = [...(paths?.routes ?? [])];
    const index = routeIndex.value;
    let crossings = paths?.crossings;
    if (action === 'add') {
      routeIndex.value = routes.push([]) - 1;
      tool.value = 'path';
    } else if (action === 'trim' && routes[index]) {
      routes[index] = routes[index].slice(0, -1);
    } else if (action === 'delete' && routes[index]) {
      routes.splice(index, 1);
      crossings = crossings?.filter(cell => cell.afterRoute !== index + 1)
        .map(cell => ({ ...cell, afterRoute: cell.afterRoute > index + 1 ? cell.afterRoute - 1 : cell.afterRoute }));
      routeIndex.value = Math.max(0, Math.min(index, routes.length - 1));
    }

    draft.value = { ...draft.value, powerPaths: routes.length ? { routes, crossings } : undefined };
  }

  function updateEvolution(evolution: Level['evolution']) {
    if (draft.value) {
      draft.value = { ...draft.value, evolution };
    }
  }

  function paint(tile: Tile) {
    if (!draft.value) {
      return;
    }

    const level = draft.value;
    const key = tileKey(tile);
    const cell = { ...tile, side: side.value };
    if (tool.value === 'tiles') {
      toggleDraftTile(level, tile);
    } else if (level.tiles.has(key)) {
      if (tool.value === 'start') {
        level.start = { ...cell, dir: direction.value };
      } else if (tool.value === 'path') {
        const paths = level.powerPaths;
        const index = routeIndex.value;
        if (paths?.routes[index] && !paths.routes[index].some(item => sameCell(item, cell))) {
          level.powerPaths = { ...paths, routes: paths.routes.map((route, i) => i === index ? [...route, cell] : route) };
        }
      } else {
        const field = tool.value;
        level[field] = level[field].some(item => sameCell(item, cell))
          ? level[field].filter(item => !sameCell(item, cell)) : [...level[field], cell];
      }
    }

    draft.value = { ...level };
  }

  function marker(tile: Tile) {
    const cell = { ...tile, side: side.value };
    if (!draft.value?.tiles.has(tileKey(cell))) {
      return '';
    }
    const order = draft.value.powerPaths?.routes[routeIndex.value]?.findIndex(item => sameCell(item, cell)) ?? -1;
    if (tool.value === 'path' && order >= 0) {
      return String(order + 1);
    }
    if (sameCell(draft.value.start, cell)) {
      return 'S';
    }
    if (draft.value.obstacles.some(item => sameCell(item, cell))) {
      return '■';
    }
    if (draft.value.energy.some(item => sameCell(item, cell))) {
      return '●';
    }

    return '·';
  }

  function rename(event: Event) {
    if (draft.value && event.target instanceof HTMLInputElement) {
      draft.value = { ...draft.value, name: event.target.value };
    }
  }

  function playtest() {
    if (draft.value && !errors.value.length) {
      emit('playtest', copyLevel(draft.value));
    }
  }
</script>

<template>
  <main class="editor">
    <header>
      <h1>Level editor</h1>
      <button type="button" @click="emit('close')">Main menu</button>
    </header>
    <div class="toolbar">
      <label>Grid <select v-model="grid"><option value="square">Square</option><option value="hex">Hex</option></select></label>
      <button type="button" @click="create">New board</button>
      <label>Built-in <select v-model="source"><option v-for="(level, index) in builtIns" :key="level.name" :value="index">{{ level.name }}</option></select></label>
      <button type="button" @click="copyBuiltIn">Copy built-in</button>
    </div>
    <div v-if="saved.length" class="toolbar">
      <label>Saved board
        <select v-model="selected">
          <option value="" disabled>Choose a board</option>
          <option v-for="level in saved" :key="level.name" :value="level.name">{{ level.name }}</option>
        </select>
      </label>
      <button type="button" :disabled="!selected" @click="openSaved">Open saved board</button>
    </div>
    <p v-if="storageMessage" role="status">{{ storageMessage }}</p>
    <template v-if="draft">
      <div class="toolbar">
        <label>Name <input :value="draft.name" @input="rename" /></label>
        <label>Face <select v-model="side"><option :value="1">Top</option><option :value="-1">Underside</option></select></label>
        <label>Tool
          <select v-model="tool">
            <option value="tiles">Tiles (both faces)</option>
            <option value="energy">Energy</option>
            <option value="obstacles">Solid walls</option>
            <option value="start">Snake start</option>
            <option value="path">Power Path</option>
          </select>
        </label>
        <label v-if="tool === 'start'">Heading
          <select v-model="direction"><option v-for="(_, index) in draft.grid === 'hex' ? 6 : 4" :key="index" :value="index">{{ index }}</option></select>
        </label>
        <button type="button" :disabled="errors.length > 0" @click="playtest">Playtest</button>
        <button type="button" :disabled="errors.length > 0" @click="save">
          {{ saved.some(level => level.name === draft?.name.trim()) ? 'Update saved board' : 'Save board' }}
        </button>
      </div>
      <ObjectiveEditor :level="draft" v-model:route-index="routeIndex" @evolution="updateEvolution"
        @add-route="changeRoute('add')" @trim-route="changeRoute('trim')" @remove-route="changeRoute('delete')" />
      <ul v-if="errors.length" aria-label="Map errors"><li v-for="error in errors" :key="error">{{ error }}</li></ul>
      <div class="board" aria-label="Map tiles">
        <div v-for="(row, z) in rows" :key="z" class="row" :style="{ marginLeft: draft.grid === 'hex' ? `${z * .75}rem` : undefined }">
          <button v-for="tile in row" :key="tile.x" type="button" :class="{ present: draft.tiles.has(tileKey(tile)) }"
            :aria-label="`Tile ${tile.x}, ${tile.z}${marker(tile) ? `: ${marker(tile)}` : ''}`" @click="paint(tile)">{{ marker(tile) }}</button>
        </div>
      </div>
    </template>
  </main>
</template>

<style scoped>
  .editor { padding: 1rem; }
  header, .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: .75rem; margin-bottom: .75rem; }
  h1 { margin: 0; }
  .board { overflow: auto; }
  .row { display: flex; width: max-content; }
  .row button { width: 1.5rem; height: 1.5rem; border: 1px solid #283844; background: #101923; color: #b6fcff; }
  .row .present { background: #15636b; }
</style>
