import type {
  ContractSummary,
  EntitlementLine,
  ScenarioId,
  UsageRecord,
} from '../lib/types';
import { addDays } from '../lib/dates';

export interface ScenarioView {
  contract: ContractSummary | null;
  entitlements: EntitlementLine[] | null;
  usage: UsageRecord[];
  history: ContractSummary[];
}

export interface ScenarioMeta {
  id: ScenarioId;
  label: string;
  hint: string;
}

export const SCENARIOS: ScenarioMeta[] = [
  { id: 'normal', label: '正常合同', hint: '剩余天数大于 90 天，摘要卡为常规样式' },
  { id: 'warning90', label: '90 天内到期', hint: '剩余 64 天，摘要卡橙色提醒' },
  { id: 'warning30', label: '30 天内到期', hint: '剩余 18 天，摘要卡红色提醒' },
  { id: 'noContract', label: '无合同', hint: '意向会员空态，没有可展示的合同' },
  { id: 'noEntitlement', label: '权益未配置', hint: '合同存在，但权益尚未配置' },
  { id: 'loading', label: '加载中', hint: '数据请求进行中的骨架屏' },
  { id: 'error', label: '加载失败', hint: '接口报错与重试入口' },
];

export const MEMBER = {
  name: '青屿智造（样例数据）',
  code: 'MBR-DEMO-0007',
  level: '臻享会员',
  industry: '智能制造',
  contact: '演示联系人',
};

const ENTITLEMENT_TOTALS: Array<{
  key: EntitlementLine['key'];
  label: string;
  unit: string;
  total: number;
  used: number;
}> = [
  { key: 'meeting_room', label: '会议室小时数', unit: '小时', total: 40, used: 46 },
  { key: 'event_seat', label: '活动名额', unit: '个', total: 12, used: 7 },
  { key: 'matchmaking', label: '资源对接次数', unit: '次', total: 8, used: 6 },
  { key: 'visitor', label: '访客次数', unit: '次', total: 200, used: 128 },
];

function entitlementLines(): EntitlementLine[] {
  return ENTITLEMENT_TOTALS.map((item) => ({ ...item }));
}

function contractFor(daysLeft: number, today: string): ContractSummary {
  return {
    code: 'HT-DEMO-0001',
    space: '云栖厅 · 12 层 1208',
    startDate: addDays(today, -365 + daysLeft),
    endDate: addDays(today, daysLeft),
    monthlyRentCents: 960_000,
    paymentCycle: '按季',
  };
}

function usageRecords(today: string): UsageRecord[] {
  return [
    { id: 'U-01', date: addDays(today, -2), key: 'meeting_room', amount: 6, docNo: 'BK-DEMO-0041' },
    { id: 'U-02', date: addDays(today, -3), key: 'visitor', amount: 24, docNo: 'BK-DEMO-0040' },
    { id: 'U-03', date: addDays(today, -5), key: 'meeting_room', amount: 8, docNo: 'BK-DEMO-0039' },
    { id: 'U-04', date: addDays(today, -8), key: 'matchmaking', amount: 2, docNo: 'BK-DEMO-0036' },
    { id: 'U-05', date: addDays(today, -11), key: 'event_seat', amount: 4, docNo: 'BK-DEMO-0034' },
    { id: 'U-06', date: addDays(today, -13), key: 'meeting_room', amount: 12, docNo: 'BK-DEMO-0032' },
    { id: 'U-07', date: addDays(today, -16), key: 'visitor', amount: 46, docNo: 'BK-DEMO-0030' },
    { id: 'U-08', date: addDays(today, -19), key: 'matchmaking', amount: 1, docNo: 'BK-DEMO-0028' },
    { id: 'U-09', date: addDays(today, -23), key: 'meeting_room', amount: 20, docNo: 'BK-DEMO-0025' },
    { id: 'U-10', date: addDays(today, -26), key: 'visitor', amount: 58, docNo: 'BK-DEMO-0023' },
  ];
}

function historyContracts(today: string): ContractSummary[] {
  return [
    {
      code: 'HT-DEMO-0000',
      space: '云栖厅 · 12 层 1208',
      startDate: addDays(today, -1095),
      endDate: addDays(today, -735),
      monthlyRentCents: 880_000,
      paymentCycle: '按季',
    },
    {
      code: 'HT-DEMO-0012',
      space: '云栖厅 · 12 层 1210',
      startDate: addDays(today, -735),
      endDate: addDays(today, -365),
      monthlyRentCents: 920_000,
      paymentCycle: '按半年',
    },
  ];
}

export function buildScenario(id: ScenarioId, today: string): ScenarioView {
  const base = {
    contract: contractFor(128, today),
    entitlements: entitlementLines(),
    usage: usageRecords(today),
    history: historyContracts(today),
  };
  switch (id) {
    case 'warning90':
      return { ...base, contract: contractFor(64, today) };
    case 'warning30':
      return { ...base, contract: contractFor(18, today) };
    case 'noContract':
      return { ...base, contract: null, entitlements: null, usage: [] };
    case 'noEntitlement':
      return { ...base, entitlements: null, usage: [] };
    default:
      return base;
  }
}
