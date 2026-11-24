import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as auth from '../services/auth';
import { onUnauthorized } from '../api/client';
import BootScreen from '../components/common/BootScreen';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState(null);

  const restore = useCallback(async () => {
    setStatus('loading');
    try {
      setUser(await auth.restoreSession());
      setStatus('ready');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    restore();
    return onUnauthorized(() => setUser(null));
  }, [restore]);

  const login = useCallback(async (email, password, opts) => {
    const u = await auth.login(email, password, opts);
    setUser(u);
    return u;
  }, []);
  const register = useCallback(async (data, opts) => {
    const u = await auth.register(data, opts);
    setUser(u);
    return u;
  }, []);
  const logout = useCallback(async () => {
    setUser(null);
    await auth.logout();
  }, []);
  const updateProfile = useCallback(
    async (patch) => {
      const u = await auth.updateProfile(user.id, patch);
      setUser(u);
      return u;
    },
    [user],
  );
  const changePassword = useCallback((current, next) => auth.changePassword(user.id, current, next), [user]);
  const deleteAccount = useCallback(
    async (password) => {
      await auth.deleteAccount(user.id, password);
      setUser(null);
    },
    [user],
  );

  const value = useMemo(
    () => ({ user, isAdmin: user?.role === 'admin', login, register, logout, updateProfile, changePassword, deleteAccount, refresh: restore }),
    [user, login, register, logout, updateProfile, changePassword, deleteAccount, restore],
  );

  if (status !== 'ready') return <BootScreen error={error} onRetry={restore} message="Signing you in…" />;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
