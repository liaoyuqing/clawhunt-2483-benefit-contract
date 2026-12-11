import type { EntitlementLine } from '../lib/types';
import { usageView } from '../lib/entitlements';

interface Props {
  lines: EntitlementLine[];
  onAdjust: () => void;
}

export default function EntitlementTable({ lines, onAdjust }: Props) {
  return (
    <section className="card" data-testid="entitlement-section">
      <header className="card-head">
        <div>
          <h2 className="card-title">会员权益用量</h2>
          <p className="card-sub">当前合同周期内的权益总额、已用与剩余；用超后按超额数量展示</p>
        </div>
        <button type="button" className="btn btn-ghost" data-testid="adjust-btn" onClick={onAdjust}>
          申请调整权益
        </button>
      </header>

      <table className="table" data-testid="entitlement-table">
        <thead>
          <tr>
            <th scope="col">权益项</th>
            <th scope="col">总额</th>
            <th scope="col">已用</th>
            <th scope="col">剩余</th>
            <th scope="col">使用进度</th>
            <th scope="col">状态</th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => {
            const view = usageView(line);
            return (
              <tr key={line.key} data-testid={'ent-row-' + line.key} data-level={view.level}>
                <th scope="row">
                  <span className="ent-label">{line.label}</span>
                  <span className="ent-unit">单位：{line.unit}</span>
                </th>
                <td data-testid={'ent-total-' + line.key}>{line.total}</td>
                <td data-testid={'ent-used-' + line.key}>{line.used}</td>
                <td
                  data-testid={'ent-remaining-' + line.key}
                  className={view.over > 0 ? 'text-danger' : ''}
                >
                  {view.remainingText}
                </td>
                <td>
                  <div className="progress" role="progressbar" aria-valuenow={view.percent} aria-valuemin={0} aria-valuemax={100}>
                    <span
                      className={'progress__bar progress__bar--' + view.level}
                      style={{ width: view.percent + '%' }}
                    />
                  </div>
                  <span className="progress-text">{view.percent}%</span>
                </td>
                <td>
                  {view.over > 0 ? (
                    <span className="tag tag-danger" data-testid={'ent-over-' + line.key}>
                      已超额 {view.over} {line.unit}
                    </span>
                  ) : (
                    <span className="tag tag-ok">使用中</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </section>
  );
}
