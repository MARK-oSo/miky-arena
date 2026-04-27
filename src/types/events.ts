import type { Team, UnitId, Position, Winner } from './game';

export type GameEventType = 'move' | 'attack' | 'death' | 'turn-start' | 'game-over';

export type GameEvent =
  | { type: 'move'; turn: number; team: Team; unitId: UnitId; from: Position; to: Position }
  | { type: 'attack'; turn: number; team: Team; attackerId: UnitId; targetId: UnitId; damage: number }
  | { type: 'death'; turn: number; unitId: UnitId }
  | { type: 'turn-start'; turn: number; team: Team }
  | { type: 'game-over'; turn: number; winner: Winner };
