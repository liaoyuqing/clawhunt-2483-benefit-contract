export type EntitlementKey = 'meeting_room' | 'event_seat' | 'matchmaking' | 'visitor';

export type PaymentCycle = '按月' | '按季' | '按半年';

export interface ContractSummary {
  code: string;
  space: string;
  startDate: string;
  endDate: string;
  monthlyRentCents: number;
  paymentCycle: PaymentCycle;
}

export interface EntitlementLine {
  key: EntitlementKey;
  label: string;
  unit: string;
  total: number;
  used: number;
}

export interface UsageRecord {
  id: string;
  date: string;
  key: EntitlementKey;
  amount: number;
  docNo: string;
}

export interface SopTodo {
  id: string;
  title: string;
  createdAt: string;
  assignee: string;
  dueDate: string;
  status: '待处理';
}

export interface AdjustmentRequest {
  id: string;
  key: EntitlementKey;
  label: string;
  delta: number;
  reason: string;
  submittedAt: string;
  status: '待审批';
}

export type CardLevel = 'normal' | 'warning' | 'danger' | 'expired';

export type PanelState = 'ready' | 'loading' | 'error' | 'empty_contract' | 'no_entitlement';

export type ScenarioId =
  | 'normal'
  | 'warning90'
  | 'warning30'
  | 'noContract'
  | 'noEntitlement'
  | 'loading'
  | 'error';

