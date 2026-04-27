interface GameControlsProps {
  paused: boolean;
  onTogglePause: () => void;
  onReset: () => void;
  speedMs: number;
  onSpeedChange: (ms: number) => void;
}

export default function GameControls({ paused, onTogglePause, onReset, speedMs, onSpeedChange }: GameControlsProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <button onClick={onTogglePause}>{paused ? 'Reanudar' : 'Pausar'}</button>
      <button onClick={onReset}>Reiniciar</button>
      <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        Velocidad (ms):
        <input
          type="number"
          min={100}
          max={3000}
          value={speedMs}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          style={{ width: 80 }}
        />
      </label>
    </div>
  );
}
