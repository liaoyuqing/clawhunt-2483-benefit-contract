export default function Toast({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <div className="toast" role="status" aria-live="polite" data-testid="toast">
      <span className="toast__icon" aria-hidden="true">✓</span>
      <span data-testid="toast-text">{text}</span>
    </div>
  );
}
