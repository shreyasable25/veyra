/**
 * Small fetch wrapper used by every service in API mode.
 * - prefixes VITE_API_URL
 * - sends JSON and the Bearer token
 * - turns HTTP errors into ApiError with a friendly message
 * - aborts after REQUEST_TIMEOUT_MS
 */
import { API_URL, REQUEST_TIMEOUT_MS, LOCAL_LATENCY_MS } from './config';

const TOKEN_KEY = 'veyra:auth:token';

export const tokenStore = {
  get() {
    try {
      return window.localStorage.getItem(TOKEN_KEY) || window.sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  },
  set(token, remember = true) {
    try {
      this.clear();
      (remember ? window.localStorage : window.sessionStorage).setItem(TOKEN_KEY, token);
    } catch {
      /* ignore */
    }
  },
  clear() {
    try {
      window.localStorage.removeItem(TOKEN_KEY);
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
  },
};

export class ApiError extends Error {
  constructor(message, { status = 0, field, data } = {}) {
    super(message);
    this.status = status;
    this.field = field;
    this.data = data;
  }
}

/** Listeners notified on 401 so the app can sign the user out */
const unauthorizedListeners = new Set();
export const onUnauthorized = (fn) => {
  unauthorizedListeners.add(fn);
  return () => unauthorizedListeners.delete(fn);
};

async function request(method, path, body, { auth = true, isForm = false } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const headers = { Accept: 'application/json' };
  if (body !== undefined && !isForm) headers['Content-Type'] = 'application/json';
  const token = tokenStore.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    clearTimeout(timer);
    if (err.name === 'AbortError') throw new ApiError('The server took too long to respond. Please try again.');
    throw new ApiError("Can't reach the server. Check your connection and try again.");
  }
  clearTimeout(timer);

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { message: text };
  }

  if (!res.ok) {
    if (res.status === 401 && auth) unauthorizedListeners.forEach((fn) => fn());
    const message = data?.message || data?.error || `Request failed (${res.status})`;
    throw new ApiError(message, { status: res.status, field: data?.field, data });
  }
  return data;
}

export const api = {
  get: (path, opts) => request('GET', path, undefined, opts),
  post: (path, body, opts) => request('POST', path, body, opts),
  put: (path, body, opts) => request('PUT', path, body, opts),
  patch: (path, body, opts) => request('PATCH', path, body, opts),
  delete: (path, opts) => request('DELETE', path, undefined, opts),
  upload: (path, formData, opts) => request('POST', path, formData, { ...opts, isForm: true }),
};

/** Wraps a synchronous local implementation so it behaves like a network call */
export function local(fn, ms = LOCAL_LATENCY_MS) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(fn());
      } catch (err) {
        reject(err);
      }
    }, ms);
  });
}
