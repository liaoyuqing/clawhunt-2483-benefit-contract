interface RetryProps {
  onRetry: () => void;
}

export function LoadingPanel() {
  return (
    <section className="card state-panel" data-testid="state-loading" aria-busy="true">
      <div className="skeleton skeleton--title" />
      <div className="skeleton skeleton--row" />
      <div className="skeleton skeleton--row" />
      <div className="skeleton skeleton--row skeleton--short" />
      <p className="state-text">正在加载会员合同与权益数据…</p>
    </section>
  );
}

export function ErrorPanel({ onRetry }: RetryProps) {
  return (
    <section className="card state-panel" data-testid="state-error" role="alert">
      <span className="state-icon state-icon--error" aria-hidden="true">!</span>
      <h2 className="state-title">数据加载失败</h2>
      <p className="state-text">
        会员中台返回 MEMBER_360_LOAD_FAILED，合同与权益数据暂时不可用，页面其余区域保持可用。
      </p>
      <button type="button" className="btn btn-primary" data-testid="error-retry" onClick={onRetry}>
        重新加载
      </button>
    </section>
  );
}

export function EmptyContractPanel() {
  return (
    <section className="card state-panel" data-testid="state-empty">
      <span className="state-icon" aria-hidden="true">合</span>
      <h2 className="state-title">该会员暂无生效合同</h2>
      <p className="state-text">
        这是一位意向会员，尚未签署租赁合同。签约完成后，合同摘要、权益用量与使用明细会自动出现在这里。
      </p>
      <div className="state-actions">
        <button type="button" className="btn btn-primary" data-testid="empty-cta" onClick={() => undefined}>
          发起意向合同（演示）
        </button>
        <span className="action-hint">演示页不写库，仅展示入口位置</span>
      </div>
    </section>
  );
}

interface NoEntitlementProps {
  onConfigure: () => void;
}

export function NoEntitlementPanel({ onConfigure }: NoEntitlementProps) {
  return (
    <section className="card state-panel" data-testid="state-no-entitlement">
      <span className="state-icon" aria-hidden="true">权</span>
      <h2 className="state-title">权益未配置</h2>
      <p className="state-text">
        合同已生效，但该合同周期还没有写入权益额度。请先配置四项权益后再使用扣减与明细功能。
      </p>
      <button type="button" className="btn btn-primary" data-testid="no-entitlement-cta" onClick={onConfigure}>
        去配置权益（演示）
      </button>
    </section>
  );
}
