import { describe, expect, it } from 'vitest';
import { hasErrors, validateAdjust } from './validation';

const valid = { key: 'meeting_room' as const, delta: '10', reason: '季度活动增加会议室预留' };

describe('validateAdjust', () => {
  it('accepts a complete draft', () => {
    expect(validateAdjust(valid)).toEqual({});
    expect(hasErrors(validateAdjust(valid))).toBe(false);
  });

  it('requires every field', () => {
    const errors = validateAdjust({ key: '', delta: '', reason: '' });
    expect(errors.key).toBe('请选择调整项');
    expect(errors.delta).toBe('请填写调整数量');
    expect(errors.reason).toBe('请填写调整原因');
  });

  it('rejects a non integer delta and a zero delta', () => {
    expect(validateAdjust({ ...valid, delta: '2.5' }).delta).toBe('调整数量必须是整数');
    expect(validateAdjust({ ...valid, delta: '0' }).delta).toBe('调整数量不能为 0');
  });

  it('caps a single adjustment at 200', () => {
    expect(validateAdjust({ ...valid, delta: '201' }).delta).toBe('单次调整数量不能超过 200');
    expect(validateAdjust({ ...valid, delta: '-200' }).delta).toBeUndefined();
  });

  it('requires a reason of at least 10 characters', () => {
    expect(validateAdjust({ ...valid, reason: '太短' }).reason).toBe('调整原因至少 10 个字');
  });

  it('limits the reason to 200 characters', () => {
    expect(validateAdjust({ ...valid, reason: '备'.repeat(201) }).reason).toBe('调整原因不能超过 200 个字');
  });
});
