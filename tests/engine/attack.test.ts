import { describe, it, expect } from 'vitest';
import { applyAction } from '../../src/engine/GameEngine';
import { makeUnit, makeState } from '../helpers';

describe('applyAction — attack', () => {
  it('damage applied correctly: target hp = maxHp - attacker.attack', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attack: 3, attackRange: 1 });
    const target = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 }, hp: 10, maxHp: 10 });
    const state = makeState({ units: [attacker, target] });

    const result = applyAction(state, { unitId: 'a-1', attackTargetId: 'b-1' });

    const targetAfter = result.units.find(u => u.id === 'b-1')!;
    expect(targetAfter.hp).toBe(10 - 3);
  });

  it('hp never negative: attack > target.hp leaves target at hp=0', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attack: 20, attackRange: 1 });
    const target = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 }, hp: 5, maxHp: 10 });
    const state = makeState({ units: [attacker, target] });

    const result = applyAction(state, { unitId: 'a-1', attackTargetId: 'b-1' });

    const targetAfter = result.units.find(u => u.id === 'b-1')!;
    expect(targetAfter.hp).toBe(0);
  });

  it('killing target triggers death event in log', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attack: 10, attackRange: 1 });
    const target = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 }, hp: 10, maxHp: 10 });
    const state = makeState({ units: [attacker, target] });

    const result = applyAction(state, { unitId: 'a-1', attackTargetId: 'b-1' });

    const deathEvent = result.log.find(e => e.type === 'death');
    expect(deathEvent).toBeDefined();
    expect(deathEvent).toMatchObject({ type: 'death', unitId: 'b-1' });
  });

  it('canAttack false (out of range) — state not modified', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 0, y: 0 }, attackRange: 1 });
    const target = makeUnit({ id: 'b-1', owner: 'B', position: { x: 5, y: 5 }, hp: 10, maxHp: 10 });
    const state = makeState({ units: [attacker, target] });

    const result = applyAction(state, { unitId: 'a-1', attackTargetId: 'b-1' });

    const targetAfter = result.units.find(u => u.id === 'b-1')!;
    expect(targetAfter.hp).toBe(10);
    expect(result.log).toHaveLength(0);
  });

  it('canAttack false (same team) — attack not applied', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attackRange: 1 });
    const ally = makeUnit({ id: 'a-2', owner: 'A', position: { x: 4, y: 5 }, hp: 10, maxHp: 10 });
    const state = makeState({ units: [attacker, ally] });

    const result = applyAction(state, { unitId: 'a-1', attackTargetId: 'a-2' });

    const allyAfter = result.units.find(u => u.id === 'a-2')!;
    expect(allyAfter.hp).toBe(10);
    expect(result.log.some(e => e.type === 'attack')).toBe(false);
  });

  it('original state is not mutated after applyAction', () => {
    const attacker = makeUnit({ id: 'a-1', owner: 'A', position: { x: 4, y: 4 }, attack: 3, attackRange: 1 });
    const target = makeUnit({ id: 'b-1', owner: 'B', position: { x: 4, y: 5 }, hp: 10, maxHp: 10 });
    const state = makeState({ units: [attacker, target] });

    const originalUnits = state.units;
    const originalLog = state.log;
    const originalTargetHp = state.units.find(u => u.id === 'b-1')!.hp;

    applyAction(state, { unitId: 'a-1', attackTargetId: 'b-1' });

    expect(state.units).toBe(originalUnits);
    expect(state.log).toBe(originalLog);
    expect(state.units.find(u => u.id === 'b-1')!.hp).toBe(originalTargetHp);
  });
});
