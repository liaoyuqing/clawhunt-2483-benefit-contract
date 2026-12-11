import type { AdjustmentRequest, ContractSummary, SopTodo } from './types';
import { addDays, nowStamp } from './dates';
import type { AdjustDraft } from './validation';

function seq(existing: number): string {
  return String(existing + 1).padStart(4, '0');
}

/** Every renewal reminder becomes exactly one SOP todo item. */
export function buildRenewalTodo(
  contract: ContractSummary,
  existing: SopTodo[],
  today: string,
  stamp: string = nowStamp(),
): SopTodo {
  return {
    id: 'SOP-DEMO-' + seq(existing.length),
    title: '续约提醒 · ' + contract.code + ' · ' + contract.space,
    createdAt: stamp,
    assignee: '会员运营组',
    dueDate: addDays(today, 3),
    status: '待处理',
  };
}

export function hasRenewalTodo(contract: ContractSummary, todos: SopTodo[]): boolean {
  return todos.some((todo) => todo.title.includes(contract.code));
}

export function findPendingRequest(
  key: string,
  requests: AdjustmentRequest[],
): AdjustmentRequest | undefined {
  return requests.find((request) => request.key === key && request.status === '待审批');
}

export function buildAdjustRequest(
  draft: AdjustDraft,
  label: string,
  existing: AdjustmentRequest[],
  stamp: string = nowStamp(),
): AdjustmentRequest {
  return {
    id: 'AJ-DEMO-' + seq(existing.length),
    key: draft.key as AdjustmentRequest['key'],
    label,
    delta: Number(draft.delta.trim()),
    reason: draft.reason.trim(),
    submittedAt: stamp,
    status: '待审批',
  };
}
