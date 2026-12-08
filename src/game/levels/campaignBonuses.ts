import type { Level } from '../board/board.ts';
import { letterBend } from './campaign/bonus/01-letterS.ts';
import { letterN } from './campaign/bonus/02-letterN.ts';
import { letterA } from './campaign/bonus/03-letterA.ts';
import { letterK } from './campaign/bonus/04-letterK.ts';
import { letterE } from './campaign/bonus/05-letterE.ts';
import { finalLetterS } from './campaign/bonus/06-letterS.ts';
import { withCampaignDefaults } from './levelGeometry.ts';

// Keys are the one-based numbers of the qualifying regular stages.
export const campaignBonuses: ReadonlyMap<number, Level> = new Map(([
  [6, letterBend], [12, letterN], [18, letterA], [24, letterK], [30, letterE], [36, finalLetterS],
] as const).map(([stage, level]) => [stage, withCampaignDefaults(level)]));
