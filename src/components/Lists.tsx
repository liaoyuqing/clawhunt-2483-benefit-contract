import type { AdjustmentRequest, SopTodo } from '../lib/types';

export function TodoList({ todos }: { todos: SopTodo[] }) {
  return (
    <section className="card side-card" data-testid="sop-section">
      <header className="card-head">
        <h2 className="card-title">SOP 待办</h2>
        <span className="count-pill" data-testid="sop-count">{todos.length}</span>
      </header>
      {todos.length === 0 ? (
        <p className="empty-line" data-testid="sop-empty">暂无待办，发起续约提醒后会在这里生成一条。</p>
      ) : (
        <ul className="record-list">
          {todos.map((todo) => (
            <li key={todo.id} className="record" data-testid="sop-item">
              <div className="record-head">
                <strong className="mono">{todo.id}</strong>
                <span className="tag tag-warn">{todo.status}</span>
              </div>
              <p className="record-title">{todo.title}</p>
              <p className="record-meta">
                负责人 {todo.assignee} · 截止 {todo.dueDate} · 创建于 {todo.createdAt}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function RequestList({ requests }: { requests: AdjustmentRequest[] }) {
  return (
    <section className="card side-card" data-testid="request-section">
      <header className="card-head">
        <h2 className="card-title">权益调整申请</h2>
        <span className="count-pill" data-testid="request-count">{requests.length}</span>
      </header>
      {requests.length === 0 ? (
        <p className="empty-line" data-testid="request-empty">暂无申请。提交「申请调整权益」后会显示审批状态。</p>
      ) : (
        <ul className="record-list">
          {requests.map((request) => (
            <li key={request.id} className="record" data-testid="request-item">
              <div className="record-head">
                <strong className="mono">{request.id}</strong>
                <span className="tag tag-info" data-testid="request-status">{request.status}</span>
              </div>
              <p className="record-title">
                {request.label} {request.delta > 0 ? '+' : ''}{request.delta}
              </p>
              <p className="record-meta">提交于 {request.submittedAt}</p>
              <p className="record-reason">原因：{request.reason}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function HelpCard() {
  return (
    <section className="card side-card side-card--muted" data-testid="help-card">
      <h2 className="card-title">口径说明</h2>
      <ul className="bullet-list">
        <li>金额在库内是整数分，前端统一换算成元展示。</li>
        <li>到期前 90 天转橙、30 天转红，已到期单独标记。</li>
        <li>权益剩余为负债时按「已超额 N」展示，进度条停在 100%。</li>
        <li>续约提醒与权益调整都只写 SOP 待办与申请单，不改合同本金。</li>
      </ul>
    </section>
  );
}
