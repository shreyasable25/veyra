import { CircleCheck, CircleAlert, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function ToastStack() {
  const { toasts, dismissToast } = useApp();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast--${t.tone}`} role="status">
          {t.tone === 'error' ? <CircleAlert /> : <CircleCheck />}
          <span>{t.message}</span>
          {t.action ? (
            <button
              type="button"
              className="toast__action"
              onClick={() => {
                t.action.onClick();
                dismissToast(t.id);
              }}
            >
              {t.action.label}
            </button>
          ) : (
            <button type="button" className="toast__action" onClick={() => dismissToast(t.id)} aria-label="Dismiss">
              <X />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
