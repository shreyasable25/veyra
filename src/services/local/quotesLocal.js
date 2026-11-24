/**
 * Quotation requests — stored in one shared list so admins can review them.
 * Replace with API calls in a later phase.
 */
import { storage } from '../../utils/storage';

const KEY = 'quotes:all';
export const QUOTE_STATUSES = ['New', 'Contacted', 'Quoted', 'Closed'];

export const listQuotes = () => storage.get(KEY, []);
export const quotesForUser = (userId) => listQuotes().filter((q) => q.userId === userId);

export function addQuote(q) {
  const list = listQuotes();
  storage.set(KEY, [{ status: 'New', ...q }, ...list]);
}

export function updateQuote(ref, patch) {
  storage.set(KEY, listQuotes().map((q) => (q.ref === ref ? { ...q, ...patch } : q)));
}

export function deleteQuote(ref) {
  storage.set(KEY, listQuotes().filter((q) => q.ref !== ref));
}
