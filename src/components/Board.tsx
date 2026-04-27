import type { GameState, Position } from '../types';
import Unit from './Unit';

interface BoardProps {
  state: GameState;
  onCellClick?: (pos: Position) => void;
}

export default function Board({ state, onCellClick }: BoardProps) {
  const { board, units } = state;

  const cells = Array.from({ length: board.height }, (_r, y) =>
    Array.from({ length: board.width }, (_c, x) => {
      const liveUnit = units.find(u => u.hp > 0 && u.position.x === x && u.position.y === y);
      const isLight = (x + y) % 2 === 0;
      return (
        <div
          key={`${x}-${y}`}
          className="cell"
          onClick={() => onCellClick?.({ x, y })}
          style={{
            width: 56,
            height: 56,
            backgroundColor: isLight ? '#f0d9b5' : '#b58863',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 4,
            boxSizing: 'border-box',
            cursor: onCellClick ? 'pointer' : 'default',
          }}
        >
          {liveUnit && <Unit unit={liveUnit} />}
        </div>
      );
    })
  ).flat();

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${board.width}, 56px)`,
        gridTemplateRows: `repeat(${board.height}, 56px)`,
        border: '2px solid #333',
        width: 'fit-content',
      }}
    >
      {cells}
    </div>
  );
}
