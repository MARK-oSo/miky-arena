import { useState } from 'react';
import type { StrategyId } from './types';
import { createInitialState } from './engine/initialState';
import { STRATEGIES } from './strategies';
import { useGameLoop } from './hooks/useGameLoop';
import Board from './components/Board';
import GameControls from './components/GameControls';
import GameStatus from './components/GameStatus';
import StrategySelector from './components/StrategySelector';
import './App.css';

const AVAILABLE = Object.keys(STRATEGIES) as StrategyId[];

export default function App() {
  const [paused, setPaused] = useState(false);
  const [speedMs, setSpeedMs] = useState(600);

  const { state, reset, setStrategy } = useGameLoop({
    initialState: createInitialState('aggressive', 'defensive'),
    speedMs,
    paused,
  });

  return (
    <div className="app">
      <h1>miky-arena</h1>
      <GameStatus state={state} />
      <Board state={state} />
      <div className="controls">
        <StrategySelector
          team="A"
          current={state.strategies.A}
          available={AVAILABLE}
          onChange={setStrategy}
          disabled={state.winner !== null}
        />
        <StrategySelector
          team="B"
          current={state.strategies.B}
          available={AVAILABLE}
          onChange={setStrategy}
          disabled={state.winner !== null}
        />
        <GameControls
          paused={paused}
          onTogglePause={() => setPaused(p => !p)}
          onReset={() => reset()}
          speedMs={speedMs}
          onSpeedChange={setSpeedMs}
        />
      </div>
    </div>
  );
}
