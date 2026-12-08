<script setup lang="ts">
  import { ref, watch } from 'vue';
  import { loadPreferences, loadRecords, removeGameData, resetRecords, savePreferences } from './desktopPreferences.ts';

  const emit = defineEmits<{ reset: [] }>();

  const options = ref<HTMLDialogElement>();
  const results = ref<HTMLDialogElement>();
  const preferences = ref(loadPreferences(window.localStorage));
  const records = ref(loadRecords(window.localStorage));
  const credits = ref<HTMLDialogElement>();
  const confirmation = ref<HTMLDialogElement>();
  const resetAll = ref(false);

  watch(preferences, value => savePreferences(window.localStorage, value), { deep: true, flush: 'sync' });

  function confirmReset(all: boolean) {
    resetAll.value = all;
    confirmation.value?.showModal();
  }

  function applyReset() {
    if (resetAll.value) {
      preferences.value = { sound: true, layout: 'classic' };
      removeGameData(window.localStorage);
      emit('reset');
    } else {
      resetRecords(window.localStorage);
    }

    records.value = [];
    confirmation.value?.close();
  }
</script>

<template>
  <button type="button" @click="options?.showModal()">Options</button>
  <button type="button" @click="results?.showModal()">Local results</button>
  <button type="button" @click="credits?.showModal()">Credits</button>
  <dialog ref="options" aria-labelledby="options-title">
    <h2 id="options-title">Options</h2>
    <p><label><input v-model="preferences.sound" type="checkbox" /> Sound</label></p>
    <p><label for="steering-layout">Steering layout</label></p>
    <select id="steering-layout" v-model="preferences.layout">
      <option value="classic">A / D and Q / E</option>
      <option value="right-hand">J / L and U / O</option>
    </select>
    <p>Left and right arrows work in both layouts.</p>
    <button type="button" @click="confirmReset(true)">Remove All Data</button>
    <form method="dialog"><button type="submit">Close</button></form>
  </dialog>
  <dialog ref="results" aria-labelledby="results-title">
    <h2 id="results-title">Local results</h2>
    <p v-if="!records.length">No campaign stages cleared yet.</p>
    <table v-else>
      <thead><tr><th scope="col">Stage</th><th scope="col">Best score</th></tr></thead>
      <tbody>
        <tr v-for="record in records" :key="record.stage">
          <td>{{ record.stage }}</td><td>{{ record.score }}</td>
        </tr>
      </tbody>
    </table>
    <button type="button" @click="confirmReset(false)">Reset Hi-Scores</button>
    <form method="dialog"><button type="submit">Close</button></form>
  </dialog>
  <dialog ref="confirmation" aria-labelledby="reset-title">
    <h2 id="reset-title">{{ resetAll ? 'Remove All Data?' : 'Reset Hi-Scores?' }}</h2>
    <p v-if="resetAll">This deletes local results, campaign and extra map progress, settings, and saved custom boards. Built-in boards are not affected.</p>
    <p v-else>This deletes local results only. Your progress, settings, and custom boards are kept.</p>
    <form method="dialog">
      <button type="submit" autofocus>Cancel</button>
      <button type="button" @click="applyReset">{{ resetAll ? 'Delete Game Data' : 'Delete Results' }}</button>
    </form>
  </dialog>
  <dialog ref="credits" aria-labelledby="credits-title">
    <h2 id="credits-title">Credits</h2>
    <p>Neon Snake 3D by Radosław Kłos.</p>
    <p>Inspired by Nokia's Snakes for N-Gage, developed by Iomo, and by N-Snakes.</p>
    <form method="dialog"><button type="submit">Close</button></form>
  </dialog>
</template>

<style scoped>
  button, select {
    padding: .5rem .75rem;
    border: 1px solid #378b91;
    border-radius: .35rem;
    background: #102539;
    color: #ebfbff;
    font: inherit;
  }

  button { cursor: pointer; }

  dialog {
    width: min(28rem, calc(100% - 2rem));
    max-height: calc(100dvh - 2rem);
    padding: 1.25rem;
    border: 1px solid #378b91;
    border-radius: .65rem;
    background: #071423;
    color: #ebfbff;
  }

  dialog::backdrop { background: #010308b0; }
  h2 { margin-top: 0; }
  table { width: 100%; text-align: left; }
  form {
    display: flex;
    flex-wrap: wrap;
    gap: .5rem;
    margin-top: 1rem;
  }
</style>
