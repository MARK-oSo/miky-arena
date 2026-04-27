import { describe, it, expect } from 'vitest';
import { defensive } from '../../src/strategies/defensive';
import { chebyshev } from '../../src/engine/board';
import { makeUnit, makeState } from '../helpers';

describe('defensive strategy', () => {
  it('unit outside centroid range (>2) — moves toward centroid', () => {
    // a-1 at (0,0), a-2 at (6,6): centroid = round(3, 3) = (3,3)
    // Chebyshev from (0,0) to (3,3) = 3 > 2 → must move
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, moveRange: 2 });
    const ally = makeUnit({ id: 'a-2', owner: 'A', position: { x: 6, y: 6 } });
    const state = makeState({ units: [unit, ally] });

    const centroid = { x: 3, y: 3 };
    const distBefore = chebyshev({ x: 0, y: 0 }, centroid);

    const action = defensive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.move).toBeDefined();
    const distAfter = chebyshev(action!.move!, centroid);
    expect(distAfter).toBeLessThan(distBefore);
  });

  it('unit within centroid range, no adjacent enemy, not attacked last turn — returns null', () => {
    // a-1 at (3,3), a-2 at (5,5): centroid = (4,4), distance from (3,3) = 1 ≤ 2
    // b-1 at (7,7): Chebyshev((3,3),(7,7)) = 4 > 1, not adjacent
    // No attack event in log
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 3, y: 3 } });
    const ally = makeUnit({ id: 'a-2', owner: 'A', position: { x: 5, y: 5 } });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } });
    const state = makeState({ units: [unit, ally, enemy] });

    const action = defensive.decide(state, 'A', 'a-1');

    expect(action).toBeNull();
  });

  it('unit was attacked last turn — attacks nearest enemy in range', () => {
    // Only 1 ally → centroid = unit.position → distToCentroid = 0 → no move
    // Attack event for a-1 in turn state.turn - 1 triggers shouldAttack
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attackRange: 1 });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 } });
    const state = makeState({
      units: [unit, enemy],
      turn: 2,
      log: [
        {
          type: 'attack',
          turn: 1,
          team: 'B',
          attackerId: 'b-1',
          targetId: 'a-1',
          damage: 3,
        },
      ],
    });

    const action = defensive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.attackTargetId).toBe('b-1');
  });

  it('enemy adjacent (Chebyshev=1) — attacks even without prior attack event', () => {
    // Only 1 ally → centroid = unit.position → no move
    // Enemy at Chebyshev=1 triggers shouldAttack
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attackRange: 1 });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 5, y: 4 } });
    const state = makeState({ units: [unit, enemy], log: [] });

    const action = defensive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.attackTargetId).toBe('b-1');
  });
});
