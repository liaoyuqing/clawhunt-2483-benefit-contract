import { useState, type FormEvent } from 'react';
import type { AdjustmentRequest, EntitlementKey, EntitlementLine } from '../lib/types';
import { hasErrors, validateAdjust, type AdjustDraft, type FieldErrors } from '../lib/validation';
import { findPendingRequest } from '../lib/records';

interface Props {
  lines: EntitlementLine[];
  requests: AdjustmentRequest[];
  onCancel: () => void;
  onSubmit: (draft: AdjustDraft, label: string) => void;
}

const EMPTY: AdjustDraft = { key: '', delta: '', reason: '' };

export default function AdjustDialog({ lines, requests, onCancel, onSubmit }: Props) {
  const [draft, setDraft] = useState<AdjustDraft>(EMPTY);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [duplicate, setDuplicate] = useState<string>('');

  const current = lines.find((line) => line.key === draft.key);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const nextErrors = validateAdjust(draft);
    if (draft.key) {
      const pending = findPendingRequest(draft.key, requests);
      if (pending) {
        setDuplicate('该权益项已有待审批申请 ' + pending.id + '，请等待审批完成后再提交');
      } else {
        setDuplicate('');
      }
    } else {
      setDuplicate('');
    }
    setErrors(nextErrors);
    if (hasErrors(nextErrors) || (draft.key && findPendingRequest(draft.key, requests))) {
      return;
    }
    onSubmit(draft, current ? current.label : String(draft.key));
  }

  return (
    <div className="modal-mask" role="presentation">
      <form
        className="modal modal--wide"
        role="dialog"
        aria-modal="true"
        aria-labelledby="adjust-title"
        data-testid="adjust-dialog"
        onSubmit={handleSubmit}
        noValidate
      >
        <h3 className="modal-title" id="adjust-title">申请调整权益</h3>
        <p className="modal-text">提交后进入「待审批」，由运营负责人在权益配置台审批，审批结果会回写本页。</p>

        <label className="field">
          <span>调整项</span>
          <select
            data-testid="adjust-key"
            autoFocus
            value={draft.key}
            onChange={(event) => {
              setDraft({ ...draft, key: event.target.value as EntitlementKey | '' });
              setErrors({ ...errors, key: undefined });
              setDuplicate('');
            }}
          >
            <option value="">请选择</option>
            {lines.map((line) => (
              <option key={line.key} value={line.key}>
                {line.label}（总额 {line.total} {line.unit}，已用 {line.used}）
              </option>
            ))}
          </select>
          {errors.key && <span className="field-error" role="alert" data-testid="error-key">{errors.key}</span>}
        </label>

        <label className="field">
          <span>调整数量</span>
          <input
            type="text"
            inputMode="numeric"
            data-testid="adjust-delta"
            value={draft.delta}
            placeholder="正数为增加，负数为减少"
            onChange={(event) => {
              setDraft({ ...draft, delta: event.target.value });
              setErrors({ ...errors, delta: undefined });
            }}
          />
          <span className="field-hint">整数，单次绝对值不超过 200</span>
          {errors.delta && <span className="field-error" role="alert" data-testid="error-delta">{errors.delta}</span>}
        </label>

        <label className="field">
          <span>调整原因</span>
          <textarea
            data-testid="adjust-reason"
            rows={3}
            value={draft.reason}
            onChange={(event) => {
              setDraft({ ...draft, reason: event.target.value });
              setErrors({ ...errors, reason: undefined });
            }}
          />
          <span className="field-hint">10 到 200 字，提交后由审批人查看（{draft.reason.trim().length} 字）</span>
          {errors.reason && <span className="field-error" role="alert" data-testid="error-reason">{errors.reason}</span>}
        </label>

        {duplicate && (
          <p className="field-error" role="alert" data-testid="error-duplicate">{duplicate}</p>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" data-testid="adjust-cancel" onClick={onCancel}>
            取消
          </button>
          <button type="submit" className="btn btn-primary" data-testid="adjust-submit">
            提交申请
          </button>
        </div>
      </form>
    </div>
  );
}
