import { RotateCw, WifiOff } from 'lucide-react';

/** Full-screen splash while essential data loads, with a retry on failure */
export default function BootScreen({ error, onRetry, message = 'Preparing your home…' }) {
  return (
    <div className="boot" role={error ? 'alert' : 'status'} aria-live="polite">
      <svg className="boot__mark" viewBox="0 0 32 32" fill="none" aria-hidden="true">
        <path d="M5 27V13L16 5l11 8v14" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M11 27V17h10v10" stroke="#8A9479" strokeWidth="1.6" />
      </svg>
      <div className="boot__word">Veyra</div>
      {error ? (
        <>
          <p className="boot__msg"><WifiOff size={16} /> {error.message || 'Something went wrong while loading.'}</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onRetry}>
            <RotateCw /> Try again
          </button>
        </>
      ) : (
        <>
          <div className="boot__bar"><span /></div>
          <p className="boot__msg">{message}</p>
        </>
      )}
    </div>
  );
}
