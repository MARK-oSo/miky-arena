import type { GameState } from '../types';

interface GameStatusProps {
  state: GameState;
}

export default function GameStatus({ state }: GameStatusProps) {
  const { turn, activeTeam, winner, units } = state;
  const aliveA = units.filter(u => u.owner === 'A' && u.hp > 0).length;
  const aliveB = units.filter(u => u.owner === 'B' && u.hp > 0).length;

  return (
    <div style={{ marginBottom: 12 }}>
      <span>Turn {turn} · Active: <strong>Team {activeTeam}</strong></span>
      {winner !== null ? (
        <div style={{ fontSize: '1.5em', fontWeight: 'bold', marginTop: 8 }}>
          Team {winner} wins!
        </div>
      ) : (
        <div style={{ marginTop: 4 }}>A: {aliveA} alive · B: {aliveB} alive</div>
      )}
    </div>
  );
}
