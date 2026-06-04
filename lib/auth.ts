// ============================================================
// POKITO AI — Auth System (localStorage-based, no backend needed)
// Each user has: profile, chat history, usage limits
// ============================================================

export interface User {
  id: string
  email: string
  name: string
  avatar: string        // initials-based
  plan: 'free' | 'pro'
  createdAt: string
  // Usage tracking
  dailyLimit: number    // messages per day
  usedToday: number
  lastResetDate: string // YYYY-MM-DD
  totalMessages: number
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
}

const USERS_KEY = 'pokito_users_db'
const SESSION_KEY = 'pokito_session'

// ------------------------------------------------------------------
// Helpers
// ------------------------------------------------------------------
function getTodayStr(): string {
  return new Date().toISOString().split('T')[0]
}

function hashPassword(pass: string): string {
  // Simple deterministic hash for demo — not cryptographic
  let h = 0
  for (let i = 0; i < pass.length; i++) {
    h = (Math.imul(31, h) + pass.charCodeAt(i)) | 0
  }
  return 'ph_' + Math.abs(h).toString(36)
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .toUpperCase()
    .substring(0, 2)
}

// ------------------------------------------------------------------
// DB helpers (localStorage)
// ------------------------------------------------------------------
interface UsersDB {
  [email: string]: User & { passwordHash: string }
}

function readDB(): UsersDB {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

function writeDB(db: UsersDB): void {
  localStorage.setItem(USERS_KEY, JSON.stringify(db))
}

// ------------------------------------------------------------------
// Session
// ------------------------------------------------------------------
export function getSession(): User | null {
  try {
    const s = localStorage.getItem(SESSION_KEY)
    if (!s) return null
    const { userId } = JSON.parse(s)
    const db = readDB()
    // Find user by id
    const entry = Object.values(db).find((u) => u.id === userId)
    if (!entry) return null
    const { passwordHash: _, ...user } = entry
    return resetDailyIfNeeded(user)
  } catch {
    return null
  }
}

function resetDailyIfNeeded(user: User): User {
  const today = getTodayStr()
  if (user.lastResetDate !== today) {
    user.usedToday = 0
    user.lastResetDate = today
    // Persist reset
    const db = readDB()
    const entry = Object.values(db).find((u) => u.id === user.id)
    if (entry) {
      entry.usedToday = 0
      entry.lastResetDate = today
      writeDB(db)
    }
  }
  return user
}

export function saveSession(userId: string): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }))
}

export function clearSession(): void {
  localStorage.removeItem(SESSION_KEY)
}

// ------------------------------------------------------------------
// Auth Operations
// ------------------------------------------------------------------
export type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: string }

export function register(name: string, email: string, password: string): AuthResult {
  if (!name.trim()) return { ok: false, error: 'Name is required' }
  if (!email.includes('@')) return { ok: false, error: 'Invalid email address' }
  if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters' }

  const db = readDB()
  const key = email.toLowerCase().trim()

  if (db[key]) return { ok: false, error: 'This email is already registered' }

  const today = getTodayStr()
  const user: User = {
    id: `u_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
    email: key,
    name: name.trim(),
    avatar: getInitials(name),
    plan: 'free',
    createdAt: new Date().toISOString(),
    dailyLimit: 20,
    usedToday: 0,
    lastResetDate: today,
    totalMessages: 0,
  }

  db[key] = { ...user, passwordHash: hashPassword(password) }
  writeDB(db)
  saveSession(user.id)
  return { ok: true, user }
}

export function login(email: string, password: string): AuthResult {
  const db = readDB()
  const key = email.toLowerCase().trim()
  const entry = db[key]

  if (!entry) return { ok: false, error: 'No account found with this email' }
  if (entry.passwordHash !== hashPassword(password))
    return { ok: false, error: 'Incorrect password' }

  const { passwordHash: _, ...user } = entry
  const fresh = resetDailyIfNeeded(user)
  saveSession(fresh.id)
  return { ok: true, user: fresh }
}

export function logout(): void {
  clearSession()
}

// ------------------------------------------------------------------
// Usage tracking
// ------------------------------------------------------------------
export function consumeMessage(userId: string): { allowed: boolean; remaining: number } {
  const db = readDB()
  const entry = Object.values(db).find((u) => u.id === userId)
  if (!entry) return { allowed: false, remaining: 0 }

  // Reset if new day
  const today = getTodayStr()
  if (entry.lastResetDate !== today) {
    entry.usedToday = 0
    entry.lastResetDate = today
  }

  if (entry.usedToday >= entry.dailyLimit) {
    writeDB(db)
    return { allowed: false, remaining: 0 }
  }

  entry.usedToday += 1
  entry.totalMessages += 1
  writeDB(db)
  return { allowed: true, remaining: entry.dailyLimit - entry.usedToday }
}

export function getUserStats(userId: string): Pick<User, 'dailyLimit' | 'usedToday' | 'totalMessages' | 'plan'> | null {
  const db = readDB()
  const entry = Object.values(db).find((u) => u.id === userId)
  if (!entry) return null
  const today = getTodayStr()
  const usedToday = entry.lastResetDate === today ? entry.usedToday : 0
  return {
    dailyLimit: entry.dailyLimit,
    usedToday,
    totalMessages: entry.totalMessages,
    plan: entry.plan,
  }
}

// ------------------------------------------------------------------
// Per-user chat storage
// ------------------------------------------------------------------
export function getUserChatKey(userId: string): string {
  return `pokito_chat_${userId}`
}
