import { useState } from 'react';
import type { ContractSummary } from '../lib/types';
import { formatYuan } from '../lib/money';

interface Props {
  contracts: ContractSummary[];
}

export default function HistoryContracts({ contracts }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <section className="card" data-testid="history-section">
      <button
        type="button"
        className="collapse-head"
        data-testid="history-toggle"
        aria-expanded={open}
        aria-controls="history-panel"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="card-title">历史合同（{contracts.length}）</span>
        <span className={'caret' + (open ? ' is-open' : '')} aria-hidden="true">▾</span>
        <span className="collapse-hint">{open ? '收起' : '展开'}</span>
      </button>
      {open && (
        <table className="table" id="history-panel" data-testid="history-panel">
          <thead>
            <tr>
              <th scope="col">合同编号</th>
              <th scope="col">租赁空间</th>
              <th scope="col">起止日期</th>
              <th scope="col">月租金额</th>
              <th scope="col">付款周期</th>
              <th scope="col">状态</th>
            </tr>
          </thead>
          <tbody>
            {contracts.map((contract) => (
              <tr key={contract.code} data-testid="history-row">
                <td className="mono">{contract.code}</td>
                <td>{contract.space}</td>
                <td>{contract.startDate} 至 {contract.endDate}</td>
                <td>{formatYuan(contract.monthlyRentCents)}</td>
                <td>{contract.paymentCycle}</td>
                <td><span className="tag">已结束</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
