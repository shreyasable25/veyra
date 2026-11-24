import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { loadCatalog, saveCatalogItem, deleteCatalogItem, resetCatalogEdits } from '../services/catalog';
import BootScreen from '../components/common/BootScreen';

const CatalogContext = createContext(null);

/** Loads the catalogue once; shows a splash / retry screen until it's ready */
export function CatalogProvider({ children }) {
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      await loadCatalog();
      setStatus('ready');
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveItem = useCallback(async (type, data) => {
    const item = await saveCatalogItem(type, data);
    setVersion((v) => v + 1);
    return item;
  }, []);
  const deleteItem = useCallback(async (type, id) => {
    await deleteCatalogItem(type, id);
    setVersion((v) => v + 1);
  }, []);
  const resetEdits = useCallback(async () => {
    await resetCatalogEdits();
    setVersion((v) => v + 1);
  }, []);

  const value = useMemo(() => ({ version, reload: load, saveItem, deleteItem, resetEdits }), [version, load, saveItem, deleteItem, resetEdits]);

  if (status !== 'ready') return <BootScreen error={error} onRetry={load} />;
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export const useCatalog = () => useContext(CatalogContext);
