/**
 * Authentication service — browser-only implementation for Phase 1.
 *
 * Accounts live in localStorage with salted SHA-256 password hashes.
 * Every function has the same shape a real API would have, so Phase 3
 * can swap the bodies for fetch() calls without touching the UI.
 *
 * NOTE: browser storage is not a secure place for credentials. This is
 * suitable for a prototype / college demo, not for production.
 */
import sha256 from '../../utils/sha256';
import { storage } from '../../utils/storage';
import { uid } from '../../utils/helpers';

const USERS_KEY = 'auth:users';
const SESSION_KEY = 'auth:session';
const SESSION_DAYS = 7;

/** Default administrator, created once on first load. Change the password after first sign-in. */
export const DEFAULT_ADMIN = { name: 'Veyra Admin', email: 'admin@veyra.com', password: 'Admin@123' };

export class AuthError extends Error {
  constructor(message, field) {
    super(message);
    this.field = field;
  }
}

const hash = (password, salt) => sha256(`${salt}::${password}`);
const normEmail = (e) => String(e || '').trim().toLowerCase();
const initialsOf = (name) =>
  String(name || '?')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Strips secrets before a user object leaves this module */
export const publicUser = (u) => {
  if (!u) return null;
  const { passwordHash, salt, ...rest } = u;
  return rest;
};

function readUsers() {
  return storage.get(USERS_KEY, []);
}
function writeUsers(users) {
  storage.set(USERS_KEY, users);
}

function makeUser({ name, email, phone = '', city = '', password, role = 'user' }) {
  const salt = uid('s');
  const now = new Date().toISOString();
  return {
    id: uid('usr'),
    name: name.trim(),
    initials: initialsOf(name),
    email: normEmail(email),
    phone: phone.trim(),
    city: city.trim(),
    homeType: '',
    bio: '',
    role,
    status: 'active',
    salt,
    passwordHash: hash(password, salt),
    createdAt: now,
    lastLoginAt: null,
  };
}

/** Ensures the default admin exists. Safe to call on every load. */
export function ensureSeedAdmin() {
  const users = readUsers();
  if (!users.some((u) => u.role === 'admin')) {
    writeUsers([...users, makeUser({ ...DEFAULT_ADMIN, role: 'admin' })]);
  }
}

/* ---------- Validation ---------- */
export function passwordProblems(pw) {
  const issues = [];
  if (pw.length < 8) issues.push('at least 8 characters');
  if (!/[A-Za-z]/.test(pw)) issues.push('a letter');
  if (!/\d/.test(pw)) issues.push('a number');
  return issues;
}

export function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (pw.length >= 12) score++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(4, score);
}

export const isEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e).trim());
export const isIndianMobile = (p) => /^[6-9]\d{9}$/.test(String(p).replace(/\D/g, '').slice(-10)) && String(p).replace(/\D/g, '').length >= 10;

/* ---------- Session ---------- */
function startSession(user, remember) {
  const session = { userId: user.id, expiresAt: Date.now() + SESSION_DAYS * 864e5, remember: Boolean(remember) };
  if (remember) {
    storage.set(SESSION_KEY, session);
    try { window.sessionStorage.removeItem('veyra:' + SESSION_KEY); } catch { /* ignore */ }
  } else {
    storage.remove(SESSION_KEY);
    try { window.sessionStorage.setItem('veyra:' + SESSION_KEY, JSON.stringify(session)); } catch { /* ignore */ }
  }
}

function readSession() {
  let s = storage.get(SESSION_KEY, null);
  if (!s) {
    try {
      s = JSON.parse(window.sessionStorage.getItem('veyra:' + SESSION_KEY) || 'null');
    } catch {
      s = null;
    }
  }
  if (!s || s.expiresAt < Date.now()) return null;
  return s;
}

export function getCurrentUser() {
  const s = readSession();
  if (!s) return null;
  const u = readUsers().find((x) => x.id === s.userId);
  if (!u || u.status !== 'active') {
    logout();
    return null;
  }
  return publicUser(u);
}

export function logout() {
  storage.remove(SESSION_KEY);
  try { window.sessionStorage.removeItem('veyra:' + SESSION_KEY); } catch { /* ignore */ }
}

/* ---------- Account actions ---------- */
export function register({ name, email, phone, city, password }, { remember = true } = {}) {
  if (!name || name.trim().length < 2) throw new AuthError('Please enter your full name', 'name');
  if (!isEmail(email)) throw new AuthError('Please enter a valid email address', 'email');
  if (phone && !isIndianMobile(phone)) throw new AuthError('Enter a valid 10-digit mobile number', 'phone');
  const problems = passwordProblems(password || '');
  if (problems.length) throw new AuthError(`Password needs ${problems.join(', ')}`, 'password');
  const users = readUsers();
  if (users.some((u) => u.email === normEmail(email))) throw new AuthError('An account with this email already exists', 'email');
  const user = makeUser({ name, email, phone: phone || '', city: city || '', password });
  user.lastLoginAt = new Date().toISOString();
  writeUsers([...users, user]);
  startSession(user, remember);
  return publicUser(user);
}

