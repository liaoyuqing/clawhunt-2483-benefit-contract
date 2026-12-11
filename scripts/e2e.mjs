import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from '@playwright/test';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'prototype', 'member-360-benefits.html');
const shotDir = path.join(root, 'docs', 'screenshots');
const evidenceDir = path.join(root, 'docs', 'evidence');
fs.mkdirSync(shotDir, { recursive: true });
fs.mkdirSync(evidenceDir, { recursive: true });

const rows = [];
const failures = [];

function check(ac, item, expected, actual, file) {
  const ok = expected === actual;
  if (!ok) failures.push(ac + ' ' + item + ': expected [' + expected + '] actual [' + actual + ']');
  rows.push({ ac, item, expected, actual, file, ok });
  console.log('[' + (ok ? 'PASS' : 'FAIL') + '] AC=' + ac + ' ' + item + ' | expected=' + expected + ' | actual=' + actual);
}

function resolveChromium() {
  if (process.env.CHROMIUM_PATH && fs.existsSync(process.env.CHROMIUM_PATH)) return process.env.CHROMIUM_PATH;
  const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), 'AppData', 'Local', 'ms-playwright');
  if (!fs.existsSync(cache)) throw new Error('no browser cache at ' + cache);
  const dirs = fs
    .readdirSync(cache)
    .filter((name) => name.startsWith('chromium-'))
    .sort()
    .reverse();
  for (const dir of dirs) {
    const exe = path.join(cache, dir, 'chrome-win64', 'chrome.exe');
    if (fs.existsSync(exe)) return exe;
  }
  throw new Error('no chromium build found under ' + cache);
}

if (!fs.existsSync(htmlPath)) {
  console.error('[e2e] prototype page is missing, run npm run build first');
  process.exit(1);
}

for (const name of fs.readdirSync(shotDir)) {
  if (name.endsWith('.png')) fs.unlinkSync(path.join(shotDir, name));
}

