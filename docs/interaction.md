# 交互说明：权益与合同标签页原型

本文说明原型里每个交互的触发条件、状态变化与数据口径，供评审对照截图与实现，也作为接真实后端时的对接说明。

## 1. 页面结构

会员 360 详情页的「权益与合同」标签页，单页三段：合同摘要卡 → 会员权益用量表 + 权益使用明细 → 历史合同；右侧是 SOP 待办、权益调整申请两个侧栏卡片和口径说明。顶部一条演示状态条只用于评审切换场景，正式接入时整条删除（`src/components/ScenarioBar.tsx`）。

## 2. 状态机

页面只有一个面板状态 `PanelState`（`src/lib/types.ts:51`）：`ready`、`loading`、`error`、`empty_contract`、`no_entitlement`。顶部 7 个场景按钮（`SCENARIOS`，`src/data/mock.ts:22`）把它映射为：

| 场景 | 面板状态 | 合同卡 | 主体内容 |
| --- | --- | --- | --- |
| 正常合同 | ready | 蓝色左边框，剩余 128 天 | 权益表 + 明细 + 历史合同 |
| 90 天内到期 | ready | 橙色左边框，剩余 64 天 | 同上，提醒条出现 |
| 30 天内到期 | ready | 红色左边框，剩余 18 天 | 同上，提醒条语气加强 |
| 无合同 | empty_contract | 不渲染 | 空态插画 + 「发起意向合同（演示）」入口 |
| 权益未配置 | no_entitlement | 正常渲染 | 权益表位置换成「未配置权益」空态 + 「去配置权益」入口 |
| 加载中 | loading | 骨架占位 | 表头骨架 + `aria-busy` |
| 加载失败 | error | 不渲染 | 错误码文案 + 「重试」按钮，点击回到 ready |

切换场景会关闭弹窗与 toast，但保留已生成的待办与申请，方便同一轮演示里跨场景查看；「重置演示数据」清空待办与申请并回到「正常合同」。

## 3. 交互清单

### 3.1 合同摘要卡

- 打开页面即渲染合同编号、租赁空间、起止日期、月租金额、付款周期、到期剩余天数（截图 `01`、`02`、`03`）。
- 颜色与徽标由 `cardLevel(daysUntil(endDate, today))` 决定（`src/lib/dates.ts:41`）：>90 天 `normal` 蓝色徽标「正常」；≤90 天 `warning` 橙色「即将到期」；≤30 天 `danger` 红色「临期提醒」；<0 天 `expired` 灰红「已到期」。
- 剩余天数 ≤90 时卡片下方出现一条提醒条（`role=status`，非阻断式），文案随等级变化。
- 「发起续约提醒」按钮：已存在同合同待办时置灰并显示 `type=button disabled`，鼠标悬停说明已在办。

### 3.2 会员权益用量表

- 四行固定顺序：会议室小时数、活动名额、资源对接次数、访客次数，每行显示单位、总额、已用、剩余、进度条、状态标签。
- 计算集中在 `usageView()`（`src/lib/entitlements.ts:15`）：`remaining = total - used`；`over = max(0, used - total)`；`percent = round(used / total * 100)`，进度条宽度封顶 100%；`level` 为 `over` / `near`（≥80%）/ `normal`。
- 超额行的剩余列显示「已超额 N」，进度条变红，状态标签为「已超额 N 小时」（会议室是小时，其他是次/名额），`aria-label` 同步写明超额。
- 「申请调整权益」按钮打开表单弹窗（见 3.4）。

### 3.3 权益使用明细

- 10 条虚构扣减流水，列为日期、权益项、消耗量、关联单据编号。
- 右上角下拉按权益项筛选：全部 / 会议室 / 活动 / 资源对接 / 访客，筛选是前端过滤，表尾显示「共 N 条明细」；筛到超额项时表格上方额外出现一句「已超出总额 6 小时，超出部分按合同附件计费规则单独结算」。
- 默认展示全部，切换后行数即时变化（E2E 断言 all=10、visitor=3）。

### 3.4 续约提醒流程

1. 点「发起续约提醒」→ 打开确认弹窗（`src/components/RenewalDialog.tsx`），展示合同编号、到期日期、剩余天数、待办负责人「会员运营组」，说明「确认后会生成一条续约 SOP 待办，并由运营在到期前联系会员确认续约意向」。
2. 「取消」或 `Esc` 关闭，不产生任何数据；「确认发起」调用 `buildRenewalTodo()`（`src/lib/records.ts:10`）生成 `SOP-DEMO-0001`，状态「待处理」，截止日期为当天 +3 天。
3. 成功后弹窗关闭，右下角出现约 4 秒的 toast「续约提醒已生成 SOP 待办 SOP-DEMO-0001，已通知会员运营组」，右侧 SOP 待办计数 +1 并列出该条，按钮变为「续约提醒已发起」且禁用。
4. 整个流程有录屏 `docs/evidence/renewal-flow.webm`，关键帧为截图 `08`、`09`、`10`。

