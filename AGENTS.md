# Project rules

## Language and tools

- Use English throughout the repository, including UI copy, documentation, comments, and tests.
- Write application code in TypeScript. Use Vue for the frontend.
- Use the latest stable versions of direct dependencies and keep `package-lock.json` up to date. Look for a compatible tool before pinning an older release. Document any unavoidable exception.

## Architecture

- Organize files by domain and responsibility. Group related files in subdirectories instead of creating a large flat directory.
- Keep Electron's main process separate from the renderer. Keep game rules independent of Electron, Vue, and Three.js. The renderer reads game state without implementing the rules.
- Keep `App.vue` limited to bootstrapping the app and mounting the root view. Split the renderer into Vue components in separate files. Keep the game loop and 3D scene out of presentational components.
- Apply KISS, DRY, and YAGNI. Use design patterns when they make responsibilities clearer. Do not add layers or abstractions for hypothetical needs.

## Readability

- Use blank lines to separate distinct steps and ideas. Do not pack multiple operations onto one line.
- Give each file a clear responsibility. Keep closely related functions together, but split unrelated functions into separate modules.
- Use braces for `if` statements. Put `return`, `continue`, and `throw` on a separate line inside the block. Break up long conditions or give them a descriptive name.
- In Vue single-file components, indent the contents of `<script>` by one level, like the contents of `<template>`.
- Keep component-specific CSS in a `<style scoped>` block in the Vue component that owns it. Keep only app-wide defaults and resets in the unscoped `<style>` block in `App.vue`.
