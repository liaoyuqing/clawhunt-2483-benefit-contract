import { describe, expect, it } from 'vitest';
import { hasOverQuota, usageView } from './entitlements';
import type { EntitlementLine } from './types';

const meeting: EntitlementLine = { key: 'meeting_room', label: '会议室小时数', unit: '小时', total: 40, used: 46 };
const visitor: EntitlementLine = { key: 'visitor', label: '访客次数', unit: '次', total: 200, used: 128 };
const event: EntitlementLine = { key: 'event_seat', label: '活动名额', unit: '个', total: 12, used: 7 };

describe('usageView', () => {
  it('flags an over-quota line with the surplus amount', () => {
    const view = usageView(meeting);
    expect(view.level).toBe('over');
    expect(view.over).toBe(6);
    expect(view.percent).toBe(100);
    expect(view.remainingText).toBe('已超额 6');
  });

  it('keeps a normal line at its remaining amount', () => {
    const view = usageView(visitor);
    expect(view.level).toBe('normal');
    expect(view.remaining).toBe(72);
    expect(view.remainingText).toBe('72');
    expect(view.percent).toBe(64);
  });

  it('marks a line at 80 percent or more as near the limit', () => {
    const nearLine: EntitlementLine = { key: 'event_seat', label: '活动名额', unit: '个', total: 10, used: 9 };
    expect(usageView(nearLine).level).toBe('near');
    expect(usageView(event).level).toBe('normal');
  });

  it('detects whether any line is over quota', () => {
    expect(hasOverQuota([visitor, event])).toBe(false);
    expect(hasOverQuota([visitor, meeting])).toBe(true);
  });
});
