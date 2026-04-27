import { describe, it, expect } from 'vitest';
import { detectWinner } from '../../src/engine/GameEngine';
import { makeUnit, makeState } from '../helpers';

describe('detectWinner', () => {
  it('both teams have living units → null', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } }),
      ],
    });

    expect(detectWinner(state)).toBeNull();
  });

  it('only team A alive → A', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 } }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 }, hp: 0 }),
      ],
    });

    expect(detectWinner(state)).toBe('A');
  });

  it('only team B alive → B', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, hp: 0 }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 } }),
      ],
    });

    expect(detectWinner(state)).toBe('B');
  });

  it('both teams dead → null', () => {
    const state = makeState({
      units: [
        makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, hp: 0 }),
        makeUnit({ id: 'b-1', owner: 'B', position: { x: 7, y: 7 }, hp: 0 }),
      ],
    });

    expect(detectWinner(state)).toBeNull();
  });
});
