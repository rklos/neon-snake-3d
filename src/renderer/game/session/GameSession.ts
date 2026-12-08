import type { Level, Turn } from '../../../game/board/board.ts';
import { activateShield, elapse, newGame, qualifiesForBonus, step, type Game } from '../../../game/rules/game.ts';
import { spawnExtraSnake } from '../../../game/rules/extraSnake.ts';
import { useTravelItem } from '../../../game/rules/travelItems.ts';
import { levels } from '../../../game/levels/levels.ts';

export type Mode = 'ready' | 'playing' | 'paused' | 'lost' | 'won';

const tick = 220;
const fastTick = 115;
const slowTick = 340;
const timeoutBurstMs = 600;

export class GameSession {
  private mode: Mode = 'ready';
  private levelIndex = 0;
  private inBonus = false;
  private lifeLetters = '';
  private extraLives = 0;
  private readonly stages: readonly Level[];
  private readonly bonuses?: ReadonlyMap<number, Level>;
  private readonly random?: () => number;
  private current: Game;
  private previous: Game;
  private queuedTurn: Turn = 0;
  private boostHeld = false;
  private slowHeld = false;
  private elapsed = 0;
  private duration = tick;
  private playTime = 0;
  private timeoutElapsed: number | null = null;

  constructor(stages: readonly Level[] = levels, bonuses?: ReadonlyMap<number, Level>, random?: () => number) {
    this.stages = stages;
    this.bonuses = bonuses;
    this.random = random;
    this.current = newGame(stages[0]);
    this.previous = this.current;
  }

  private get unlockedBonus() {
    if (!this.inBonus && this.mode === 'won' && qualifiesForBonus(this.current)) {
      return this.bonuses?.get(this.levelIndex + 1);
    }

    return undefined;
  }

  get hud() {
    const side = this.current.snake[0].side;
    const pathsCleared = this.current.pathProgress?.completed ?? 0;
    return {
      mode: this.mode,
      finalBoard: this.levelIndex === this.stages.length - 1 && !this.unlockedBonus,
      bonusBoard: this.inBonus,
      bonusUnlocked: Boolean(this.unlockedBonus),
      score: this.current.score,
      pathMultiplier: this.current.evolution && this.current.pathProgress ? this.current.pathMultiplier : null,
      side,
      seconds: this.current.evolution ? Math.ceil(this.current.evolution.timeLeftMs / 1000) : Math.floor(this.playTime / 1000),
      evolutionRemaining: this.current.evolution?.remaining ?? null,
      evolutionTarget: this.current.level.evolution?.target ?? 0,
      boost: this.current.boost,
      nextTravelItem: this.current.storedTravel[0]?.kind ?? null,
      shieldCharges: this.current.shieldCharges,
      shieldActive: this.current.shieldTimeMs > 0,
      health: this.current.health,
      maxHealth: this.current.level.health?.max ?? 0,
      levelName: this.current.level.name,
      bonusLetterCount: this.current.level.bonusLetters?.length ?? 0,
      bonusLettersRemaining: this.current.bonusLetters.length,
      lifeLetters: this.mode === 'won' ? this.lifeLetters : this.lifeLetters + this.collectedLifeLetter,
      extraLives: this.bonuses ? this.extraLives : null,
      letterWord: this.current.level.bonusLetters?.length === 1 ? 'NGAGE' : 'SNAKES',
      hasFinish: Boolean(this.current.level.finish),
      pathCount: this.current.level.powerPaths?.routes.length ?? 0,
      hasCrossing: this.current.level.powerPaths?.crossings?.some(cell =>
        cell.side === side && cell.afterRoute === pathsCleared) ?? false,
      pathsCleared,
    };
  }

  get frame() {
    return {
      previous: this.previous,
      current: this.current,
      progress: Math.min(1, this.elapsed / this.duration),
      moveIntervalMs: this.duration,
      paused: this.mode === 'paused',
      timeoutBurst: this.timeoutElapsed === null ? null : this.timeoutElapsed / timeoutBurstMs,
    };
  }

  get soundtrackIndex() {
    return this.levelIndex + Number(this.inBonus);
  }

  get nextRegularStage() {
    if (this.unlockedBonus) {
      return null;
    }

    return this.mode === 'won' || (this.inBonus && this.mode === 'lost')
      ? (this.levelIndex + 1) % this.stages.length : null;
  }

  get nextCheckpoint() {
    if (this.mode === 'won' && this.levelIndex + 1 < this.stages.length) {
      return this.levelIndex + 1;
    }

    return null;
  }

  canContinueFrom(index: number) {
    return Number.isInteger(index) && index >= 1 && index < this.stages.length;
  }

  get lifeProgress() {
    return { letters: this.lifeLetters, extraLives: this.extraLives };
  }

  private get collectedLifeLetter() {
    if (!this.bonuses || this.inBonus || this.current.bonusLetters.length) {
      return '';
    }

    const letter = this.current.level.bonusLetters?.[0]?.letter;
    return letter && letter === 'NGAGE'[this.levelIndex] ? letter : '';
  }

