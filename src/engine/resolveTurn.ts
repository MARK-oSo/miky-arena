import type { GameState } from '../types';
import { getStrategy } from '../strategies';
import { resolveTurnWith } from './GameEngine';

export function resolveTurn(state: GameState): GameState {
  return resolveTurnWith(state, getStrategy);
}
