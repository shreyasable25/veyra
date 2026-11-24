import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { uid, itemKey } from '../utils/helpers';
import { setUnitPreference } from '../utils/units';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';
import * as quoteService from '../services/quotes';
import { loadUserData, saveUserData, clearUserData } from '../services/userData';
import BootScreen from '../components/common/BootScreen';

const AppContext = createContext(null);

/** Starter collections for every new account (empty, ready to fill) */
const starterCollections = () =>
  [
    ['Dream Home', 'Everything I love, in one place'],
    ['My Kitchen Ideas', 'Layouts, finishes and storage'],
    ['Bedroom Inspiration', 'Calm, warm and cocooning'],
    ['Flooring Choices', 'Shortlisted surfaces'],
    ['Saved Vendors', 'Professionals to call'],
  ].map(([name, description]) => ({ id: uid('col'), name, description, items: [], createdAt: new Date().toISOString() }));

const DEFAULT_SETTINGS = { emailUpdates: true, priceAlerts: false, units: 'sq ft' };

/**
 * State that is loaded once and then saved (debounced) whenever it changes —
 * to the API in API mode, or to localStorage in local mode.
 */
function useSyncedState(userId, key, initial, onError) {
  const [value, setValue] = useState(initial);
  const first = useRef(true);
  const pending = useRef(false);
  const latest = useRef(value);

  useEffect(() => {
    latest.current = value;
    if (first.current) {
      first.current = false;
      return undefined;
    }
    pending.current = true;
    const t = setTimeout(() => {
      pending.current = false;
      saveUserData(userId, key, value).catch(onError);
    }, 400);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // Never lose a pending save when the tab closes or the account switches
  useEffect(() => {
    const flush = () => {
      if (!pending.current) return;
      pending.current = false;
      saveUserData(userId, key, latest.current).catch(() => {});
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('beforeunload', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('beforeunload', flush);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return [value, setValue];
}

export function AppProvider({ children, initial = {} }) {
  const { user } = useAuth();
  const { toasts, toast, dismissToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const uidKey = user?.id || null;
  const saveFailed = useRef(0);
  const onSaveError = useCallback(
    (err) => {
      if (Date.now() - saveFailed.current > 8000) toast(`Couldn't save your changes: ${err.message}`, { tone: 'error' });
      saveFailed.current = Date.now();
    },
    [toast],
  );

  const [favorites, setFavorites] = useSyncedState(uidKey, 'favorites', initial.favorites || [], onSaveError);
  const [collections, setCollections] = useSyncedState(uidKey, 'collections', initial.collections || (user ? starterCollections() : []), onSaveError);
  const [projects, setProjects] = useSyncedState(uidKey, 'projects', initial.projects || [], onSaveError);
  const [recent, setRecent] = useSyncedState(uidKey, 'recent', initial.recent || [], onSaveError);
  const [budgetPlans, setBudgetPlans] = useSyncedState(uidKey, 'budgetPlans', initial.budgetPlans || [], onSaveError);
  const [settings, setSettings] = useSyncedState(uidKey, 'settings', { ...DEFAULT_SETTINGS, ...(initial.settings || {}) }, onSaveError);
  const [quotes, setQuotes] = useState(initial.quotes || []);

  // first save of starter collections for brand-new accounts
  useEffect(() => {
    if (user && !initial.collections) saveUserData(user.id, 'collections', collections).catch(onSaveError);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  setUnitPreference(settings.units);

  /** Returns true if signed in; otherwise sends the visitor to sign in and returns false */
  const requireAuth = useCallback(
    (reason = 'Sign in to save items to your account') => {
      if (user) return true;
      toast(reason);
      navigate(`/login?next=${encodeURIComponent(location.pathname + location.search)}`);
      return false;
    },
    [user, toast, navigate, location.pathname, location.search],
  );

  /* ---------- Global pickers ---------- */
  const [picker, setPicker] = useState(null);
  const openCollectionPicker = useCallback((item) => requireAuth('Sign in to use collections') && setPicker({ kind: 'collection', item }), [requireAuth]);
  const openProjectPicker = useCallback((item) => requireAuth('Sign in to add items to a project') && setPicker({ kind: 'project', item }), [requireAuth]);
  const closePicker = useCallback(() => setPicker(null), []);

  /* ---------- Favorites ---------- */
  const isFavorite = useCallback((key) => favorites.includes(key), [favorites]);
  const toggleFavorite = useCallback(
    (item) => {
      if (!requireAuth('Sign in to save favourites')) return false;
      const key = itemKey(item);
      const exists = favorites.includes(key);
      setFavorites((f) => (exists ? f.filter((k) => k !== key) : [key, ...f]));
      toast(exists ? 'Removed from favourites' : `Saved “${item.title}” to favourites`, {
        action: exists ? undefined : { label: 'Add to collection', onClick: () => setPicker({ kind: 'collection', item }) },
      });
      return !exists;
    },
    [favorites, setFavorites, toast, requireAuth],
  );

  /* ---------- Collections ---------- */
  const createCollection = useCallback(
    (name, description = '') => {
      const col = { id: uid('col'), name: name.trim(), description, items: [], createdAt: new Date().toISOString() };
      setCollections((c) => [...c, col]);
      return col.id;
    },
    [setCollections],
  );
  const updateCollection = useCallback((id, patch) => setCollections((c) => c.map((x) => (x.id === id ? { ...x, ...patch } : x))), [setCollections]);
  const deleteCollection = useCallback((id) => setCollections((c) => c.filter((x) => x.id !== id)), [setCollections]);
  const addToCollection = useCallback(
    (colId, key) => {
      setCollections((c) => c.map((x) => (x.id === colId && !x.items.includes(key) ? { ...x, items: [key, ...x.items] } : x)));
      setFavorites((f) => (f.includes(key) ? f : [key, ...f]));
    },
    [setCollections, setFavorites],
  );
  const removeFromCollection = useCallback(
    (colId, key) => setCollections((c) => c.map((x) => (x.id === colId ? { ...x, items: x.items.filter((k) => k !== key) } : x))),
    [setCollections],
  );

  /* ---------- Projects ---------- */
  const createProject = useCallback(
    (data) => {
      if (!requireAuth('Sign in to create projects')) return null;
      const now = new Date().toISOString();
      const project = { status: 'Ideas', items: [], palette: [], notes: '', ...data, id: uid('proj'), createdAt: now, updatedAt: now };
      setProjects((p) => [project, ...p]);
      return project.id;
    },
    [setProjects, requireAuth],
  );
  const updateProject = useCallback(
    (id, patch) => setProjects((p) => p.map((x) => (x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x))),
    [setProjects],
  );
  const deleteProject = useCallback((id) => setProjects((p) => p.filter((x) => x.id !== id)), [setProjects]);
  const addItemToProject = useCallback(
    (projectId, key, qty = 1) =>
      setProjects((p) =>
        p.map((x) =>
          x.id !== projectId ? x : { ...x, items: x.items.some((i) => i.key === key) ? x.items : [...x.items, { key, qty }], updatedAt: new Date().toISOString() },
        ),
      ),
    [setProjects],
  );
  const removeItemFromProject = useCallback(
    (projectId, key) => setProjects((p) => p.map((x) => (x.id === projectId ? { ...x, items: x.items.filter((i) => i.key !== key), updatedAt: new Date().toISOString() } : x))),
    [setProjects],
  );
  const updateProjectItemQty = useCallback(
    (projectId, key, qty) =>
      setProjects((p) =>
        p.map((x) => (x.id === projectId ? { ...x, items: x.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Number(qty) || 1) } : i)), updatedAt: new Date().toISOString() } : x)),
      ),
    [setProjects],
  );

  /* ---------- Recently viewed ---------- */
  const addRecent = useCallback((key) => setRecent((r) => [key, ...r.filter((k) => k !== key)].slice(0, 16)), [setRecent]);
  const clearRecent = useCallback(() => setRecent([]), [setRecent]);

  /* ---------- Budget plans ---------- */
  const saveBudgetPlan = useCallback(
    (plan) => {
      if (!requireAuth('Sign in to save budget plans')) return null;
      const saved = { ...plan, id: plan.id || uid('plan'), savedAt: new Date().toISOString() };
      setBudgetPlans((b) => [saved, ...b.filter((x) => x.id !== saved.id)]);
      return saved.id;
    },
    [setBudgetPlans, requireAuth],
  );
  const deleteBudgetPlan = useCallback((id) => setBudgetPlans((b) => b.filter((x) => x.id !== id)), [setBudgetPlans]);

  /* ---------- Quotes (shared list, visible to admins) ---------- */
  const addQuote = useCallback(
    async (q) => {
      const record = { ...q, userId: user?.id || null, userName: user?.name || q.contactName || 'Guest', userEmail: user?.email || q.contactEmail || '' };
      const saved = await quoteService.createQuote(record);
      if (user) setQuotes((list) => [saved || record, ...list]);
      return saved || record;
    },
    [user],
  );

  /** Clears this account's saved data (projects, favourites, etc.) */
  const clearMyData = useCallback(async () => {
    try {
      await clearUserData(user?.id);
      window.location.reload();
    } catch (err) {
      toast(err.message, { tone: 'error' });
    }
  }, [user, toast]);

  const value = useMemo(
    () => ({
      user, requireAuth,
      favorites, isFavorite, toggleFavorite,
      collections, createCollection, updateCollection, deleteCollection, addToCollection, removeFromCollection,
      projects, createProject, updateProject, deleteProject, addItemToProject, removeItemFromProject, updateProjectItemQty,
      recent, addRecent, clearRecent,
      budgetPlans, saveBudgetPlan, deleteBudgetPlan,
      quotes, addQuote,
      settings, setSettings, clearMyData,
      toasts, toast, dismissToast,
      picker, openCollectionPicker, openProjectPicker, closePicker,
    }),
    [user, requireAuth, favorites, isFavorite, toggleFavorite, collections, createCollection, updateCollection, deleteCollection, addToCollection, removeFromCollection, projects, createProject, updateProject, deleteProject, addItemToProject, removeItemFromProject, updateProjectItemQty, recent, addRecent, clearRecent, budgetPlans, saveBudgetPlan, deleteBudgetPlan, quotes, addQuote, settings, setSettings, clearMyData, toasts, toast, dismissToast, picker, openCollectionPicker, openProjectPicker, closePicker],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Loads the signed-in user's saved data, then mounts AppProvider with it.
 * Remounts whenever the account changes (sign in / sign out / switch).
 */
export function UserScopedAppProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ status: 'loading', data: null, error: null, for: undefined });
  const userId = user?.id || null;

  const load = useCallback(async () => {
    setState({ status: 'loading', data: null, error: null, for: userId });
    try {
      const [data, quotes] = await Promise.all([loadUserData(userId), userId ? quoteService.myQuotes(userId) : Promise.resolve([])]);
      setState({ status: 'ready', data: { ...data, quotes }, error: null, for: userId });
    } catch (err) {
      setState({ status: 'error', data: null, error: err, for: userId });
    }
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  if (state.for !== userId || state.status === 'loading') {
    // guests load instantly; only show the splash for account data
    return userId ? <BootScreen message="Loading your saved items…" /> : null;
  }
  if (state.status === 'error') return <BootScreen error={state.error} onRetry={load} />;
  return (
    <AppProvider key={userId || 'guest'} initial={state.data}>
      {children}
    </AppProvider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside <AppProvider>');
  return ctx;
}
