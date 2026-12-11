import { useEffect, useMemo, useState } from 'react';
import ScenarioBar from './components/ScenarioBar';
import ContractCard from './components/ContractCard';
import EntitlementTable from './components/EntitlementTable';
import UsageTable from './components/UsageTable';
import HistoryContracts from './components/HistoryContracts';
import RenewalDialog from './components/RenewalDialog';
import AdjustDialog from './components/AdjustDialog';
import Toast from './components/Toast';
import { NoEntitlementPanel, EmptyContractPanel, ErrorPanel, LoadingPanel } from './components/StatePanels';
import { HelpCard, RequestList, TodoList } from './components/Lists';
import { MEMBER, buildScenario } from './data/mock';
import { cardLevel, daysUntil, todayIso } from './lib/dates';
import type { AdjustmentRequest, PanelState, ScenarioId, SopTodo } from './lib/types';
import { buildAdjustRequest, buildRenewalTodo, hasRenewalTodo } from './lib/records';
import type { AdjustDraft } from './lib/validation';

export default function App() {
  const today = useMemo(() => todayIso(), []);
  const [scenario, setScenario] = useState<ScenarioId>('normal');
  const [todos, setTodos] = useState<SopTodo[]>([]);
  const [requests, setRequests] = useState<AdjustmentRequest[]>([]);
  const [renewOpen, setRenewOpen] = useState(false);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const view = useMemo(() => buildScenario(scenario, today), [scenario, today]);
  const contract = view.contract;
  const remaining = contract ? daysUntil(contract.endDate, today) : 0;
  const level = cardLevel(remaining);
  const renewalExists = contract ? hasRenewalTodo(contract, todos) : false;

  useEffect(() => {
    if (!renewOpen && !adjustOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setRenewOpen(false);
        setAdjustOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [renewOpen, adjustOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const panelState: PanelState =
    scenario === 'loading'
      ? 'loading'
      : scenario === 'error'
        ? 'error'
        : !contract
          ? 'empty_contract'
          : !view.entitlements
            ? 'no_entitlement'
            : 'ready';

  function selectScenario(id: ScenarioId) {
    setScenario(id);
    setRenewOpen(false);
    setAdjustOpen(false);
    setToast(null);
  }

  function resetDemo() {
    setTodos([]);
    setRequests([]);
    setToast(null);
    setRenewOpen(false);
    setAdjustOpen(false);
    setScenario('normal');
  }

  function confirmRenewal() {
    if (!contract) return;
    const todo = buildRenewalTodo(contract, todos, today);
    setTodos((prev) => [...prev, todo]);
    setRenewOpen(false);
    setToast('续约提醒已生成 SOP 待办 ' + todo.id + '，已通知会员运营组');
  }

  function submitAdjust(draft: AdjustDraft, label: string) {
    const request = buildAdjustRequest(draft, label, requests);
    setRequests((prev) => [...prev, request]);
    setAdjustOpen(false);
    setToast('申请已提交，当前状态：待审批（' + request.id + '）');
  }

  return (
    <div className="app-shell">
      <ScenarioBar current={scenario} onSelect={selectScenario} onReset={resetDemo} />

      <header className="page-head">
        <div className="page-head__main">
          <p className="crumb">会员管理 / 会员 360 / 权益与合同</p>
          <h1 className="page-title">会员 360 · 权益与合同</h1>
          <p className="page-sub">
            {MEMBER.name} · {MEMBER.code} · {MEMBER.level} · {MEMBER.industry}
          </p>
        </div>
        <nav className="tabs" aria-label="会员详情分区">
          <span className="tab">概览</span>
          <span className="tab is-active" aria-current="page">权益与合同</span>
          <span className="tab">资源对接</span>
          <span className="tab">商机</span>
          <span className="tab">跟进记录</span>
        </nav>
      </header>

      <main className="page-body" data-testid="page-body" data-state={panelState}>
        {panelState === 'loading' && <LoadingPanel />}
        {panelState === 'error' && <ErrorPanel onRetry={() => selectScenario('normal')} />}
        {panelState === 'empty_contract' && <EmptyContractPanel />}

        {panelState === 'no_entitlement' && contract && (
          <div className="stack">
            <ContractCard
              contract={contract}
              today={today}
              level={level}
              renewalExists={renewalExists}
              onRenew={() => setRenewOpen(true)}
            />
            <NoEntitlementPanel onConfigure={() => setToast('已通知会员运营配置权益（演示）')} />
            <HistoryContracts contracts={view.history} />
          </div>
        )}

        {panelState === 'ready' && contract && view.entitlements && (
          <div className="stack">
            <ContractCard
              contract={contract}
              today={today}
              level={level}
              renewalExists={renewalExists}
              onRenew={() => setRenewOpen(true)}
            />
            <div className="columns">
              <div className="stack">
                <EntitlementTable lines={view.entitlements} onAdjust={() => setAdjustOpen(true)} />
                <UsageTable records={view.usage} lines={view.entitlements} />
                <HistoryContracts contracts={view.history} />
              </div>
              <aside className="stack side-column">
                <TodoList todos={todos} />
                <RequestList requests={requests} />
                <HelpCard />
              </aside>
            </div>
          </div>
        )}
      </main>

      <footer className="page-foot">
        <span>演示数据均为虚构，仅用于原型评审；金额按分存储、按元展示。</span>
        <span>会员空间平台 · 会员 360</span>
      </footer>

      {renewOpen && contract && (
        <RenewalDialog
          contract={contract}
          today={today}
          onCancel={() => setRenewOpen(false)}
          onConfirm={confirmRenewal}
        />
      )}

      {adjustOpen && view.entitlements && (
        <AdjustDialog
          lines={view.entitlements}
          requests={requests}
          onCancel={() => setAdjustOpen(false)}
          onSubmit={submitAdjust}
        />
      )}

      <Toast text={toast} />
    </div>
  );
}