  continueFrom(index: number, progress?: { letters: string; extraLives: number }) {
    if (this.mode !== 'ready' || !this.canContinueFrom(index)) {
      return;
    }

    this.levelIndex = index;
    if (this.bonuses && progress && /^N?G?A?G?E?$/.test(progress.letters) &&
      Number.isInteger(progress.extraLives) && progress.extraLives >= 0 && Number.isSafeInteger(progress.extraLives)) {
      this.lifeLetters = progress.letters;
      this.extraLives = progress.extraLives;
    }
    this.start();
  }

  start() {
    const bonus = this.unlockedBonus;
    const next = this.nextRegularStage;
    if (next !== null) {
      this.levelIndex = next;
      if (this.levelIndex === 0) {
        this.lifeLetters = '';
        this.extraLives = 0;
      }
    }

    this.inBonus = Boolean(bonus);
    this.resetBoard(bonus ?? this.stages[this.levelIndex]);
  }

  private get normalTick() {
    if (!this.bonuses || this.inBonus || this.stages.length < 2) {
      return tick;
    }

    return tick - Math.round(30 * this.levelIndex / (this.stages.length - 1));
  }

  private resetBoard(level: Level) {
    this.current = newGame(level);
    if (!this.inBonus && this.random) {
      this.current.extraSnake = spawnExtraSnake(level, this.random);
    }
    this.previous = this.current;
    this.queuedTurn = 0;
    this.boostHeld = false;
    this.slowHeld = false;
    this.elapsed = this.normalTick;
    this.duration = this.normalTick;
    this.playTime = 0;
    this.timeoutElapsed = null;
    this.mode = 'playing';
  }

  togglePause() {
    if (this.mode === 'playing') {
      this.pause();
    } else if (this.mode === 'paused') {
      this.mode = 'playing';
    }
  }

  pause() {
    if (this.mode === 'playing') {
      this.mode = 'paused';
      this.boostHeld = false;
      this.slowHeld = false;
      this.queuedTurn = 0;
    }
  }

  turn(turn: Turn) {
    const available = Math.abs(turn) !== 2 || this.current.level.grid === 'hex';
    if (available && this.mode === 'playing' && !this.queuedTurn) {
      this.queuedTurn = turn;
    }
  }

  holdBoost(held: boolean) {
    this.boostHeld = held && this.mode === 'playing';
  }

  holdSlow(held: boolean) {
    this.slowHeld = held && this.mode === 'playing';
  }

  activateItem() {
    if (this.mode === 'playing') {
      if (this.current.shieldCharges && !this.current.shieldTimeMs) {
        this.current = activateShield(this.current);
        return;
      }

      const next = useTravelItem(this.current);
      if (next !== this.current) {
        this.previous = this.current = next;
      }
    }
  }

  private lose() {
    if (!this.inBonus && this.extraLives > 0) {
      this.extraLives--;
      this.resetBoard(this.current.level);
    } else {
      this.mode = 'lost';
    }
  }

  advance(dt: number) {
    if (this.mode !== 'playing') {
      return;
    }

    if (this.timeoutElapsed !== null) {
      this.timeoutElapsed += dt;
      if (this.timeoutElapsed >= timeoutBurstMs) {
        this.resetBoard(this.current.level);
      }
      return;
    }

    this.playTime += dt;
    this.current = elapse(this.current, dt);
    if (this.current.status === 'lost') {
      if (this.bonuses && !this.inBonus) {
        this.extraLives = Math.max(0, this.extraLives - 1);
        this.timeoutElapsed = 0;
      } else {
        this.lose();
      }
      return;
    }

    this.elapsed += dt;
    if (this.elapsed < this.duration) {
      return;
    }

    if (this.current.status === 'won') {
      this.elapsed = this.duration;
      const letter = this.collectedLifeLetter;
      this.lifeLetters += letter;
      if (letter && this.lifeLetters === 'NGAGE') {
        this.extraLives++;
      }
      this.mode = 'won';
      return;
    }

    const hasCharge = this.current.boost > 0;
    const slowing = this.slowHeld && hasCharge;
    const boosting = !slowing && this.boostHeld && hasCharge;
    this.previous = this.current;
    this.current = step(this.current, this.queuedTurn, slowing || boosting);
    if (this.previous.extraSnake && !this.current.extraSnake) {
      this.extraLives++;
    }
    this.queuedTurn = 0;

    if (this.current.status === 'lost') {
      this.elapsed = this.duration;
      this.lose();
      return;
    }

    this.elapsed -= this.duration;
    const crossing = this.previous.snake[0].side !== this.current.snake[0].side;
    const speed = slowing ? 'slow' : boosting ? 'fast' : this.current.terrainSpeed?.speed;
    this.duration = speed === 'slow' ? slowTick : speed === 'fast' ? fastTick : this.normalTick;
    if (crossing) {
      this.duration *= 1.55;
    }
  }
}
