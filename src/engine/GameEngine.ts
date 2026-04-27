import type { GameState, GameAction, UnitId, StrategyId, Winner, Position } from '../types';
import { chebyshev, inBounds, isOccupied, livingUnits } from './board';
import type { Strategy } from './strategy';

export function legalMoves(state: GameState, unitId: UnitId): Position[] {
  const unit = state.units.find(u => u.id === unitId);
  if (!unit || unit.hp <= 0) return [];

  const { x, y } = unit.position;
  const range = unit.moveRange;
  const moves: Position[] = [];

  for (let dx = -range; dx <= range; dx++) {
    for (let dy = -range; dy <= range; dy++) {
      if (dx === 0 && dy === 0) continue;
      const pos: Position = { x: x + dx, y: y + dy };
      if (inBounds(pos, state.board) && !isOccupied(pos, state.units)) {
        moves.push(pos);
      }
    }
  }

  return moves;
}

export function canAttack(state: GameState, attackerId: UnitId, targetId: UnitId): boolean {
  const attacker = state.units.find(u => u.id === attackerId);
  const target = state.units.find(u => u.id === targetId);
  if (!attacker || !target) return false;
  if (attacker.hp <= 0 || target.hp <= 0) return false;
  if (attacker.owner === target.owner) return false;
  return chebyshev(attacker.position, target.position) <= attacker.attackRange;
}

export function detectWinner(state: GameState): Winner {
  const aAlive = livingUnits(state.units, 'A').length;
  const bAlive = livingUnits(state.units, 'B').length;
  if (aAlive === 0 && bAlive > 0) return 'B';
  if (bAlive === 0 && aAlive > 0) return 'A';
  return null;
}

export function applyAction(state: GameState, action: GameAction): GameState {
  const unit = state.units.find(u => u.id === action.unitId);
  if (!unit || unit.hp <= 0) return state;

  let current = state;

  if (action.move !== undefined) {
    const moveDest = action.move;
    const legal = legalMoves(current, action.unitId);
    if (legal.some(p => p.x === moveDest.x && p.y === moveDest.y)) {
      const mover = current.units.find(u => u.id === action.unitId)!;
      current = {
        ...current,
        units: current.units.map(u =>
          u.id === action.unitId ? { ...u, position: moveDest } : u
        ),
        log: [
          ...current.log,
          {
            type: 'move' as const,
            turn: current.turn,
            team: mover.owner,
            unitId: mover.id,
            from: mover.position,
            to: moveDest,
          },
        ],
      };
    }
  }

  if (action.attackTargetId !== undefined) {
    const targetId = action.attackTargetId;
    if (canAttack(current, action.unitId, targetId)) {
      const attacker = current.units.find(u => u.id === action.unitId)!;
      const target = current.units.find(u => u.id === targetId)!;
      const damage = attacker.attack;
      const newHp = Math.max(0, target.hp - damage);
      const attackEvent = {
        type: 'attack' as const,
        turn: current.turn,
        team: attacker.owner,
        attackerId: attacker.id,
        targetId: target.id,
        damage,
      };
      current = {
        ...current,
        units: current.units.map(u => (u.id === targetId ? { ...u, hp: newHp } : u)),
        log: [
          ...current.log,
          attackEvent,
          ...(newHp <= 0
            ? [{ type: 'death' as const, turn: current.turn, unitId: target.id }]
            : []),
        ],
      };
    }
  }

  return current;
}

export function resolveTurnWith(
  state: GameState,
  getStrategy: (id: StrategyId) => Strategy,
): GameState {
  if (state.winner !== null) return state;

  const team = state.activeTeam;

  let current: GameState = {
    ...state,
    log: [...state.log, { type: 'turn-start' as const, turn: state.turn, team }],
  };

  const strategy = getStrategy(current.strategies[team]);
  const unitIds = livingUnits(current.units, team)
    .map(u => u.id)
    .sort();

  for (const unitId of unitIds) {
    if (!current.units.find(u => u.id === unitId && u.hp > 0)) continue;
    const action = strategy.decide(current, team, unitId);
    if (action !== null) {
      current = applyAction(current, action);
    }
  }

  const winner = detectWinner(current);
  if (winner !== null) {
    current = {
      ...current,
      winner,
      log: [...current.log, { type: 'game-over' as const, turn: current.turn, winner }],
    };
  } else {
    current = {
      ...current,
      activeTeam: team === 'A' ? 'B' : 'A',
      turn: current.turn + 1,
    };
  }

  return current;
}
