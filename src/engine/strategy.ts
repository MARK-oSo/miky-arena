import type { GameState, Team, GameAction } from '../types';

export interface Strategy {
  decide(state: GameState, team: Team): GameAction | null;
}
