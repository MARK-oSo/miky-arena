import type { GameState, Team, GameAction, UnitId } from '../types';

export interface Strategy {
  decide(state: GameState, team: Team, unitId: UnitId): GameAction | null;
}
