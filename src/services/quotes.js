/**
 * Quotation requests — async interface over the API or the browser store.
 */
import { USE_API } from '../api/config';
import { api, local } from '../api/client';
import * as L from './local/quotesLocal';

export const { QUOTE_STATUSES } = L;

/** Creates a request. Returns the stored record (server may add fields). */
export async function createQuote(record) {
  if (!USE_API) return local(() => (L.addQuote(record), record));
  const { quote } = await api.post('/quotes', record, { auth: true });
  return quote;
}

export async function myQuotes(userId) {
  if (!USE_API) return local(() => L.quotesForUser(userId), 60);
  const { quotes } = await api.get('/quotes/mine');
  return quotes;
}

/* ---------- Admin ---------- */
export async function adminListQuotes() {
  if (!USE_API) return local(() => L.listQuotes());
  const { quotes } = await api.get('/admin/quotes');
  return quotes;
}

export async function adminUpdateQuote(ref, patch) {
  if (!USE_API) return local(() => L.updateQuote(ref, patch), 80);
  return api.patch(`/admin/quotes/${encodeURIComponent(ref)}`, patch);
}

export async function adminDeleteQuote(ref) {
  if (!USE_API) return local(() => L.deleteQuote(ref), 80);
  return api.delete(`/admin/quotes/${encodeURIComponent(ref)}`);
}
