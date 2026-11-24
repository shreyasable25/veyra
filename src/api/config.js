/**
 * Backend configuration.
 *
 * Set VITE_API_URL in a `.env` file (see `.env.example`) to point the app
 * at your Express server, e.g. VITE_API_URL=http://localhost:5000/api
 *
 * When it is not set, every service falls back to the built-in browser
 * implementation (localStorage), so the app keeps working without a server.
 */
const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const API_URL = (env.VITE_API_URL || '').replace(/\/$/, '');
export const USE_API = Boolean(API_URL);
export const REQUEST_TIMEOUT_MS = Number(env.VITE_API_TIMEOUT || 15000);

/** Artificial latency for the local mode so loading states are visible */
export const LOCAL_LATENCY_MS = 180;
