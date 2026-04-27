import type { StrategyId } from '../types/game';
import type { Strategy } from './types';
import { aggressive } from './aggressive';
import { defensive } from './defensive';

export const STRATEGIES: Record<StrategyId, Strategy> = {
  aggressive,
  defensive,
};

export function getStrategy(id: StrategyId): Strategy {
  return STRATEGIES[id];
}
