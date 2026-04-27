import { useState, useEffect, useCallback } from 'react';
import type { GameState, StrategyId, Team } from '../types';
import { resolveTurn } from '../engine/resolveTurn';
import { createInitialState } from '../engine/initialState';

interface UseGameLoopOptions {
  initialState: GameState;
  speedMs: number;
  paused: boolean;
}

interface UseGameLoopApi {
  state: GameState;
  reset: (next?: GameState) => void;
  setStrategy: (team: Team, id: StrategyId) => void;
}

export function useGameLoop({ initialState, speedMs, paused }: UseGameLoopOptions): UseGameLoopApi {
  const [state, setState] = useState<GameState>(initialState);

  useEffect(() => {
    if (paused || state.winner !== null) return;

    const id = setTimeout(() => {
      // Functional updater ensures we always resolve from the latest committed state.
      setState(prev => resolveTurn(prev));
    }, speedMs);

    return () => clearTimeout(id);
  }, [state, speedMs, paused]);

  const reset = useCallback((next?: GameState) => {
    setState(prev => next ?? createInitialState(prev.strategies.A, prev.strategies.B));
  }, []);

  const setStrategy = useCallback((team: Team, id: StrategyId) => {
    setState(prev => ({
      ...prev,
      strategies: { ...prev.strategies, [team]: id },
    }));
  }, []);

  return { state, reset, setStrategy };
}
