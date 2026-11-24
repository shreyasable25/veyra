import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { uid } from '../utils/helpers';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});
  const dismissToast = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    clearTimeout(timers.current[id]);
  }, []);
  const toast = useCallback(
    (message, opts = {}) => {
      const id = uid('t');
      setToasts((t) => [...t.slice(-2), { id, message, tone: opts.tone || 'default', action: opts.action }]);
      timers.current[id] = setTimeout(() => dismissToast(id), opts.duration || 3400);
    },
    [dismissToast],
  );
  const value = useMemo(() => ({ toasts, toast, dismissToast }), [toasts, toast, dismissToast]);
  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}

export const useToast = () => useContext(ToastContext);
