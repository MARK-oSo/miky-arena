import type { GameState, Team, GameAction, UnitId, Position } from '../types';
import { chebyshev, livingUnits } from '../engine/board';
import { legalMoves, canAttack } from '../engine/GameEngine';
import type { Strategy } from './types';

function lexCloserToOrigin(a: Position, b: Position): boolean {
  if (a.y !== b.y) return a.y < b.y;
  return a.x < b.x;
}

export const aggressive: Strategy = {
  decide(state: GameState, team: Team, unitId: UnitId): GameAction | null {
    const unit = state.units.find(u => u.id === unitId && u.hp > 0);
    if (!unit) return null;

    const enemies = livingUnits(state.units).filter(u => u.owner !== team);
    if (enemies.length === 0) return null;

    // Find nearest enemy by Chebyshev; tie-break: smaller id (lexicographic)
    const target = enemies.reduce((best, enemy) => {
      const db = chebyshev(unit.position, best.position);
      const de = chebyshev(unit.position, enemy.position);
      if (de < db) return enemy;
      if (de === db && enemy.id < best.id) return enemy;
      return best;
    });

    // Find best legalMove minimizing Chebyshev to target; tie-break: lex (y, x)
    const moves = legalMoves(state, unitId);
    let bestMove: Position | undefined;
    let bestDist = chebyshev(unit.position, target.position);

    for (const pos of moves) {
      const d = chebyshev(pos, target.position);
      if (d < bestDist) {
        bestDist = d;
        bestMove = pos;
      } else if (d === bestDist) {
        if (bestMove === undefined || lexCloserToOrigin(pos, bestMove)) {
          bestMove = pos;
        }
      }
    }

    // Simulate post-move position to check attack range
    const postMoveUnits =
      bestMove !== undefined
        ? state.units.map(u => (u.id === unitId ? { ...u, position: bestMove! } : u))
        : state.units;
    const postMoveState: GameState = bestMove !== undefined
      ? { ...state, units: postMoveUnits }
      : state;

    const attackTargetId = canAttack(postMoveState, unitId, target.id)
      ? target.id
      : undefined;

    if (bestMove === undefined && attackTargetId === undefined) return null;

    const action: GameAction = { unitId };
    if (bestMove !== undefined) action.move = bestMove;
    if (attackTargetId !== undefined) action.attackTargetId = attackTargetId;
    return action;
  },
};
