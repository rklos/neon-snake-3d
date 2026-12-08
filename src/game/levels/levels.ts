import type { Level } from '../board/board.ts';
import { circuit } from './prototype/circuit.ts';
import { causeway } from './prototype/causeway.ts';
import { honeycomb } from './prototype/honeycomb.ts';

export const levels: Level[] = [circuit, causeway, honeycomb];
