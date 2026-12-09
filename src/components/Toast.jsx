export default function Toast({ items, onDismiss }) {
  return (
    <div className="av-toasts" aria-live="polite" aria-relevant="additions">
      {items.map((toast) => (
        <div key={toast.id} className={`av-toast av-toast-${toast.type}`} role="status">
          <span>{toast.message}</span>
          <button type="button" onClick={() => onDismiss(toast.id)} aria-label="Dismiss notification">×</button>
        </div>
      ))}
    </div>
  );
}
