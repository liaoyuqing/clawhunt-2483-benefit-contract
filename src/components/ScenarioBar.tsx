import type { ScenarioId } from '../lib/types';
import { SCENARIOS } from '../data/mock';

interface Props {
  current: ScenarioId;
  onSelect: (id: ScenarioId) => void;
  onReset: () => void;
}

export default function ScenarioBar({ current, onSelect, onReset }: Props) {
  return (
    <div className="scenario-bar" data-testid="scenario-bar">
      <span className="scenario-bar__label">演示状态切换</span>
      <div className="scenario-bar__items">
        {SCENARIOS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={'scenario-btn' + (current === item.id ? ' is-active' : '')}
            data-testid={'scenario-btn-' + item.id}
            aria-pressed={current === item.id}
            title={item.hint}
            onClick={() => onSelect(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <button type="button" className="scenario-reset" data-testid="reset-demo" onClick={onReset}>
        重置演示数据
      </button>
    </div>
  );
}
