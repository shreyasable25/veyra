/**
 * Auth service — one async interface, two implementations:
 *   • API mode (VITE_API_URL set): talks to your Express server (see docs/API.md)
 *   • Local mode: browser-only accounts in localStorage (services/local/authLocal.js)
 */
import { USE_API } from '../api/config';
import { api, tokenStore, local } from '../api/client';
import * as L from './local/authLocal';

export { passwordProblems, passwordStrength, isEmail, isIndianMobile, AuthError, DEFAULT_ADMIN } from './local/authLocal';

if (!USE_API) L.ensureSeedAdmin();

/** Restores the signed-in user on page load (null if signed out) */
export async function restoreSession() {
  if (!USE_API) return L.getCurrentUser();
  if (!tokenStore.get()) return null;
  try {
    const { user } = await api.get('/auth/me');
    return user;
  } catch (err) {
    if (err.status === 401) tokenStore.clear();
    if (err.status && err.status < 500) return null;
    throw err; // network/server problem: let the UI offer a retry
  }
}

export async function login(email, password, { remember = true } = {}) {
  if (!USE_API) {
    return local(() => {
      L.ensureSeedAdmin();
      return L.login(email, password, { remember });
    }, 350);
  }
  const { token, user } = await api.post('/auth/login', { email, password }, { auth: false });
  tokenStore.set(token, remember);
  return user;
}

export async function register(data, { remember = true } = {}) {
  if (!USE_API) return local(() => L.register(data, { remember }), 400);
  const { name, email, phone, city, password } = data;
  const { token, user } = await api.post('/auth/register', { name, email, phone, city, password }, { auth: false });
  tokenStore.set(token, remember);
  return user;
}

export async function logout() {
  if (!USE_API) return L.logout();
  try {
    await api.post('/auth/logout');
  } catch {
    /* token may already be invalid — sign out locally regardless */
  }
  tokenStore.clear();
  return undefined;
}

export async function requestPasswordReset(email) {
  if (!USE_API) return local(() => L.requestPasswordReset(email));
  return api.post('/auth/forgot-password', { email }, { auth: false });
}

/* ---------- Signed-in user ---------- */
export async function updateProfile(userId, patch) {
  if (!USE_API) return local(() => L.updateProfile(userId, patch));
  const { user } = await api.patch('/users/me', patch);
  return user;
}

export async function changePassword(userId, currentPassword, newPassword) {
  if (!USE_API) return local(() => L.changePassword(userId, currentPassword, newPassword));
  return api.post('/users/me/password', { currentPassword, newPassword });
}

export async function deleteAccount(userId, password) {
  if (!USE_API) return local(() => L.deleteOwnAccount(userId, password));
  await api.post('/users/me/delete', { password });
  tokenStore.clear();
  return undefined;
}

/* ---------- Admin ---------- */
export async function adminListUsers(actorId) {
  if (!USE_API) {
    return local(() =>
      L.listUsers(actorId).map((u) => ({
        ...u,
        stats: { projects: L.readUserData(u.id, 'projects', []).length, favorites: L.readUserData(u.id, 'favorites', []).length },
      })),
    );
  }
  const { users } = await api.get('/admin/users');
  return users;
}

export async function adminUserProjects(actorId, userId) {
  if (!USE_API) return local(() => L.readUserData(userId, 'projects', []), 80);
  const { projects } = await api.get(`/admin/users/${userId}/projects`);
  return projects;
}

export async function adminUpdateUser(actorId, userId, patch) {
  if (!USE_API) return local(() => L.adminUpdateUser(actorId, userId, patch));
  const { user } = await api.patch(`/admin/users/${userId}`, patch);
  return user;
}

export async function adminResetPassword(actorId, userId) {
  if (!USE_API) return local(() => L.adminResetPassword(actorId, userId));
  const { tempPassword } = await api.post(`/admin/users/${userId}/reset-password`);
  return tempPassword;
}

export async function adminDeleteUser(actorId, userId) {
  if (!USE_API) return local(() => L.adminDeleteUser(actorId, userId));
  return api.delete(`/admin/users/${userId}`);
}

export async function adminListResetRequests(actorId) {
  if (!USE_API) return local(() => L.listResetRequests(actorId));
  const { requests } = await api.get('/admin/password-resets');
  return requests;
}

export async function adminResolveResetRequest(actorId, email) {
  if (!USE_API) return local(() => L.resolveResetRequest(actorId, email));
  return api.delete(`/admin/password-resets/${encodeURIComponent(email)}`);
}