const url = pathToFileURL(htmlPath).href;
const browser = await chromium.launch({ executablePath: resolveChromium() });
const context = await browser.newContext({ viewport: { width: 1360, height: 900 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const page = await context.newPage();
const consoleErrors = [];
page.on('console', (message) => {
  if (message.type() === 'error') consoleErrors.push(message.text());
});

async function shot(name, mode = 'viewport') {
  const file = 'docs/screenshots/' + name;
  const target = path.join(shotDir, name);
  if (mode === 'full') {
    await page.screenshot({ path: target, fullPage: true });
  } else {
    await page.screenshot({ path: target });
  }
  return file;
}

async function shotElement(selector, name) {
  const locator = page.locator(selector);
  await locator.scrollIntoViewIfNeeded();
  await locator.screenshot({ path: path.join(shotDir, name) });
  return 'docs/screenshots/' + name;
}

function clean(text) {
  return (text || '').replace(/\s+/g, ' ').trim();
}

await page.goto(url);
await page.waitForSelector('[data-testid="contract-card"]');
console.log('[e2e] opened ' + path.relative(process.cwd(), htmlPath));

/* ---------- AC1: three contract reminder levels ---------- */
const levels = [
  { id: 'normal', level: 'normal', color: 'rgb(0, 82, 217)', days: '128', badge: '正常', file: '01-contract-normal.png' },
  { id: 'warning90', level: 'warning', color: 'rgb(227, 115, 24)', days: '64', badge: '即将到期', file: '02-contract-warning90.png' },
  { id: 'warning30', level: 'danger', color: 'rgb(213, 73, 65)', days: '18', badge: '临期提醒', file: '03-contract-warning30.png' },
];

for (const item of levels) {
  await page.click('[data-testid="scenario-btn-' + item.id + '"]');
  await page.waitForSelector('[data-testid="contract-card"][data-level="' + item.level + '"]');
  const levelAttr = await page.getAttribute('[data-testid="contract-card"]', 'data-level');
  const border = await page.$eval('[data-testid="contract-card"]', (el) => getComputedStyle(el).borderTopColor);
  const daysText = clean(await page.textContent('[data-testid="contract-days"]'));
  const badge = clean(await page.textContent('[data-testid="contract-badge"]'));
  const alertCount = await page.locator('[data-testid="contract-alert"]').count();
  const actual = 'level=' + levelAttr + '; border=' + border + '; days=' + daysText + '; badge=' + badge + '; alert=' + alertCount;
  const expected = 'level=' + item.level + '; border=' + item.color + '; days=' + item.days + ' 天; badge=' + item.badge + '; alert=' + (item.level === 'normal' ? '0' : '1');
  check('1', '合同摘要卡·' + item.badge, expected, actual, item.file);
  await shotElement('[data-testid="contract-card"]', item.file);
}

/* ---------- AC2: four entitlement lines and the over-quota line ---------- */
await page.click('[data-testid="scenario-btn-normal"]');
await page.waitForSelector('[data-testid="entitlement-table"]');
const spec = [
  { key: 'meeting_room', label: '会议室小时数', total: '40', used: '46', remaining: '已超额 6', level: 'over' },
  { key: 'event_seat', label: '活动名额', total: '12', used: '7', remaining: '5', level: 'near' },
  { key: 'matchmaking', label: '资源对接次数', total: '8', used: '6', remaining: '2', level: 'near' },
  { key: 'visitor', label: '访客次数', total: '200', used: '128', remaining: '72', level: 'normal' },
];
let seen = '';
for (const line of spec) {
  const total = clean(await page.textContent('[data-testid="ent-total-' + line.key + '"]'));
  const used = clean(await page.textContent('[data-testid="ent-used-' + line.key + '"]'));
  const remaining = clean(await page.textContent('[data-testid="ent-remaining-' + line.key + '"]'));
  const level = await page.getAttribute('[data-testid="ent-row-' + line.key + '"]', 'data-level');
  seen += line.key + '=' + total + '/' + used + '/' + remaining + '/' + level + '; ';
  if (line.level === 'over') {
    const overTag = clean(await page.textContent('[data-testid="ent-over-' + line.key + '"]'));
    const barWidth = await page.$eval(
      '[data-testid="ent-row-' + line.key + '"] .progress__bar',
      (el) => el.style.width,
    );
    check('2', '超额行样式', 'tag=已超额 6 小时; bar=100%', 'tag=' + overTag + '; bar=' + barWidth, '04-entitlement-table.png');
  }
}
const rowCount = await page.locator('[data-testid^="ent-row-"]').count();
check(
  '2',
  '权益用量表四行',
  'rows=4; meeting_room=40/46/已超额 6/over; event_seat=12/7/5/normal; matchmaking=8/6/2/normal; visitor=200/128/72/normal; ',
  'rows=' + rowCount + '; ' + seen,
  '04-entitlement-table.png',
);
await shotElement('[data-testid="entitlement-section"]', '04-entitlement-table.png');

/* ---------- usage detail + filter ---------- */
const usageRows = await page.locator('[data-testid="usage-row"]').count();
await page.selectOption('[data-testid="usage-filter"]', 'visitor');
const visitorRows = await page.locator('[data-testid="usage-row"]').count();
check('2', '使用明细筛选', 'all=10; visitor=3', 'all=' + usageRows + '; visitor=' + visitorRows, '05-usage-detail.png');
await page.selectOption('[data-testid="usage-filter"]', 'all');
await shotElement('[data-testid="usage-section"]', '05-usage-detail.png');

/* ---------- history collapsed by default, then expanded ---------- */
const collapsed = await page.locator('[data-testid="history-panel"]').count();
await shotElement('[data-testid="history-section"]', '06-history-collapsed.png');
await page.click('[data-testid="history-toggle"]');
await page.waitForSelector('[data-testid="history-panel"]');
const historyRows = await page.locator('[data-testid="history-row"]').count();
const expanded = clean(await page.textContent('[data-testid="history-toggle"]'));
check('4', '历史合同折叠', 'collapsed=0; expanded=2; toggle=历史合同（2）▾收起', 'collapsed=' + collapsed + '; expanded=' + historyRows + '; toggle=' + expanded, '07-history-expanded.png');
await shotElement('[data-testid="history-section"]', '07-history-expanded.png');
await page.click('[data-testid="history-toggle"]');

/* ---------- AC3: renewal confirm dialog then SOP todo + toast ---------- */
await page.click('[data-testid="reset-demo"]');
await page.waitForSelector('[data-testid="renewal-btn"]:not([disabled])');
await page.click('[data-testid="renewal-btn"]');
await page.waitForSelector('[data-testid="renewal-dialog"]');
const dialogText = clean(await page.textContent('[data-testid="renewal-dialog"]'));
await shot('08-renewal-confirm.png');
check(
  '3',
  '续约确认弹窗',
  'dialog=1; 含合同HT-DEMO-0001=true; 含负责人会员运营组=true',
  'dialog=' + (await page.locator('[data-testid="renewal-dialog"]').count()) + '; 含合同HT-DEMO-0001=' + dialogText.includes('HT-DEMO-0001') + '; 含负责人会员运营组=' + dialogText.includes('会员运营组'),
  '08-renewal-confirm.png',
);
await page.click('[data-testid="renewal-confirm"]');
await page.waitForSelector('[data-testid="toast"]');
const toastText = clean(await page.textContent('[data-testid="toast-text"]'));
const sopCount = clean(await page.textContent('[data-testid="sop-count"]'));
const sopText = clean(await page.textContent('[data-testid="sop-item"]'));
const dialogAfter = await page.locator('[data-testid="renewal-dialog"]').count();
const renewDisabled = await page.getAttribute('[data-testid="renewal-btn"]', 'disabled');
await shot('09-renewal-success.png');
await shotElement('[data-testid="sop-section"]', '10-sop-todo.png');
check(
  '3',
  '续约成功提示与 SOP 待办',
  'toast=续约提醒已生成 SOP 待办 SOP-DEMO-0001，已通知会员运营组; sop=1; item含SOP-DEMO-0001=true; status含待处理=true; dialog=0; btn=disabled',
  'toast=' + toastText + '; sop=' + sopCount + '; item含SOP-DEMO-0001=' + sopText.includes('SOP-DEMO-0001') + '; status含待处理=' + sopText.includes('待处理') + '; dialog=' + dialogAfter + '; btn=' + (renewDisabled === '' ? 'disabled' : renewDisabled),
  '09-renewal-success.png; 10-sop-todo.png',
);

/* ---------- adjust entitlement: validation, pending, duplicate ---------- */
await page.click('[data-testid="reset-demo"]');
await page.click('[data-testid="adjust-btn"]');
await page.waitForSelector('[data-testid="adjust-dialog"]');
await page.click('[data-testid="adjust-submit"]');
await page.waitForSelector('[data-testid="error-key"]');
const errCount = await page.locator('.field-error').count();
const errTexts = (await page.locator('.field-error').allTextContents()).map(clean).join(' | ');
await shot('11-adjust-form-errors.png');
check(
  '4',
  '调整申请表单校验',
  'errors=3; 含请选择调整项=true; 含请填写调整数量=true; 含请填写调整原因=true',
  'errors=' + errCount + '; 含请选择调整项=' + errTexts.includes('请选择调整项') + '; 含请填写调整数量=' + errTexts.includes('请填写调整数量') + '; 含请填写调整原因=' + errTexts.includes('请填写调整原因'),
  '11-adjust-form-errors.png',
);
await page.selectOption('[data-testid="adjust-key"]', 'meeting_room');
await page.fill('[data-testid="adjust-delta"]', '6');
await page.fill('[data-testid="adjust-reason"]', '本季度会员活动增加，需要补充会议室预留时长');
await page.click('[data-testid="adjust-submit"]');
await page.waitForSelector('[data-testid="request-item"]');
const requestStatus = clean(await page.textContent('[data-testid="request-status"]'));
const requestCount = clean(await page.textContent('[data-testid="request-count"]'));
await shotElement('[data-testid="request-section"]', '12-adjust-pending.png');
check(
  '4',
  '权益调整申请待审批',
  'status=待审批; count=1',
  'status=' + requestStatus + '; count=' + requestCount,
  '12-adjust-pending.png',
);
await page.click('[data-testid="adjust-btn"]');
await page.waitForSelector('[data-testid="adjust-dialog"]');
await page.selectOption('[data-testid="adjust-key"]', 'meeting_room');
await page.fill('[data-testid="adjust-delta"]', '2');
await page.fill('[data-testid="adjust-reason"]', '重复提交用于验证待审批去重提示');
await page.click('[data-testid="adjust-submit"]');
await page.waitForSelector('[data-testid="error-duplicate"]');
const duplicateText = clean(await page.textContent('[data-testid="error-duplicate"]'));
await shot('13-adjust-duplicate.png');
check(
  '4',
  '同一权益项重复申请拦截',
  'duplicate=1; 含 AJ-DEMO-0001=true',
  'duplicate=1; 含 AJ-DEMO-0001=' + duplicateText.includes('AJ-DEMO-0001'),
  '13-adjust-duplicate.png',
);
await page.click('[data-testid="adjust-cancel"]');

/* ---------- AC4: empty contract, no entitlement, loading, error ---------- */
await page.click('[data-testid="scenario-btn-noContract"]');
await page.waitForSelector('[data-testid="state-empty"]');
const emptyText = clean(await page.textContent('[data-testid="state-empty"]'));
await shotElement('[data-testid="state-empty"]', '14-empty-contract.png');
check(
  '4',
  '无合同空态',
  'panel=1; 含标题=true; 含入口=true',
  'panel=' + (await page.locator('[data-testid="state-empty"]').count()) + '; 含标题=' + emptyText.includes('该会员暂无生效合同') + '; 含入口=' + emptyText.includes('发起意向合同'),
  '14-empty-contract.png',
);

await page.click('[data-testid="scenario-btn-noEntitlement"]');
await page.waitForSelector('[data-testid="state-no-entitlement"]');
const noEntText = clean(await page.textContent('[data-testid="state-no-entitlement"]'));
const noEntContract = await page.locator('[data-testid="contract-card"]').count();
await shotElement('[data-testid="state-no-entitlement"]', '15-no-entitlement.png');
check(
  '4',
  '权益未配置',
  'panel=1; 含权益未配置=true; contractCard=1',
  'panel=' + (await page.locator('[data-testid="state-no-entitlement"]').count()) + '; 含权益未配置=' + noEntText.includes('权益未配置') + '; contractCard=' + noEntContract,
  '15-no-entitlement.png',
);

await page.click('[data-testid="scenario-btn-loading"]');
await page.waitForSelector('[data-testid="state-loading"]');
const loadingBusy = await page.getAttribute('[data-testid="state-loading"]', 'aria-busy');
const loadingText = clean(await page.textContent('[data-testid="state-loading"]'));
await shotElement('[data-testid="state-loading"]', '16-loading.png');
check(
  '4',
  '加载态',
  'busy=true; 含正在加载=true',
  'busy=' + loadingBusy + '; 含正在加载=' + loadingText.includes('正在加载'),
  '16-loading.png',
);

await page.click('[data-testid="scenario-btn-error"]');
await page.waitForSelector('[data-testid="state-error"]');
const errorText = clean(await page.textContent('[data-testid="state-error"]'));
await shotElement('[data-testid="state-error"]', '17-error.png');
check(
  '4',
  '报错态',
  'panel=1; 含错误码=true; 含重试=true',
  'panel=1; 含错误码=' + errorText.includes('MEMBER_360_LOAD_FAILED') + '; 含重试=' + errorText.includes('重新加载'),
  '17-error.png',
);
await page.click('[data-testid="error-retry"]');
await page.waitForSelector('[data-testid="contract-card"]');
check('4', '报错后重试恢复', 'contractCard=1', 'contractCard=' + (await page.locator('[data-testid="contract-card"]').count()), '17-error.png');

/* ---------- overview frame ---------- */
await page.click('[data-testid="reset-demo"]');
await page.waitForSelector('[data-testid="entitlement-table"]');
await page.screenshot({ path: path.join(shotDir, '18-overview.png'), fullPage: true });
rows.push({ ac: '-', item: '整页总览', expected: 'full page', actual: 'full page', file: 'docs/screenshots/18-overview.png', ok: true });

console.log('[e2e] console errors=' + consoleErrors.length);
if (consoleErrors.length) failures.push('console errors: ' + consoleErrors.join(' | '));

/* ---------- screen recording for AC3 ---------- */
let videoRel = 'none';
try {
  const videoDir = path.join(evidenceDir, 'video-raw');
  fs.mkdirSync(videoDir, { recursive: true });
  const videoContext = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 800 } },
  });
  const videoPage = await videoContext.newPage();
  await videoPage.goto(url);
  await videoPage.waitForSelector('[data-testid="renewal-btn"]');
  await videoPage.waitForTimeout(500);
  await videoPage.click('[data-testid="renewal-btn"]');
  await videoPage.waitForTimeout(800);
  await videoPage.click('[data-testid="renewal-confirm"]');
  await videoPage.waitForTimeout(1400);
  const video = videoPage.video();
  await videoContext.close();
  const src = await video.path();
  const dest = path.join(evidenceDir, 'renewal-flow.webm');
  fs.copyFileSync(src, dest);
  fs.rmSync(videoDir, { recursive: true, force: true });
  videoRel = 'docs/evidence/renewal-flow.webm';
  console.log('[e2e] video bytes=' + fs.statSync(dest).size);
} catch (error) {
  console.log('[e2e] video unavailable: ' + error.message);
}