export function login(email, password, { remember = true } = {}) {
  const users = readUsers();
  const u = users.find((x) => x.email === normEmail(email));
  if (!u || u.passwordHash !== hash(password, u.salt)) throw new AuthError('Incorrect email or password');
  if (u.status !== 'active') throw new AuthError('This account has been suspended. Please contact support.');
  u.lastLoginAt = new Date().toISOString();
  writeUsers(users);
  startSession(u, remember);
  return publicUser(u);
}

export function updateProfile(userId, patch) {
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('Account not found');
  if (patch.name != null && patch.name.trim().length < 2) throw new AuthError('Name is too short', 'name');
  if (patch.email != null) {
    if (!isEmail(patch.email)) throw new AuthError('Enter a valid email address', 'email');
    if (users.some((x) => x.id !== userId && x.email === normEmail(patch.email))) throw new AuthError('That email is already in use', 'email');
  }
  if (patch.phone && !isIndianMobile(patch.phone)) throw new AuthError('Enter a valid 10-digit mobile number', 'phone');
  const allowed = ['name', 'email', 'phone', 'city', 'homeType', 'bio', 'avatar'];
  allowed.forEach((k) => {
    if (patch[k] === undefined) return;
    if (k === 'avatar') u.avatar = patch.avatar || null;
    else if (patch[k] != null) u[k] = k === 'email' ? normEmail(patch[k]) : String(patch[k]).trim();
  });
  u.initials = initialsOf(u.name);
  writeUsers(users);
  return publicUser(u);
}

export function changePassword(userId, current, next) {
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('Account not found');
  if (u.passwordHash !== hash(current, u.salt)) throw new AuthError('Current password is incorrect', 'current');
  const problems = passwordProblems(next);
  if (problems.length) throw new AuthError(`New password needs ${problems.join(', ')}`, 'next');
  u.salt = uid('s');
  u.passwordHash = hash(next, u.salt);
  writeUsers(users);
}

export function deleteOwnAccount(userId, password) {
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('Account not found');
  if (u.passwordHash !== hash(password, u.salt)) throw new AuthError('Password is incorrect', 'password');
  if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length === 1) throw new AuthError('You are the only admin. Promote another admin first.');
  writeUsers(users.filter((x) => x.id !== userId));
  clearUserData(userId);
  logout();
}

/* ---------- Admin ---------- */
function assertAdmin(actorId) {
  const actor = readUsers().find((x) => x.id === actorId);
  if (!actor || actor.role !== 'admin') throw new AuthError('Admin access required');
  return actor;
}

export function listUsers(actorId) {
  assertAdmin(actorId);
  return readUsers().map(publicUser);
}

export function adminUpdateUser(actorId, userId, patch) {
  assertAdmin(actorId);
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('User not found');
  const admins = users.filter((x) => x.role === 'admin' && x.status === 'active');
  if (userId === actorId && (patch.role === 'user' || patch.status === 'suspended')) throw new AuthError("You can't demote or suspend your own account");
  if (u.role === 'admin' && (patch.role === 'user' || patch.status === 'suspended') && admins.length <= 1) throw new AuthError('There must be at least one active admin');
  if (patch.role) u.role = patch.role;
  if (patch.status) u.status = patch.status;
  writeUsers(users);
  return publicUser(u);
}

/** Sets a temporary password and returns it so the admin can share it */
export function adminResetPassword(actorId, userId) {
  assertAdmin(actorId);
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('User not found');
  const temp = `Veyra-${Math.random().toString(36).slice(2, 6)}${Math.floor(10 + Math.random() * 89)}`;
  u.salt = uid('s');
  u.passwordHash = hash(temp, u.salt);
  writeUsers(users);
  return temp;
}

export function adminDeleteUser(actorId, userId) {
  assertAdmin(actorId);
  if (actorId === userId) throw new AuthError("You can't delete your own account from here");
  const users = readUsers();
  const u = users.find((x) => x.id === userId);
  if (!u) throw new AuthError('User not found');
  if (u.role === 'admin' && users.filter((x) => x.role === 'admin').length <= 1) throw new AuthError('There must be at least one admin');
  writeUsers(users.filter((x) => x.id !== userId));
  clearUserData(userId);
}

/** Reads another user's saved data (admin overview). */
export function readUserData(userId, key, fallback) {
  return storage.get(`u:${userId}:${key}`, fallback);
}

export function clearUserData(userId) {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(`veyra:u:${userId}:`))
      .forEach((k) => window.localStorage.removeItem(k));
  } catch {
    /* ignore */
  }
}

/* ---------- Password reset requests (reviewed by admins) ---------- */
const RESET_KEY = 'auth:resetRequests';

/** Always succeeds from the visitor's point of view, so emails can't be probed */
export function requestPasswordReset(email) {
  const e = normEmail(email);
  if (!isEmail(e)) throw new AuthError('Please enter a valid email address', 'email');
  const exists = readUsers().some((u) => u.email === e);
  if (exists) {
    const list = storage.get(RESET_KEY, []).filter((r) => r.email !== e);
    storage.set(RESET_KEY, [{ email: e, requestedAt: new Date().toISOString() }, ...list]);
  }
}

export function listResetRequests(actorId) {
  assertAdmin(actorId);
  return storage.get(RESET_KEY, []);
}

export function resolveResetRequest(actorId, email) {
  assertAdmin(actorId);
  storage.set(RESET_KEY, storage.get(RESET_KEY, []).filter((r) => r.email !== email));
}
