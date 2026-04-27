import type { BoardSize, GameState, Position, StrategyId } from '../types';

export const DEFAULT_BOARD: BoardSize = { width: 8, height: 8 };

const DEFAULT_STATS = { hp: 10, attack: 3, moveRange: 2, attackRange: 1 } as const;

export const INITIAL_POSITIONS_A: Position[] = [
  { x: 1, y: 0 },
  { x: 3, y: 0 },
  { x: 5, y: 0 },
];

export const INITIAL_POSITIONS_B: Position[] = [
  { x: 2, y: 7 },
  { x: 4, y: 7 },
  { x: 6, y: 7 },
];

export function createInitialState(strategyA: StrategyId, strategyB: StrategyId): GameState {
  return {
    board: DEFAULT_BOARD,
    units: [
      ...INITIAL_POSITIONS_A.map((position, i) => ({
        id: `A${i + 1}`,
        owner: 'A' as const,
        hp: DEFAULT_STATS.hp,
        maxHp: DEFAULT_STATS.hp,
        attack: DEFAULT_STATS.attack,
        moveRange: DEFAULT_STATS.moveRange,
        attackRange: DEFAULT_STATS.attackRange,
        position,
      })),
      ...INITIAL_POSITIONS_B.map((position, i) => ({
        id: `B${i + 1}`,
        owner: 'B' as const,
        hp: DEFAULT_STATS.hp,
        maxHp: DEFAULT_STATS.hp,
        attack: DEFAULT_STATS.attack,
        moveRange: DEFAULT_STATS.moveRange,
        attackRange: DEFAULT_STATS.attackRange,
        position,
      })),
    ],
    turn: 0,
    activeTeam: 'A',
    winner: null,
    log: [],
    strategies: { A: strategyA, B: strategyB },
  };
}
