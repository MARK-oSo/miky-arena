import type { Unit as UnitModel } from '../types';

interface UnitProps {
  unit: UnitModel;
}

const TEAM_COLOR: Record<string, string> = {
  A: '#3b82f6',
  B: '#ef4444',
};

export default function Unit({ unit }: UnitProps) {
  if (unit.hp === 0) return null;

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        borderRadius: '50%',
        backgroundColor: TEAM_COLOR[unit.owner],
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#fff',
        fontSize: '11px',
        fontWeight: 'bold',
        boxSizing: 'border-box',
        userSelect: 'none',
      }}
    >
      <span>{unit.id}</span>
      <span style={{ fontSize: '9px' }}>{unit.hp}/{unit.maxHp}</span>
    </div>
  );
}
