import { describe, it, expect } from 'vitest';
import { legalMoves } from '../../src/engine/GameEngine';
import type { Position } from '../../src/types';
import { makeUnit, makeState } from '../helpers';

describe('legalMoves', () => {
  it('unit at center with moveRange=2 on empty board returns all Chebyshev ≤ 2 in-bounds cells except current position', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, moveRange: 2 });
    const state = makeState({ units: [unit] });

    const result = legalMoves(state, 'a-1');

    const expected: Position[] = [];
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        if (dx === 0 && dy === 0) continue;
        expected.push({ x: 4 + dx, y: 4 + dy });
      }
    }

    expect(result).toHaveLength(expected.length);
    for (const pos of expected) {
      expect(result).toContainEqual(pos);
    }
    expect(result).not.toContainEqual({ x: 4, y: 4 });
  });

  it('unit at corner (0,0) returns only in-bounds cells', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, moveRange: 2 });
    const state = makeState({ units: [unit] });

    const result = legalMoves(state, 'a-1');

    for (const pos of result) {
      expect(pos.x).toBeGreaterThanOrEqual(0);
      expect(pos.y).toBeGreaterThanOrEqual(0);
      expect(pos.x).toBeLessThan(8);
      expect(pos.y).toBeLessThan(8);
    }
    expect(result).not.toContainEqual({ x: 0, y: 0 });
    // 3x3 grid starting at (0,0), minus the origin = 8 cells
    expect(result).toHaveLength(8);
  });

  it('ally blocking — ally cell not in legalMoves', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, moveRange: 2 });
    const ally = makeUnit({ id: 'a-2', owner: 'A', position: { x: 4, y: 5 } });
    const state = makeState({ units: [unit, ally] });

    const result = legalMoves(state, 'a-1');

    expect(result).not.toContainEqual({ x: 4, y: 5 });
  });

  it('enemy blocking — enemy cell not in legalMoves', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, moveRange: 2 });
    const enemy = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 } });
    const state = makeState({ units: [unit, enemy] });

    const result = legalMoves(state, 'a-1');

    expect(result).not.toContainEqual({ x: 4, y: 5 });
  });

  it('dead unit (hp=0) returns empty array', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, hp: 0 });
    const state = makeState({ units: [unit] });

    expect(legalMoves(state, 'a-1')).toEqual([]);
  });

  it('non-existent unitId returns empty array', () => {
    const unit = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 } });
    const state = makeState({ units: [unit] });

    expect(legalMoves(state, 'nonexistent')).toEqual([]);
  });
});
