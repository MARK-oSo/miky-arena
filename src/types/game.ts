import type { GameEvent } from './events';

export type Team = 'A' | 'B';

export type Position = { x: number; y: number };

export type StrategyId = 'aggressive' | 'defensive';

export type UnitId = string;

export interface Unit {
  id: UnitId;
  owner: Team;
  hp: number;
  maxHp: number;
  attack: number;
  moveRange: number;
  attackRange: number;
  position: Position;
}

export interface BoardSize {
  width: number;
  height: number;
}

export type Winner = Team | null;

export interface GameAction {
  unitId: UnitId;
  move?: Position;
  attackTargetId?: UnitId;
}

export interface GameState {
  board: BoardSize;
  units: Unit[];
  turn: number;
  activeTeam: Team;
  winner: Winner;
  log: GameEvent[];
  strategies: Record<Team, StrategyId>;
}
