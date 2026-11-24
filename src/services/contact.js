/**
 * Contact-form messages, reviewed by admins.
 */
import { USE_API } from '../api/config';
import { api, local } from '../api/client';
import { storage } from '../utils/storage';
import { uid } from '../utils/helpers';

const KEY = 'messages:all';

export async function sendMessage(msg) {
  const record = { id: uid('msg'), ...msg, status: 'Unread', createdAt: new Date().toISOString() };
  if (!USE_API) return local(() => (storage.set(KEY, [record, ...storage.get(KEY, [])]), record), 400);
  const { message } = await api.post('/contact', msg, { auth: true });
  return message;
}

export async function adminListMessages() {
  if (!USE_API) return local(() => storage.get(KEY, []));
  const { messages } = await api.get('/admin/messages');
  return messages;
}

export async function adminUpdateMessage(id, patch) {
  if (!USE_API) return local(() => storage.set(KEY, storage.get(KEY, []).map((m) => (m.id === id ? { ...m, ...patch } : m))), 60);
  return api.patch(`/admin/messages/${id}`, patch);
}

export async function adminDeleteMessage(id) {
  if (!USE_API) return local(() => storage.set(KEY, storage.get(KEY, []).filter((m) => m.id !== id)), 60);
  return api.delete(`/admin/messages/${id}`);
}