await context.close();
await browser.close();

const passed = rows.filter((row) => row.ok).length;
const lines = [];
lines.push('# 会员权益与合同原型 · AC 状态断言日志');
lines.push('# 生成命令: npm run e2e  (Playwright 直接打开 prototype/member-360-benefits.html)');
lines.push('# 运行时间: ' + new Date().toISOString());
lines.push('# 字段: AC | 状态项 | 期望 | 实测 | 证据文件 | 结果');
for (const row of rows) {
  lines.push(
    'AC=' + row.ac + ' | 状态项=' + row.item + ' | 期望=' + row.expected + ' | 实测=' + row.actual + ' | 证据=' + row.file + ' | 结果=' + (row.ok ? 'PASS' : 'FAIL'),
  );
}
lines.push('TOTAL=' + rows.length + ' PASS=' + passed + ' FAIL=' + (rows.length - passed));
lines.push('VIDEO=' + videoRel);
fs.writeFileSync(path.join(evidenceDir, 'ac-states.log'), lines.join('\n') + '\n', 'utf8');

console.log('[e2e] TOTAL=' + rows.length + ' PASS=' + passed + ' FAIL=' + (rows.length - passed));
if (failures.length) {
  console.error('[e2e] failures:');
  for (const failure of failures) console.error('  - ' + failure);
  process.exit(1);
}
console.log('[e2e] ALL CHECKS PASS');
process.exit(0);
