import { describe, expect, it } from 'vitest';
import { buildAdjustRequest, buildRenewalTodo, findPendingRequest, hasRenewalTodo } from './records';
import type { AdjustmentRequest, ContractSummary } from './types';

const contract: ContractSummary = {
  code: 'HT-DEMO-0001',
  space: '云栖厅 · 12 层 1208',
  startDate: '2025-12-11',
  endDate: '2026-12-31',
  monthlyRentCents: 960_000,
  paymentCycle: '按季',
};

describe('buildRenewalTodo', () => {
  it('creates a sequentially numbered SOP todo for the contract', () => {
    const first = buildRenewalTodo(contract, [], '2026-12-11', '2026-12-11 11:00');
    expect(first.id).toBe('SOP-DEMO-0001');
    expect(first.title).toContain('HT-DEMO-0001');
    expect(first.status).toBe('待处理');
    expect(first.dueDate).toBe('2026-12-14');

    const second = buildRenewalTodo(contract, [first], '2026-12-11', '2026-12-11 11:05');
    expect(second.id).toBe('SOP-DEMO-0002');
  });

  it('detects an existing renewal todo for the same contract', () => {
    const todo = buildRenewalTodo(contract, [], '2026-12-11', '2026-12-11 11:00');
    expect(hasRenewalTodo(contract, [todo])).toBe(true);
    expect(hasRenewalTodo({ ...contract, code: 'HT-DEMO-9999' }, [todo])).toBe(false);
  });
});

describe('buildAdjustRequest', () => {
  it('creates a pending request from a validated draft', () => {
    const request = buildAdjustRequest(
      { key: 'meeting_room', delta: '10', reason: '季度活动增加会议室预留' },
      '会议室小时数',
      [],
      '2026-12-11 11:10',
    );
    expect(request.id).toBe('AJ-DEMO-0001');
    expect(request.delta).toBe(10);
    expect(request.status).toBe('待审批');
  });

  it('finds a pending duplicate only for the same entitlement key', () => {
    const request = buildAdjustRequest(
      { key: 'meeting_room', delta: '10', reason: '季度活动增加会议室预留' },
      '会议室小时数',
      [],
      '2026-12-11 11:10',
    );
    const list: AdjustmentRequest[] = [request];
    expect(findPendingRequest('meeting_room', list)?.id).toBe('AJ-DEMO-0001');
    expect(findPendingRequest('visitor', list)).toBeUndefined();
  });
});
