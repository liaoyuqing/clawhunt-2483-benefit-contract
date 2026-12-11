import type { ContractSummary } from '../lib/types';
import { daysUntil } from '../lib/dates';

interface Props {
  contract: ContractSummary;
  today: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function RenewalDialog({ contract, today, onCancel, onConfirm }: Props) {
  const remaining = daysUntil(contract.endDate, today);
  return (
    <div className="modal-mask" role="presentation">
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="renewal-title"
        data-testid="renewal-dialog"
      >
        <h3 className="modal-title" id="renewal-title">发起续约提醒</h3>
        <p className="modal-text">
          将为该会员生成一条续约 SOP 待办，指派给会员运营组，并由运营在到期前联系会员确认续约意向。
        </p>
        <dl className="modal-kv">
          <div><dt>合同编号</dt><dd className="mono">{contract.code}</dd></div>
          <div><dt>到期日期</dt><dd>{contract.endDate}</dd></div>
          <div><dt>剩余天数</dt><dd>{remaining} 天</dd></div>
          <div><dt>待办负责人</dt><dd>会员运营组</dd></div>
        </dl>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" data-testid="renewal-cancel" onClick={onCancel}>
            取消
          </button>
          <button type="button" className="btn btn-primary" data-testid="renewal-confirm" onClick={onConfirm} autoFocus>
            确认发起
          </button>
        </div>
      </div>
    </div>
  );
}
