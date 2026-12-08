import type { Level } from '../board/board.ts';
import { firstSteps } from './campaign/01-firstSteps.ts';
import { blueDetour } from './campaign/02-blueDetour.ts';
import { doubleBack } from './campaign/03-doubleBack.ts';
import { underpass } from './campaign/04-underpass.ts';
import { switchback } from './campaign/05-switchback.ts';
import { pulseCircuit } from './campaign/06-pulseCircuit.ts';
import { hexWeave } from './campaign/07-hexWeave.ts';
import { razorTurns } from './campaign/08-razorTurns.ts';
import { hexHollow } from './campaign/09-hexHollow.ts';
import { tempoSpiral } from './campaign/10-tempoSpiral.ts';
import { splitHex } from './campaign/11-splitHex.ts';
import { farEdge } from './campaign/12-farEdge.ts';
import { breakLine } from './campaign/13-breakLine.ts';
import { shieldRun } from './campaign/14-shieldRun.ts';
import { underShield } from './campaign/15-underShield.ts';
import { energyReserve } from './campaign/16-energyReserve.ts';
import { twinPlatforms } from './campaign/17-twinPlatforms.ts';
import { boostRelay } from './campaign/18-boostRelay.ts';
import { tempoUndercut } from './campaign/19-tempoUndercut.ts';
import { forkedApproach } from './campaign/20-forkedApproach.ts';
import { razorUndercut } from './campaign/21-razorUndercut.ts';
import { seamDive } from './campaign/22-seamDive.ts';
import { reserveFork } from './campaign/23-reserveFork.ts';
import { fivefold } from './campaign/24-fivefold.ts';
import { shieldRelay } from './campaign/25-shieldRelay.ts';
import { splitDescent } from './campaign/26-splitDescent.ts';
import { dualIgnition } from './campaign/27-dualIgnition.ts';
import { counterflow } from './campaign/28-counterflow.ts';
import { cutoutCircuit } from './campaign/29-cutoutCircuit.ts';
import { hexCrown } from './campaign/30-hexCrown.ts';
import { tempoBypass } from './campaign/31-tempoBypass.ts';
import { returnLoop } from './campaign/32-returnLoop.ts';
import { reserveCircuit } from './campaign/33-reserveCircuit.ts';
import { cornerLinks } from './campaign/34-cornerLinks.ts';
import { razorDescent } from './campaign/35-razorDescent.ts';
import { finalCircuit } from './campaign/36-finalCircuit.ts';
import { withCampaignDefaults } from './levelGeometry.ts';

export const openingStages: readonly Level[] = [
  firstSteps,
  blueDetour,
  doubleBack,
  underpass,
  switchback,
  pulseCircuit,
  hexWeave,
  razorTurns,
  hexHollow,
  tempoSpiral,
  splitHex,
  farEdge,
  breakLine,
  shieldRun,
  underShield,
  energyReserve,
  twinPlatforms,
  boostRelay,
  tempoUndercut,
  forkedApproach,
  razorUndercut,
  seamDive,
  reserveFork,
  fivefold,
  shieldRelay,
  splitDescent,
  dualIgnition,
  counterflow,
  cutoutCircuit,
  hexCrown,
  tempoBypass,
  returnLoop,
  reserveCircuit,
  cornerLinks,
  razorDescent,
  finalCircuit,
].map(withCampaignDefaults);
