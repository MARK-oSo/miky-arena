import { describe, it, expect } from 'vitest';
import { aggressive } from '../../src/strategies/aggressive';
import { chebyshev } from '../../src/engine/board';
import { makeUnit, makeState } from '../helpers';

describe('aggressive strategy', () => {
  it('unit far from enemy — move reduces distance to nearest enemy', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, moveRange: 2, attackRange: 1 });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } });
    const state = makeState({ units: [unit, enemy] });

    const action = aggressive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.move).toBeDefined();
    const distBefore = chebyshev({ x: 0, y: 0 }, { x: 7, y: 7 });
    const distAfter = chebyshev(action!.move!, { x: 7, y: 7 });
    expect(distAfter).toBeLessThan(distBefore);
  });

  it('unit already in attackRange — returns action with attackTargetId', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, moveRange: 2, attackRange: 1 });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 } });
    const state = makeState({ units: [unit, enemy] });

    const action = aggressive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.attackTargetId).toBe('b-1');
  });

  it('two enemies at equal distance — attacks the one with smaller id', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, moveRange: 2, attackRange: 1 });
    const enemy1 = makeUnit({ id: 'b-1', owner: 'B', position: { x: 3, y: 4 } });
    const enemy2 = makeUnit({ id: 'b-2', owner: 'B', position: { x: 5, y: 4 } });
    const state = makeState({ units: [unit, enemy1, enemy2] });

    const action = aggressive.decide(state, 'A', 'a-1');

    expect(action).not.toBeNull();
    expect(action!.attackTargetId).toBe('b-1');
  });
});
