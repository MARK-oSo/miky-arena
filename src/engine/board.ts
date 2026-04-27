import type { Position, BoardSize, Unit, Team } from '../types';

export function chebyshev(a: Position, b: Position): number {
  return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
}

export function inBounds(pos: Position, board: BoardSize): boolean {
  return pos.x >= 0 && pos.x < board.width && pos.y >= 0 && pos.y < board.height;
}

export function isOccupied(pos: Position, units: Unit[]): boolean {
  return units.some(u => u.hp > 0 && u.position.x === pos.x && u.position.y === pos.y);
}

export function unitAt(pos: Position, units: Unit[]): Unit | null {
  return units.find(u => u.hp > 0 && u.position.x === pos.x && u.position.y === pos.y) ?? null;
}

export function livingUnits(units: Unit[], team?: Team): Unit[] {
  return units.filter(u => u.hp > 0 && (team === undefined || u.owner === team));
}
