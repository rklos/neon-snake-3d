# Neon Snake 3D

An Electron prototype inspired by Nokia's Snakes and N-Snakes. Ride around the outer rim or the lip of a cutout to reach the other face. Avoid raised blocks and your own tail.

On Circuit, enter a Power Path at either diamond and follow every marked tile in order. If you leave the path early, you can retry it from either end. The Evolution Power bar under the score drains as you clear the two routes, one on each face.

On Causeway, reach the checkered finish on the top face. Follow the blue arrows for the wide detour or the gold arrows for the narrow shortcut with bonus energy. Neither route requires boost, and there is no time limit. On Honeycomb, collect every energy pickup to advance.

## Screenshots and gameplay

### Main menu

![Neon Snake 3D main menu](docs/main-menu.png)

### Level 9: Hex Hollow

The snake slips through an opening, follows the Power Paths on the underside, and clears the board.

![Level 9 gameplay showing the snake cross to the underside and clear the board](docs/level-09-hex-hollow.gif)

## Run locally

Requires Node.js 24 or newer and a system with WebGL 2 support.

```sh
npm ci
npm start
```

The main menu opens the classic-inspired campaign, prototype maps, or the local level editor. Once a custom board is saved, select it in the menu to play it without changing campaign progress.

Turn with the left/right arrows or A/D. Press V to switch camera views, hold Z or X to glance left or right, and use the mouse wheel to zoom. Hold Space to boost or Shift to slow down. Both spend the same charge, which starts full and recharges when you collect energy. Press Escape to pause or resume. The game pauses if the window loses focus.

The game rotates three original synthwave loops as you progress. Tone.js synthesizes the music locally without audio files. The neon under pickups flashes on kick hits. Turn Sound off in Options to mute the music and cues while keeping the pickups visible.

### WSL2 and WebGL errors

If `npm start` shows "Could not start the 3D scene" under WSL2, try:

```sh
npm run start:software
```

This uses Electron's SwiftShader software renderer. It can be slower than GPU rendering, but works around WebGL 2 being disabled for Mesa's `llvmpipe`. On Windows, you can also run the project natively with Windows Node.js from a separate checkout with its own `node_modules`.

## Project layout

- `src/main/`: Electron window setup. The renderer is sandboxed and has no Node.js access.
- `src/game/`: Board geometry, movement rules, game state, and domain tests. No framework dependencies.
- `src/renderer/menu/`: Main menu and its scripted gameplay demo.
- `src/renderer/game/`: Vue view and components. `useGame.ts` connects the animation loop and Vue lifecycle to `session/` (timing and player actions), `input/` (keyboard bindings), and `scene/` (Three.js rendering). The Three.js scene separates the follow camera, board, snake, and effects.

Run `npm test` for domain tests, `npm run typecheck` to check TypeScript and Vue components, and `npm run build` to build without launching Electron. Vue component checks use `vue-go-tsc` because `vue-tsc` 3.4.0 does not support TypeScript 7.
