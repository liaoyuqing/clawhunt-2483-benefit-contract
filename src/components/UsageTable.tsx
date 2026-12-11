import { useMemo, useState } from 'react';
import type { EntitlementKey, EntitlementLine, UsageRecord } from '../lib/types';
import { usageView } from '../lib/entitlements';

interface Props {
  records: UsageRecord[];
  lines: EntitlementLine[];
}

export default function UsageTable({ records, lines }: Props) {
  const [filter, setFilter] = useState<EntitlementKey | 'all'>('all');
  const labelOf = (key: EntitlementKey) => lines.find((line) => line.key === key)?.label ?? key;
  const unitOf = (key: EntitlementKey) => lines.find((line) => line.key === key)?.unit ?? '';
  const rows = useMemo(
    () => (filter === 'all' ? records : records.filter((record) => record.key === filter)),
    [filter, records],
  );
  const overLine = lines.find((line) => usageView(line).over > 0);

  return (
    <section className="card" data-testid="usage-section">
      <header className="card-head">
        <div>
          <h2 className="card-title">权益使用明细</h2>
          <p className="card-sub">按日期倒序展示扣减流水，关联单据可追溯到具体预订单</p>
        </div>
        <label className="filter">
          <span>权益项</span>
          <select
            data-testid="usage-filter"
            value={filter}
            onChange={(event) => setFilter(event.target.value as EntitlementKey | 'all')}
          >
            <option value="all">全部</option>
            {lines.map((line) => (
              <option key={line.key} value={line.key}>{line.label}</option>
            ))}
          </select>
        </label>
      </header>

      {overLine && filter === overLine.key && (
        <p className="inline-note" data-testid="usage-over-note">
          {overLine.label}已超出总额 {usageView(overLine).over} {overLine.unit}，超出的用量按合同附件计费规则单独结算。
        </p>
      )}

      <table className="table" data-testid="usage-table">
        <thead>
          <tr>
            <th scope="col">日期</th>
            <th scope="col">权益项</th>
            <th scope="col">消耗量</th>
            <th scope="col">关联单据编号</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((record) => (
            <tr key={record.id} data-testid="usage-row" data-key={record.key}>
              <td>{record.date}</td>
              <td>{labelOf(record.key)}</td>
              <td>{record.amount} {unitOf(record.key)}</td>
              <td className="mono">{record.docNo}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="table-foot">共 {rows.length} 条明细</p>
    </section>
  );
}
