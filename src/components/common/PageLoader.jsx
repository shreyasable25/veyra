/** Shown while a page's code is being fetched */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <div className="spinner" />
      <span className="visually-hidden">Loading page…</span>
    </div>
  );
}
