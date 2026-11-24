/**
 * A signed-in user's saved data: favourites, collections, projects,
 * budget plans, settings and recently viewed.
 *
 * API mode:   GET /me/data  →  { favorites, collections, ... }
 *             PUT /me/data/:key  { value }
 * Local mode: localStorage keys  veyra:u:<userId>:<key>
 */
import { USE_API } from '../api/config';
import { api, local } from '../api/client';
import { storage } from '../utils/storage';

export const USER_DATA_KEYS = ['favorites', 'collections', 'projects', 'budgetPlans', 'settings', 'recent'];

const ns = (userId) => (userId ? `u:${userId}:` : 'guest:');

export async function loadUserData(userId) {
  if (!USE_API || !userId) {
    return local(() => Object.fromEntries(USER_DATA_KEYS.map((k) => [k, storage.get(`${ns(userId)}${k}`, undefined)])), userId ? 120 : 0);
  }
  const data = await api.get('/me/data');
  return data || {};
}

export async function saveUserData(userId, key, value) {
  if (!USE_API || !userId) {
    storage.set(`${ns(userId)}${key}`, value);
    return;
  }
  await api.put(`/me/data/${key}`, { value });
}

export async function clearUserData(userId) {
  if (!USE_API || !userId) {
    return local(() =>
      Object.keys(window.localStorage)
        .filter((k) => k.startsWith(`veyra:${ns(userId)}`))
        .forEach((k) => window.localStorage.removeItem(k)),
    );
  }
  return api.delete('/me/data');
}
