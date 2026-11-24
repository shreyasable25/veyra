import { useEffect } from 'react';

const BASE = 'Veyra';

/** Sets the browser tab title for the current page */
export default function useDocumentTitle(title) {
  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.title = title ? `${title} · ${BASE}` : `${BASE} — Your home. Your vision. Everything in one place.`;
  }, [title]);
}
