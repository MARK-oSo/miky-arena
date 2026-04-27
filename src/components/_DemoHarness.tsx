import { useState } from 'react';
import type { StrategyId, Team } from '../types';
import { createInitialState } from '../engine/initialState';
import Board from './Board';
import GameControls from './GameControls';
import GameStatus from './GameStatus';
import StrategySelector from './StrategySelector';

const AVAILABLE: StrategyId[] = ['aggressive', 'defensive'];

export default function DemoHarness() {
  const [stratA, setStratA] = useState<StrategyId>('aggressive');
  const [stratB, setStratB] = useState<StrategyId>('defensive');
  const [speedMs, setSpeedMs] = useState(600);
  const [paused, setPaused] = useState(true);

  const state = createInitialState(stratA, stratB);

  function handleStrategy(team: Team, id: StrategyId) {
    if (team === 'A') setStratA(id);
    else setStratB(id);
  }

  return (
    <div style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h1 style={{ marginBottom: 16 }}>Miky Arena</h1>
      <GameStatus state={state} />
      <Board state={state} />
      <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
        <StrategySelector team="A" current={stratA} available={AVAILABLE} onChange={handleStrategy} />
        <StrategySelector team="B" current={stratB} available={AVAILABLE} onChange={handleStrategy} />
      </div>
      <div style={{ marginTop: 12 }}>
        <GameControls
          paused={paused}
          onTogglePause={() => setPaused(p => !p)}
          onReset={() => {}}
          speedMs={speedMs}
          onSpeedChange={setSpeedMs}
        />
      </div>
    </div>
  );
}
