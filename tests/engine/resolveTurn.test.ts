import { describe, it, expect } from 'vitest';
import { resolveTurnWith, canAttack } from '../../src/engine/GameEngine';
import type { Strategy } from '../../src/engine/strategy';
import type { GameState, Team, UnitId, GameAction } from '../../src/types';
import { makeUnit, makeState } from '../helpers';

const nullStrategy: Strategy = {
  decide: () => null,
};

const killerStrategy: Strategy = {
  decide(state: GameState, team: Team, unitId: UnitId): GameAction | null {
    const enemies = state.units.filter(u => u.owner !== team && u.hp > 0);
    for (const enemy of enemies) {
      if (canAttack(state, unitId, enemy.id)) {
        return { unitId, attackTargetId: enemy.id };
      }
    }
    return null;
  },
};

// TypeScript allows functions with fewer params to satisfy a wider function type
function getNull(): Strategy {
  return nullStrategy;
}

function getKiller(): Strategy {
  return killerStrategy;
}

describe('resolveTurnWith', () => {
  it('activeTeam switches from A to B after a full turn', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } }),
      ],
      activeTeam: 'A',
    });

    const result = resolveTurnWith(state, getNull);

    expect(result.activeTeam).toBe('B');
  });

  it('turn increments by 1 after a full turn', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } }),
      ],
      turn: 5,
    });

    const result = resolveTurnWith(state, getNull);

    expect(result.turn).toBe(6);
  });

  it('returns state unchanged when winner is already set', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
      ],
      winner: 'A',
    });

    const result = resolveTurnWith(state, getNull);

    expect(result).toBe(state);
  });

  it('null strategy: turn advances and log contains only turn-start', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
        makeUnit({ id: 'a-2', owner: 'A', position: { x: 2, y: 0 } }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } }),
      ],
      turn: 1,
      activeTeam: 'A',
      log: [],
    });

    const result = resolveTurnWith(state, getNull);

    expect(result.activeTeam).toBe('B');
    expect(result.turn).toBe(2);
    expect(result.log).toHaveLength(1);
    expect(result.log[0]).toMatchObject({ type: 'turn-start', turn: 1, team: 'A' });
  });

  it('killer strategy kills all enemies, sets winner and adds game-over to log', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attack: 10, attackRange: 10 }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 5, y: 5 }, hp: 10, maxHp: 10 }),
      ],
      activeTeam: 'A',
    });

    const result = resolveTurnWith(state, getKiller);

    expect(result.winner).toBe('A');
    expect(result.log.some(e => e.type === 'game-over')).toBe(true);
  });
});
