import type { GameState, Team, GameAction, UnitId, Position } from '../types';
import { chebyshev, livingUnits } from '../engine/board';
import { legalMoves, canAttack } from '../engine/GameEngine';
import type { Strategy } from './types';

function lexCloserToOrigin(a: Position, b: Position): boolean {
  if (a.y !== b.y) return a.y < b.y;
  return a.x < b.x;
}

function computeCentroid(positions: Position[]): Position {
  if (positions.length === 0) return { x: 0, y: 0 };
  const sumX = positions.reduce((s, p) => s + p.x, 0);
  const sumY = positions.reduce((s, p) => s + p.y, 0);
  return {
    x: Math.round(sumX / positions.length),
    y: Math.round(sumY / positions.length),
  };
}

export const defensive: Strategy = {
  decide(state: GameState, team: Team, unitId: UnitId): GameAction | null {
    const unit = state.units.find(u => u.id === unitId && u.hp > 0);
    if (!unit) return null;

    const allies = livingUnits(state.units, team);
    const enemies = livingUnits(state.units).filter(u => u.owner !== team);

    // Centroid of living allies; if only 1 alive, centroid = its own position
    const centroid = allies.length <= 1
      ? unit.position
      : computeCentroid(allies.map(u => u.position));

    // Check if this unit was attacked last turn
    const wasAttackedLastTurn = state.log.some(
      e =>
        e.type === 'attack' &&
        e.targetId === unitId &&
        e.turn === state.turn - 1,
    );

    // Check if an enemy is adjacent (Chebyshev ≤ 1)
    const enemyAdjacent = enemies.some(
      e => chebyshev(unit.position, e.position) <= 1,
    );

    const shouldAttack = wasAttackedLastTurn || enemyAdjacent;

    // Determine move
    const distToCentroid = chebyshev(unit.position, centroid);
    let bestMove: Position | undefined;

    if (distToCentroid > 2) {
      const moves = legalMoves(state, unitId);
      let bestDist = distToCentroid;

      for (const pos of moves) {
        const d = chebyshev(pos, centroid);
        if (d < bestDist) {
          bestDist = d;
          bestMove = pos;
        } else if (d === bestDist) {
          if (bestMove === undefined || lexCloserToOrigin(pos, bestMove)) {
            bestMove = pos;
          }
        }
      }
    }

    // Determine attack target if applicable
    let attackTargetId: UnitId | undefined;

    if (shouldAttack && enemies.length > 0) {
      const postMoveUnits =
        bestMove !== undefined
          ? state.units.map(u => (u.id === unitId ? { ...u, position: bestMove! } : u))
          : state.units;
      const postMoveState: GameState =
        bestMove !== undefined ? { ...state, units: postMoveUnits } : state;

      // Find nearest attackable enemy; tie-break: id ascending
      const attackable = enemies
        .filter(e => canAttack(postMoveState, unitId, e.id))
        .sort((a, b) => {
          const da = chebyshev(postMoveState.units.find(u => u.id === unitId)!.position, a.position);
          const db = chebyshev(postMoveState.units.find(u => u.id === unitId)!.position, b.position);
          if (da !== db) return da - db;
          return a.id < b.id ? -1 : 1;
        });

      if (attackable.length > 0) {
        attackTargetId = attackable[0].id;
      }
    }

    if (bestMove === undefined && attackTargetId === undefined) return null;

    const action: GameAction = { unitId };
    if (bestMove !== undefined) action.move = bestMove;
    if (attackTargetId !== undefined) action.attackTargetId = attackTargetId;
    return action;
  },
};
