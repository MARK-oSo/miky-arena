import type { GameState, Unit, Team, StrategyId, BoardSize } from '../src/types';

export const DEFAULT_BOARD: BoardSize = { width: 8, height: 8 };

export function makeUnit(
  overrides: Pick<Unit, 'id' | 'owner' | 'position'> &
    Partial<Omit<Unit, 'id' | 'owner' | 'position'>>,
): Unit {
  return {
    hp: 10,
    maxHp: 10,
    attack: 3,
    moveRange: 2,
    attackRange: 1,
    ...overrides,
  };
}

export function makeState(
  overrides: Pick<GameState, 'units'> & Partial<Omit<GameState, 'units'>>,
): GameState {
  const strategies: Record<Team, StrategyId> = { A: 'aggressive', B: 'aggressive' };
  return {
    board: DEFAULT_BOARD,
    turn: 1,
    activeTeam: 'A',
    winner: null,
    log: [],
    strategies,
    ...overrides,
  };
}
