import type { Team, StrategyId } from '../types';

interface StrategySelectorProps {
  team: Team;
  current: StrategyId;
  available: StrategyId[];
  onChange: (team: Team, id: StrategyId) => void;
  disabled?: boolean;
}

export default function StrategySelector({ team, current, available, onChange, disabled }: StrategySelectorProps) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span>Team {team}</span>
      <select
        value={current}
        onChange={(e) => onChange(team, e.target.value as StrategyId)}
        disabled={disabled}
      >
        {available.map((id) => (
          <option key={id} value={id}>{id}</option>
        ))}
      </select>
    </label>
  );
}
