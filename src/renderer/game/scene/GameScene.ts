import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import type { Game } from '../../../game/rules/game.ts';
import type { Mode } from '../session/GameSession.ts';
import { createBoardMesh } from './board/createBoardMesh.ts';
import { disposeMeshes } from './disposeMeshes.ts';
import { BonusLettersView } from './effects/BonusLettersView.ts';
import { createEnergy } from './effects/createEnergy.ts';
import { ExtraSnakeView } from './effects/ExtraSnakeView.ts';
import { PowerPathView } from './effects/PowerPathView.ts';
import { SeekersView } from './effects/SeekersView.ts';
import { TimeoutBurstView } from './effects/TimeoutBurstView.ts';
import { FollowCamera, type Glance } from './FollowCamera.ts';
import { createSnakeModel } from './snake/createSnakeModel.ts';
import { snakeTrail } from './snake/snakeTrail.ts';

export class GameScene {
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true });
  private readonly scene = new THREE.Scene();
  private readonly camera: FollowCamera;
  private readonly composer: EffectComposer;
  private readonly passes;
  private readonly boards = new Map<Game['level'], ReturnType<typeof createBoardMesh>>();
  private readonly snake = createSnakeModel();
  private readonly energy = createEnergy();
  private readonly extraSnake = new ExtraSnakeView();
  private readonly letters = new BonusLettersView();
  private readonly seekers = new SeekersView();
  private readonly paths = new PowerPathView();
  private readonly timeout = new TimeoutBurstView();
  private readonly resize: ResizeObserver;
  private clock = 0;

  constructor(private readonly viewport: HTMLDivElement, demo = false) {
    this.camera = new FollowCamera(demo);
    this.passes = [
      new RenderPass(this.scene, this.camera.view),
      new UnrealBloomPass(new THREE.Vector2(1, 1), 0.58, 0.43, 0.42),
      new OutputPass(),
    ];
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    viewport.append(this.renderer.domElement);

    this.scene.background = new THREE.Color(0x010304);
    this.scene.fog = new THREE.FogExp2(0x010304, 0.069);
    this.scene.add(this.snake.group, this.energy.group, this.paths.group, this.letters.group, this.seekers.group, this.extraSnake.group, this.timeout.group);
    this.composer = new EffectComposer(this.renderer);

    for (const pass of this.passes) {
      this.composer.addPass(pass);
    }

    this.resize = new ResizeObserver(this.onResize);
    this.resize.observe(viewport);
    if (!demo) {
      window.addEventListener('wheel', this.onWheel, { passive: false });
    }
  }

  draw(previous: Game, game: Game, progress: number, dt: number, mode: Mode, timeoutBurst: number | null = null, beat?: number) {
    const motionTime = mode === 'paused' ? 0 : dt;
    this.clock += motionTime;
    const visibleWalls = progress < 0.72 ? previous.pyramids : game.pyramids;
    this.showBoard(game.level, visibleWalls);

    const trail = snakeTrail(previous, game, progress);
    const head = trail.at(0);
    this.snake.group.visible = timeoutBurst === null;
    this.snake.draw(trail, head);
    this.timeout.draw(game, timeoutBurst);
    const pickups = [...game.energy, ...game.boostPickups, ...game.energyMax, ...game.shieldPickups, ...game.travelPickups, ...game.dronePickups];
    this.seekers.draw(previous, game, progress, this.clock);
    this.energy.draw(game.level.grid, pickups, game.pickup, progress, this.clock, beat);
    this.extraSnake.draw(game.level.grid, progress < 0.72 ? previous.extraSnake : game.extraSnake, this.clock);
    this.letters.draw(game.level.grid, progress < 0.72 ? previous.bonusLetters : game.bonusLetters, this.clock);
    this.paths.draw(game, motionTime, this.clock, mode === 'ready');
    this.camera.update(head, motionTime, dt);
    this.composer.render();
  }

  cycleView() {
    this.camera.cycleView();
  }

  holdGlance(side: Glance, held: boolean) {
    this.camera.holdGlance(side, held);
  }

  clearGlance() {
    this.camera.clearGlance();
  }

  reset() {
    this.camera.reset();
    this.energy.reset();
    this.paths.reset();
  }

  dispose() {
    window.removeEventListener('wheel', this.onWheel);
    this.resize.disconnect();
    this.energy.group.removeFromParent();
    this.energy.dispose();
    this.extraSnake.dispose();
    this.timeout.dispose();
    this.paths.dispose();
    this.letters.dispose();
    this.seekers.dispose();
    disposeMeshes(this.scene);

    for (const pass of this.passes) {
      pass.dispose();
    }

    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private showBoard(activeLevel: Game['level'], pyramids: Game['pyramids']) {
    if (!this.boards.has(activeLevel)) {
      const board = createBoardMesh(activeLevel);
      this.boards.set(activeLevel, board);
      this.scene.add(board.group);
    }

    for (const [level, board] of this.boards) {
      board.group.visible = level === activeLevel;
      if (board.group.visible) {
        for (const [cell, mesh] of board.pyramids) {
          mesh.visible = pyramids.includes(cell);
        }
      }
    }
  }

  private onResize = () => {
    const { clientWidth: width, clientHeight: height } = this.viewport;
    if (!width || !height) {
      return;
    }

    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    this.camera.resize(width, height);
  };

  private onWheel = (event: WheelEvent) => {
    if (!event.deltaY) {
      return;
    }

    event.preventDefault();
    let scale = 1;
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      scale = 16;
    } else if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      scale = this.viewport.clientHeight;
    }

    this.camera.adjustZoom(event.deltaY * scale);
  };
}
