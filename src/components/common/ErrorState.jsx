import { CircleAlert, RotateCw } from 'lucide-react';

/** Inline error panel with an optional retry button */
export default function ErrorState({ title = "Couldn't load this", error, onRetry }) {
  return (
    <div className="empty" role="alert">
      <div className="empty__icon" style={{ background: 'var(--danger-soft)', color: 'var(--danger)' }}>
        <CircleAlert />
      </div>
      <h3>{title}</h3>
      <p>{error?.message || 'Something went wrong. Please try again.'}</p>
      {onRetry && (
        <button type="button" className="btn btn--outline" onClick={onRetry}>
          <RotateCw /> Try again
        </button>
      )}
    </div>
  );
}
