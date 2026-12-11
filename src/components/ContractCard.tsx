import type { CardLevel, ContractSummary } from '../lib/types';
import { cardLevelBadge, cardLevelLabel, daysUntil } from '../lib/dates';
import { formatYuan } from '../lib/money';

interface Props {
  contract: ContractSummary;
  today: string;
  level: CardLevel;
  renewalExists: boolean;
  onRenew: () => void;
}

export default function ContractCard({ contract, today, level, renewalExists, onRenew }: Props) {
  const remaining = daysUntil(contract.endDate, today);
  return (
    <section className={'card contract-card level-' + level} data-testid="contract-card" data-level={level}>
      <header className="card-head">
        <div>
          <h2 className="card-title">当前合同</h2>
          <p className="card-sub">合同数据来自会员中台合同主表，金额以元展示、库内以分存储</p>
        </div>
        <span className={'level-badge level-badge--' + level} data-testid="contract-badge">
          {cardLevelBadge(level)}
        </span>
      </header>

      <dl className="kv-grid">
        <div className="kv">
          <dt>合同编号</dt>
          <dd data-testid="contract-code">{contract.code}</dd>
        </div>
        <div className="kv">
          <dt>租赁空间</dt>
          <dd>{contract.space}</dd>
        </div>
        <div className="kv">
          <dt>起止日期</dt>
          <dd>{contract.startDate} 至 {contract.endDate}</dd>
        </div>
        <div className="kv">
          <dt>月租金额</dt>
          <dd className="kv-strong" data-testid="contract-rent">{formatYuan(contract.monthlyRentCents)}</dd>
        </div>
        <div className="kv">
          <dt>付款周期</dt>
          <dd>{contract.paymentCycle}</dd>
        </div>
        <div className="kv">
          <dt>到期剩余天数</dt>
          <dd className={'kv-days level-text--' + level} data-testid="contract-days">
            <strong>{remaining}</strong> 天
          </dd>
        </div>
      </dl>

      {level !== 'normal' && (
        <p className={'contract-alert level-alert--' + level} role="status" data-testid="contract-alert">
          {cardLevelLabel(level)}：合同将在 {remaining} 天后到期，建议提前发起续约提醒并同步会员运营组。
        </p>
      )}

      <footer className="card-actions">
        <button
          type="button"
          className="btn btn-primary"
          data-testid="renewal-btn"
          disabled={renewalExists}
          onClick={onRenew}
        >
          {renewalExists ? '续约提醒已发起' : '发起续约提醒'}
        </button>
        <span className="action-hint">
          {renewalExists ? '本轮已生成续约 SOP 待办，可在右侧待办区查看' : '确认后会生成一条续约 SOP 待办并通知会员运营组'}
        </span>
      </footer>
    </section>
  );
}
