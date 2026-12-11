import type { EntitlementKey } from './types';

export interface AdjustDraft {
  key: EntitlementKey | '';
  delta: string;
  reason: string;
}

export interface FieldErrors {
  key?: string;
  delta?: string;
  reason?: string;
}

export const MAX_DELTA = 200;
export const MIN_REASON = 10;
export const MAX_REASON = 200;

export function validateAdjust(draft: AdjustDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (!draft.key) {
    errors.key = '请选择调整项';
  }
  const deltaRaw = draft.delta.trim();
  if (deltaRaw === '') {
    errors.delta = '请填写调整数量';
  } else if (!/^-?\d+$/.test(deltaRaw)) {
    errors.delta = '调整数量必须是整数';
  } else {
    const delta = Number(deltaRaw);
    if (delta === 0) {
      errors.delta = '调整数量不能为 0';
    } else if (Math.abs(delta) > MAX_DELTA) {
      errors.delta = '单次调整数量不能超过 ' + MAX_DELTA;
    }
  }
  const reason = draft.reason.trim();
  if (reason === '') {
    errors.reason = '请填写调整原因';
  } else if (reason.length < MIN_REASON) {
    errors.reason = '调整原因至少 ' + MIN_REASON + ' 个字';
  } else if (reason.length > MAX_REASON) {
    errors.reason = '调整原因不能超过 ' + MAX_REASON + ' 个字';
  }
  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