### 3.5 申请调整权益流程

1. 点「申请调整权益」打开表单弹窗，字段：调整项（四选一）、调整数量（整数，正数增加、负数减少，单次绝对值 ≤200）、调整原因（10–200 字，带实时字数）。
2. 点「提交申请」先跑 `validateAdjust()`（`src/lib/validation.ts:19`），逐字段红字报错，三个字段可同时报错（截图 `11`）；输入过程中该字段错误即时清除。
3. 校验通过后 `buildAdjustRequest()` 生成 `AJ-DEMO-0001`，状态「待审批」，写入右侧「权益调整申请」卡片，计数 +1，toast 提示已提交（截图 `12`）。
4. 同一权益项已有「待审批」申请时再次提交，会被 `findPendingRequest()` 拦截，提示「该权益项已有待审批申请」（截图 `13`）；不同权益项可并存。

### 3.6 历史合同

- 默认折叠，标题带条数「历史合同（2）」。
- 点击标题展开两条已结束合同：编号、空间、起止日期、结束原因；再次点击收起。图标与 `aria-expanded` 同步（截图 `06`、`07`）。

### 3.7 状态帧

- 无合同：`EmptyContractPanel`，说明「该会员暂无生效合同」，入口按钮「发起意向合同（演示）」旁直接标注「演示页不写库，仅展示入口位置」，点击不产生数据。
- 权益未配置：合同卡照常显示，权益表位置换成 `NoEntitlementPanel`，入口「去配置权益（演示）」点击弹 toast「已通知会员运营配置权益（演示）」，不写库。
- 加载中：`LoadingPanel`，三行骨架 + `aria-busy=true`，用于说明首屏取数时的占位形态。
- 报错：`ErrorPanel` 显示错误码与「重试」，点击后回到 ready（E2E 断言 contractCard=1）。

## 4. 金额、日期与数字口径

- 金额在数据层一律是整数分，展示时经 `formatYuan()`（`src/lib/money.ts:2`）转成「9,600 元」；季度金额用 `quarterlyCents()`，不做浮点乘除。
- 日期统一 `YYYY-MM-DD` 字符串，按 UTC 天序比较，`daysUntil()` 用 `Math.round` 抵消时区偏移，避免跨时区差一天。
- 剩余天数以浏览器本地「今天」为零点，所以合同起止日期会随打开日期平移，天数与颜色分级口径不变。
- 百分比用 `percentUsed()` 四舍五入取整；`near` 门槛为 80%，仅影响进度条颜色，不影响「已超额」判定。

## 5. 数据契约（接真实接口时对照）

`src/data/mock.ts` 里的 `buildScenario(id, today)` 一次性返回 `ScenarioView`：`member`、`panel`、`contract`、`entitlements`、`usage`、`history`、`notice`。字段与页面一一对应：

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `contract.code` | string | 合同编号，样例 HT-DEMO-0001 |
| `contract.space` | string | 租赁空间，样例 云栖厅 · 12 层 1208 |
| `contract.startDate` / `endDate` | string | 起止日期 |
| `contract.monthlyCents` | number | 月租，整数分 |
| `contract.cycle` | 按月 / 按季 / 按半年 | 付款周期 |
| `entitlements[].key` | meeting_room / event_seat / matchmaking / visitor | 权益项 |
| `entitlements[].total` / `used` | number | 周期额度与已用量 |
| `usage[]` | 数组 | 日期、权益项、数量、单据号 |
| `history[]` | 数组 | 历史合同 |

建议的真实接口：`GET /members/{id}/contracts/current`、`GET /members/{id}/entitlements`、`GET /members/{id}/entitlement-usages`、`GET /members/{id}/contracts?status=ended`、`POST /sop/todos`、`POST /entitlement-adjustments`。数量单位与分/元口径必须与上表一致，否则前端换算会错位。

## 6. 可访问性与键盘

- 弹窗带 `role=dialog` 与 `aria-modal`，打开后焦点落在主操作上（续约弹窗落在「确认发起」，调整弹窗落在「调整项」下拉），`Esc` 关闭弹窗。
- 未实现严格的焦点环闭（焦点仍可能 Tab 到弹窗外），作为已知边界列出。
- 状态标签、提醒条、进度条都带 `aria-label` 或可见文本，颜色不是唯一信息载体（超额同时有文字）。
- 表格使用原生 `table`，表头 `scope=col`；折叠区用 `aria-expanded`。

## 7. 已知边界

- 所有写入都是内存态：刷新即回到「正常合同 + 空待办」，不做持久化，也不发任何网络请求。
- 审批流、SOP 系统、权限校验、真实查重（跨申请单）不在本单范围，只在 UI 上留出入口与状态。
- 「发起意向合同」「去配置权益」是占位入口，点击只给说明 toast。
- 仅做桌面端 1360×900 布局验证，窄屏折叠未做逐断点校对。
