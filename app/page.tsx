'use client'

// ============================================================
// POKITO AI — v5 Premium
// Auth + Per-user limits + Premium Dark UI + Clipboard fix
// ============================================================

import React, {
  useState, useRef, useEffect, useCallback, useMemo,
} from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import {
  Send, Copy, Check, Trash2, Download, Settings, X,
  AlertCircle, Zap, Clock, MessageSquare, Menu,
  ChevronRight, Plus, Loader, LogOut, User, BarChart2,
  Eye, EyeOff, Lock, Mail, UserPlus, Code2, Hash,
  Sparkles, Moon, Sun, RefreshCw, ChevronDown, ChevronUp,
  Shield, TrendingUp,
} from 'lucide-react'
import type {
  ModelId, ChatMessage, AppSettings, Toast,
} from '@/types'
import {
  MODEL_CONFIGS, MODEL_ORDER, DEFAULT_SETTINGS,
  PROMPT_SUGGESTIONS, APP_META, UI,
} from '@/lib/constants'
import {
  generateId, cn, formatTimestamp, formatLatency,
  copyToClipboard, sanitizePrompt, truncateText,
  estimateWordCount, getSuccessfulResponseCount,
  getFastestModel, downloadAsMarkdown,
  saveToStorage, loadFromStorage, clearStorage,
} from '@/lib/utils'
import {
  register, login, logout, getSession,
  consumeMessage, getUserStats, getUserChatKey,
  type User as AuthUser,
} from '@/lib/auth'

// ============================================================
// ── TYPES
// ============================================================
interface CopiedState { [key: string]: boolean }
interface ExpandedMessages { [id: string]: boolean }
interface TabState { [id: string]: ModelId }

interface ChatSession {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}

// ============================================================
// ── AUTH MODAL
// ============================================================
function AuthModal({ onSuccess }: { onSuccess: (u: AuthUser) => void }) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 300))
    try {
      const result = mode === 'register'
        ? register(name, email, password)
        : login(email, password)
      if (result.ok) {
        onSuccess(result.user)
      } else {
        setError(result.error)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') submit()
  }

  return (
    <div className="auth-overlay">
      <div className="auth-card">
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 52, height: 52, borderRadius: 14,
            background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
            marginBottom: '1rem',
            boxShadow: '0 8px 24px rgba(99,102,241,0.35)',
          }}>
            <Sparkles size={24} color="white" />
          </div>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 22, fontWeight: 800, color: 'var(--text-1)',
            letterSpacing: '-0.5px',
          }}>Pokito AI</h1>
          <p style={{ color: 'var(--text-3)', fontSize: 12.5, marginTop: 4 }}>
            {mode === 'login' ? 'Sign in to your account' : 'Create a free account'}
          </p>
        </div>

        {/* Tabs */}
        <div style={{
          display: 'flex', background: 'var(--surface-2)',
          borderRadius: 10, padding: 3, marginBottom: '1.5rem',
          border: '1px solid var(--border)',
        }}>
          {(['login', 'register'] as const).map(m => (
            <button key={m} onClick={() => { setMode(m); setError('') }} style={{
              flex: 1, padding: '0.45rem',
              borderRadius: 8, border: 'none', cursor: 'pointer',
              fontSize: 12.5, fontWeight: 600, fontFamily: 'var(--font-sans)',
              transition: 'all 0.2s',
              background: mode === m ? 'var(--surface-1)' : 'transparent',
              color: mode === m ? 'var(--text-1)' : 'var(--text-3)',
              boxShadow: mode === m ? '0 1px 4px rgba(0,0,0,0.3)' : 'none',
            }}>
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        {/* Fields */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {mode === 'register' && (
            <div>
              <label style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, display: 'block' }}>
                Full Name
              </label>
              <div style={{ position: 'relative' }}>
                <User size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
                <input
                  className="input-field"
                  style={{ paddingLeft: '2rem' }}
                  placeholder="John Doe"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  onKeyDown={handleKey}
                />
              </div>
            </div>
          )}

          <div>
            <label style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, display: 'block' }}>
              Email Address
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input
                className="input-field"
                style={{ paddingLeft: '2rem' }}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={handleKey}
              />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 12, color: 'var(--text-3)', marginBottom: 6, display: 'block' }}>
              Password
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-3)' }} />
              <input
                className="input-field"
                style={{ paddingLeft: '2rem', paddingRight: '2.5rem' }}
                type={showPw ? 'text' : 'password'}
                placeholder={mode === 'register' ? 'Min. 6 characters' : 'Your password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={handleKey}
              />
              <button
                onClick={() => setShowPw(!showPw)}
                style={{
                  position: 'absolute', right: 10, top: '50%',
                  transform: 'translateY(-50%)', background: 'none',
                  border: 'none', cursor: 'pointer', color: 'var(--text-3)',
                  padding: 2,
                }}
              >
                {showPw ? <EyeOff size={13} /> : <Eye size={13} />}
              </button>
            </div>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            marginTop: '0.875rem', padding: '0.6rem 0.875rem',
            background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: 8, color: '#fca5a5', fontSize: 12.5,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <AlertCircle size={13} /> {error}
          </div>
        )}

        {/* Submit */}
        <button
          className="btn-primary"
          style={{ marginTop: '1.25rem' }}
          onClick={submit}
          disabled={loading}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Loader size={14} style={{ animation: 'spin 1s linear infinite' }} />
              {mode === 'login' ? 'Signing in…' : 'Creating account…'}
            </span>
          ) : (
            mode === 'login' ? 'Sign In' : 'Create Account'
          )}
        </button>

        {/* Free plan note */}
        {mode === 'register' && (
          <div style={{
            marginTop: '1rem', textAlign: 'center', fontSize: 11.5,
            color: 'var(--text-3)', display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 5,
          }}>
            <Shield size={11} /> Free plan · 20 messages per day
          </div>
        )}
      </div>
    </div>
  )
}

// ============================================================
// ── CODE BLOCK
// ============================================================
function CodeBlock({
  inline, className, children, ...props
}: {
  inline?: boolean; className?: string; children?: React.ReactNode; [k: string]: unknown
}): React.ReactElement {
  const [copied, setCopied] = useState(false)
  const match = /language-(\w+)/.exec(className || '')
  const language = match ? match[1] : ''
  const code = String(children).replace(/\n$/, '')

  const handleCopy = useCallback(async () => {
    try {
      await copyToClipboard(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // silently fail
    }
  }, [code])

  if (inline) {
    return <code className={className} {...(props as object)}>{children}</code>
  }

  return (
    <div style={{
      borderRadius: 10, overflow: 'hidden', margin: '0.75rem 0',
      border: '1px solid var(--border)',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0.5rem 0.875rem',
        background: 'var(--surface-3)',
        borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Code2 size={11} style={{ color: 'var(--text-3)' }} />
          <span style={{ fontSize: 11, color: 'var(--text-3)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {language || 'code'}
          </span>
        </div>
        <button
          onClick={handleCopy}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '0.25rem 0.6rem', borderRadius: 6,
            background: 'rgba(255,255,255,0.06)', border: '1px solid var(--border)',
            color: copied ? '#6ee7b7' : 'var(--text-3)',
            fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font-sans)',
            transition: 'all 0.15s',
          }}
        >
          {copied ? <><Check size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
        </button>
      </div>
      <SyntaxHighlighter
        style={vscDarkPlus}
        language={language}
        PreTag="div"
        customStyle={{
          margin: 0, padding: '1rem',
          background: 'rgba(9,9,15,0.97)',
          fontSize: 12.5,
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  )
}

// ============================================================
// ── MODEL RESPONSE PANEL
// ============================================================
function ModelResponsePanel({
  modelId, response, isCopied, onCopy,
}: {
  modelId: ModelId
  response: { status: string; text: string | null; errorMessage: string | null; latencyMs: number | null; tokensUsed?: number | null }
  isCopied: boolean
  onCopy: (text: string, key: string) => void
}) {
  const config = MODEL_CONFIGS[modelId]
  const isGemini = modelId === 'gemini'

  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      {/* Model badge */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.6rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: config.accentColor,
            boxShadow: `0 0 6px ${config.accentColor}`,
          }} />
          <span style={{ fontSize: 11.5, fontWeight: 600, color: config.accentColor }}>
            {config.shortName}
          </span>
          {response.latencyMs && (
            <span style={{
              fontSize: 10.5, color: 'var(--text-3)',
              background: 'var(--surface-3)', border: '1px solid var(--border)',
              borderRadius: 4, padding: '1px 5px',
            }}>
              {formatLatency(response.latencyMs)}
            </span>
          )}
        </div>
        {response.status === 'success' && response.text && (
          <button
            onClick={() => onCopy(response.text!, `${modelId}-resp`)}
            style={{
              display: 'flex', alignItems: 'center', gap: 4,
              background: 'none', border: 'none', cursor: 'pointer',
              color: isCopied ? '#6ee7b7' : 'var(--text-3)', fontSize: 11,
              fontFamily: 'var(--font-sans)', padding: '3px 6px',
              borderRadius: 5, transition: 'color 0.15s',
            }}
          >
            {isCopied ? <><Check size={10} /> Copied</> : <><Copy size={10} /> Copy</>}
          </button>
        )}
      </div>

      {/* Content */}
      {response.status === 'loading' ? (
        <div style={{ display: 'flex', gap: 5, paddingTop: 4 }}>
          {[0,1,2].map(i => (
            <div key={i} className="typing-dot" style={{ background: config.accentColor }} />
          ))}
        </div>
      ) : response.status === 'error' ? (
        <div style={{
          padding: '0.6rem 0.75rem', borderRadius: 8,
          background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.15)',
          color: '#fca5a5', fontSize: 12.5,
          display: 'flex', alignItems: 'flex-start', gap: 6,
        }}>
          <AlertCircle size={13} style={{ flexShrink: 0, marginTop: 1 }} />
          <span>{response.errorMessage || 'Something went wrong'}</span>
        </div>
      ) : response.text ? (
        <div className="prose-ai">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              code: CodeBlock as React.ComponentType<{
                inline?: boolean; className?: string; children?: React.ReactNode;
                [k: string]: unknown
              }>,
            }}
          >
            {response.text}
          </ReactMarkdown>
        </div>
      ) : null}
    </div>
  )
}

// ============================================================
// ── TOAST
// ============================================================
function ToastStack({ toasts, onDismiss }: { toasts: Toast[]; onDismiss: (id: string) => void }) {
  if (!toasts.length) return null
  const icons: Record<string, React.ReactNode> = {
    success: <Check size={13} />,
    error: <AlertCircle size={13} />,
    info: <Sparkles size={13} />,
    warning: <AlertCircle size={13} />,
  }
  return (
    <div style={{ position: 'fixed', top: 20, right: 20, zIndex: 300, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type}`} style={{ cursor: 'pointer' }} onClick={() => onDismiss(t.id)}>
          {icons[t.type]}
          <span style={{ flex: 1 }}>{t.message}</span>
          <X size={12} style={{ opacity: 0.5 }} />
        </div>
      ))}
    </div>
  )
}

// ============================================================
// ── LIMIT REACHED BANNER
// ============================================================
function LimitBanner({ user, resetTime }: { user: AuthUser; resetTime: string }) {
  return (
    <div className="limit-warning" style={{ margin: '0 1.25rem 1rem', textAlign: 'center' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4 }}>
        <Lock size={13} />
        <strong>Daily limit reached</strong>
      </div>
      <div style={{ fontSize: 12, opacity: 0.8 }}>
        You've used all {user.dailyLimit} messages for today.
        Your limit resets at midnight. Come back tomorrow!
      </div>
    </div>
  )
}

// ============================================================
// ── MAIN APP
// ============================================================
export default function PokitoApp() {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [authReady, setAuthReady] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [sessions, setSessions] = useState<ChatSession[]>([])
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [toasts, setToasts] = useState<Toast[]>([])
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [showSettings, setShowSettings] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [copiedStates, setCopiedStates] = useState<CopiedState>({})
  const [activeTabState, setActiveTabState] = useState<TabState>({})
  const [expandedMessages, setExpandedMessages] = useState<ExpandedMessages>({})
  const [usedToday, setUsedToday] = useState(0)
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // ── Init: restore session ──────────────────────────────────
  useEffect(() => {
    const u = getSession()
    setUser(u)
    setAuthReady(true)
    if (u) {
      const stats = getUserStats(u.id)
      if (stats) setUsedToday(stats.usedToday)
      loadUserChats(u.id)
    }
  }, [])

  const loadUserChats = (userId: string) => {
    const stored = loadFromStorage<ChatSession[]>(getUserChatKey(userId), [])
    setSessions(stored)
    if (stored.length > 0) {
      const latest = stored[stored.length - 1]
      setCurrentSessionId(latest.id)
      setMessages(latest.messages.map(m => ({
        ...m,
        timestamp: new Date(m.timestamp),
      })))
    } else {
      startNewSession(userId, false)
    }
  }

  const startNewSession = (userId?: string, addToList = true) => {
    const id = `sess_${Date.now()}`
    const session: ChatSession = {
      id, title: 'New Conversation',
      messages: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
    }
    setCurrentSessionId(id)
    setMessages([])
    if (addToList) {
      setSessions(prev => {
        const next = [...prev, session]
        saveToStorage(getUserChatKey(userId ?? user!.id), next)
        return next
      })
    }
    setSidebarOpen(false)
  }

  const saveCurrentSession = (msgs: ChatMessage[], sessId: string) => {
    if (!user) return
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === sessId)
      const title = msgs.find(m => m.role === 'user')?.content?.slice(0, 40) ?? 'New Conversation'
      const updated = { ...prev[idx < 0 ? 0 : idx], id: sessId, messages: msgs, title, updatedAt: new Date().toISOString() }
      const next = idx < 0 ? [updated] : prev.map(s => s.id === sessId ? updated : s)
      saveToStorage(getUserChatKey(user.id), next)
      return next
    })
  }

  // ── Scroll ─────────────────────────────────────────────────
  useEffect(() => {
    if (settings.autoScroll) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, settings.autoScroll])

  // ── Auto-resize textarea ───────────────────────────────────
  useEffect(() => {
    const ta = textareaRef.current
    if (!ta) return
    ta.style.height = 'auto'
    ta.style.height = Math.min(ta.scrollHeight, 180) + 'px'
  }, [prompt])

  // ── Toast helpers ──────────────────────────────────────────
  const addToast = useCallback((message: string, type: Toast['type'] = 'info') => {
    const id = generateId()
    setToasts(prev => [...prev, { id, type, message }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), UI.TOAST_DURATION)
  }, [])

  const dismissToast = (id: string) => setToasts(prev => prev.filter(t => t.id !== id))

  // ── Handle copy ────────────────────────────────────────────
  const handleCopy = useCallback((text: string, key: string) => {
    copyToClipboard(text)
      .then(() => {
        setCopiedStates(prev => ({ ...prev, [key]: true }))
        setTimeout(() => setCopiedStates(prev => ({ ...prev, [key]: false })), 2000)
        addToast('Copied to clipboard', 'success')
      })
      .catch(() => addToast('Could not copy', 'error'))
  }, [addToast])

  // ── Auth success ───────────────────────────────────────────
  const handleAuthSuccess = (u: AuthUser) => {
    setUser(u)
    const stats = getUserStats(u.id)
    if (stats) setUsedToday(stats.usedToday)
    loadUserChats(u.id)
    addToast(`Welcome back, ${u.name.split(' ')[0]}! 👋`, 'success')
  }

  // ── Logout ─────────────────────────────────────────────────
  const handleLogout = () => {
    logout()
    setUser(null)
    setMessages([])
    setSessions([])
    setCurrentSessionId(null)
    setShowProfileMenu(false)
    addToast('Signed out', 'info')
  }

  // ── Check limits ───────────────────────────────────────────
  const isAtLimit = user ? usedToday >= user.dailyLimit : false

  // ── Send message ───────────────────────────────────────────
  const handleSend = useCallback(async () => {
    if (!user || !prompt.trim() || isLoading) return
    if (isAtLimit) {
      addToast('Daily limit reached. Come back tomorrow!', 'warning')
      return
    }

    const usage = consumeMessage(user.id)
    if (!usage.allowed) {
      setUsedToday(user.dailyLimit)
      addToast('Daily limit reached!', 'warning')
      return
    }
    setUsedToday(prev => prev + 1)

    const userMsg: ChatMessage = {
      id: generateId(), role: 'user',
      content: sanitizePrompt(prompt), timestamp: new Date(),
    }

    const aiMsg: ChatMessage = {
      id: generateId(), role: 'assistant',
      content: '', timestamp: new Date(),
      isLoading: true,
      modelResponses: {
        gemini: { modelId: 'gemini', modelName: MODEL_CONFIGS.gemini.displayName, status: 'loading', text: null, errorMessage: null, latencyMs: null },
        llama:  { modelId: 'llama',  modelName: MODEL_CONFIGS.llama.displayName,  status: 'loading', text: null, errorMessage: null, latencyMs: null },
      },
    }

    const sessId = currentSessionId ?? `sess_${Date.now()}`
    if (!currentSessionId) setCurrentSessionId(sessId)
    setPrompt('')
    setIsLoading(true)

    const newMessages = [...messages, userMsg, aiMsg]
    setMessages(newMessages)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: userMsg.content,
          systemPrompt: settings.systemPrompt,
          temperature: settings.temperature,
          maxTokens: settings.maxTokens,
        }),
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const data = await res.json()

      const finalMessages = newMessages.map(m =>
        m.id === aiMsg.id
          ? { ...m, isLoading: false, modelResponses: data.responses }
          : m
      )
      setMessages(finalMessages)
      saveCurrentSession(finalMessages, sessId)
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error'
      setMessages(newMessages.map(m =>
        m.id === aiMsg.id ? {
          ...m, isLoading: false,
          modelResponses: {
            gemini: { modelId: 'gemini', modelName: MODEL_CONFIGS.gemini.displayName, status: 'error', text: null, errorMessage: errMsg, latencyMs: null },
            llama:  { modelId: 'llama',  modelName: MODEL_CONFIGS.llama.displayName,  status: 'error', text: null, errorMessage: errMsg, latencyMs: null },
          },
        } : m
      ))
      addToast('Request failed: ' + errMsg, 'error')
    } finally {
      setIsLoading(false)
    }
  }, [user, prompt, isLoading, isAtLimit, messages, currentSessionId, settings, addToast])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend() }
  }

  // ── Clear chat ─────────────────────────────────────────────
  const handleClear = () => {
    if (!window.confirm('Clear this conversation?')) return
    setMessages([])
    if (user) startNewSession(user.id)
    addToast('Conversation cleared', 'info')
  }

  // ── Export ─────────────────────────────────────────────────
  const handleExport = () => {
    if (!messages.length) { addToast('Nothing to export', 'warning'); return }
    downloadAsMarkdown(messages)
    addToast('Chat exported', 'success')
  }

  // ── Render ─────────────────────────────────────────────────
  if (!authReady) return null

  if (!user) return <AuthModal onSuccess={handleAuthSuccess} />

  const stats = getUserStats(user.id)
  const pct = stats ? (stats.usedToday / stats.dailyLimit) * 100 : 0

  return (
    <>
      {/* Ambient background orbs */}
      <div className="ambient-orb ambient-orb-1" />
      <div className="ambient-orb ambient-orb-2" />
      <div className="ambient-orb ambient-orb-3" />

      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      {/* ── HEADER ────────────────────────────────────────────── */}
      <header className="header">
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 1rem', height: 57,
          maxWidth: 1400, margin: '0 auto',
        }}>
          {/* Left: hamburger + logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-2)', padding: 4 }}
            >
              <Menu size={18} />
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(99,102,241,0.3)',
              }}>
                <Sparkles size={14} color="white" />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: 15, letterSpacing: '-0.3px' }}>
                Pokito AI
              </span>
            </div>
          </div>

          {/* Center: models indicator */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {MODEL_ORDER.map(id => (
              <div key={id} style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '0.2rem 0.6rem', borderRadius: 6, background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: MODEL_CONFIGS[id].accentColor }} />
                <span style={{ fontSize: 11, color: 'var(--text-2)', fontWeight: 500 }}>{MODEL_CONFIGS[id].shortName}</span>
              </div>
            ))}
          </div>

          {/* Right: usage + profile */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {/* Usage chip */}
            <div style={{
              padding: '0.2rem 0.6rem', borderRadius: 6,
              background: 'var(--surface-2)', border: '1px solid var(--border)',
              fontSize: 11, color: pct > 80 ? '#fca5a5' : 'var(--text-3)',
              display: 'flex', alignItems: 'center', gap: 5,
            }}>
              <Zap size={10} style={{ color: pct > 80 ? '#fca5a5' : 'var(--accent-text)' }} />
              {usedToday}/{user.dailyLimit}
            </div>

            {/* Profile */}
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setShowProfileMenu(!showProfileMenu)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  background: 'var(--surface-2)', border: '1px solid var(--border)',
                  borderRadius: 8, padding: '0.3rem 0.6rem',
                  cursor: 'pointer', color: 'var(--text-1)',
                }}
              >
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 9.5, fontWeight: 700, color: 'white',
                }}>
                  {user.avatar}
                </div>
                <span style={{ fontSize: 12, fontWeight: 500 }}>{user.name.split(' ')[0]}</span>
                <ChevronDown size={11} style={{ color: 'var(--text-3)' }} />
              </button>

              {showProfileMenu && (
                <div style={{
                  position: 'absolute', right: 0, top: '110%', zIndex: 200,
                  background: 'var(--surface-1)', border: '1px solid var(--border)',
                  borderRadius: 12, padding: '0.5rem',
                  minWidth: 200, boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                  animation: 'slide-up 0.2s ease',
                }}>
                  <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.4rem' }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-1)' }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{user.email}</div>
                  </div>

                  {/* Stats */}
                  <div style={{ padding: '0.5rem 0.75rem', marginBottom: '0.4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: 11 }}>
                      <span style={{ color: 'var(--text-3)' }}>Daily usage</span>
                      <span style={{ color: pct > 80 ? '#fca5a5' : 'var(--text-2)' }}>{usedToday}/{user.dailyLimit}</span>
                    </div>
                    <div className="usage-bar-track">
                      <div className="usage-bar-fill" style={{
                        width: `${Math.min(pct, 100)}%`,
                        background: pct > 80
                          ? 'linear-gradient(90deg, #f97316, #ef4444)'
                          : 'linear-gradient(90deg, #6366f1, #818cf8)',
                      }} />
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 4 }}>
                      Total: {user.totalMessages} messages · Plan: {user.plan}
                    </div>
                  </div>

                  <button
                    onClick={() => { setShowSettings(true); setShowProfileMenu(false) }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '0.4rem 0.75rem',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: 'var(--text-2)', fontSize: 12.5, borderRadius: 6,
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    <Settings size={13} /> Settings
                  </button>

                  <button
                    onClick={handleLogout}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      width: '100%', padding: '0.4rem 0.75rem',
                      background: 'none', border: 'none', cursor: 'pointer',
                      color: '#fca5a5', fontSize: 12.5, borderRadius: 6,
                      transition: 'all 0.15s',
                    }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239,68,68,0.08)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    <LogOut size={13} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* ── MAIN LAYOUT ─────────────────────────────────────────── */}
      <div className="chat-layout">
        {/* Sidebar overlay (mobile) */}
        {sidebarOpen && (
          <div
            onClick={() => setSidebarOpen(false)}
            style={{ position: 'absolute', inset: 0, zIndex: 49, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(2px)' }}
          />
        )}

        {/* ── SIDEBAR ──────────────────────────────── */}
        <aside className={cn('sidebar', sidebarOpen ? 'open' : '')} style={{ position: sidebarOpen ? 'absolute' : undefined }}>
          <div style={{ padding: '0.875rem 0.75rem', borderBottom: '1px solid var(--border)' }}>
            <button
              onClick={() => startNewSession()}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                width: '100%', padding: '0.55rem 0.75rem',
                background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(99,102,241,0.08))',
                border: '1px solid rgba(99,102,241,0.25)',
                borderRadius: 10, cursor: 'pointer',
                color: 'var(--accent-text)', fontSize: 12.5, fontWeight: 600,
                fontFamily: 'var(--font-sans)',
              }}
            >
              <Plus size={14} /> New Conversation
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '0.5rem' }}>
            {sessions.length === 0 ? (
              <div style={{ padding: '2rem 1rem', textAlign: 'center', color: 'var(--text-3)', fontSize: 12 }}>
                No conversations yet
              </div>
            ) : (
              [...sessions].reverse().map(s => (
                <div
                  key={s.id}
                  className={cn('chat-item', s.id === currentSessionId && 'active')}
                  onClick={() => {
                    setCurrentSessionId(s.id)
                    setMessages(s.messages.map(m => ({ ...m, timestamp: new Date(m.timestamp) })))
                    setSidebarOpen(false)
                  }}
                >
                  <MessageSquare size={12} style={{ flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.title}</span>
                </div>
              ))
            )}
          </div>

          {/* Sidebar footer */}
          <div style={{ padding: '0.75rem', borderTop: '1px solid var(--border)' }}>
            <div style={{ marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', fontSize: 11 }}>
              <span style={{ color: 'var(--text-3)' }}>Today's usage</span>
              <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>{usedToday}/{user.dailyLimit}</span>
            </div>
            <div className="usage-bar-track">
              <div className="usage-bar-fill" style={{
                width: `${Math.min(pct, 100)}%`,
                background: pct > 80
                  ? 'linear-gradient(90deg, #f97316, #ef4444)'
                  : 'linear-gradient(90deg, #6366f1, #818cf8)',
              }} />
            </div>
          </div>
        </aside>

        {/* ── CHAT AREA ─────────────────────────────── */}
        <main style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', minWidth: 0 }}>
          {/* Toolbar */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '0.5rem 1rem', borderBottom: '1px solid var(--border)',
            background: 'rgba(15,15,26,0.5)',
          }}>
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
              {messages.filter(m => m.role === 'user').length} messages
            </span>
            <div style={{ display: 'flex', gap: 6 }}>
              {messages.length > 0 && (
                <>
                  <button className="btn-ghost" onClick={handleExport} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Download size={11} /> Export
                  </button>
                  <button className="btn-ghost" onClick={handleClear} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Trash2 size={11} /> Clear
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Messages area */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
            {messages.length === 0 ? (
              /* Empty state */
              <div style={{ textAlign: 'center', paddingTop: '4rem', maxWidth: 600, margin: '0 auto' }}>
                <div style={{
                  width: 64, height: 64, borderRadius: 18,
                  background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(99,102,241,0.08))',
                  border: '1px solid rgba(99,102,241,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 1.25rem',
                }}>
                  <Sparkles size={28} style={{ color: 'var(--accent-text)' }} />
                </div>
                <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 20, marginBottom: 8, letterSpacing: '-0.3px' }}>
                  Ask anything
                </h2>
                <p style={{ color: 'var(--text-2)', fontSize: 13.5, marginBottom: '2rem', lineHeight: 1.6 }}>
                  Get simultaneous responses from <strong style={{ color: 'var(--text-1)' }}>Gemini 2.5</strong> and <strong style={{ color: 'var(--text-1)' }}>Llama 3.3</strong>. Compare perspectives, pick the best.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.6rem', maxWidth: 480, margin: '0 auto' }}>
                  {PROMPT_SUGGESTIONS.slice(0, 4).map(s => (
                    <button
                      key={s.id}
                      onClick={() => setPrompt(s.prompt)}
                      style={{
                        padding: '0.65rem 0.875rem', textAlign: 'left',
                        background: 'var(--surface-1)', border: '1px solid var(--border)',
                        borderRadius: 10, cursor: 'pointer',
                        transition: 'all 0.2s',
                        color: 'var(--text-2)', fontSize: 12.5,
                        fontFamily: 'var(--font-sans)',
                      }}
                      onMouseEnter={e => {
                        e.currentTarget.style.borderColor = 'rgba(99,102,241,0.35)'
                        e.currentTarget.style.color = 'var(--text-1)'
                        e.currentTarget.style.background = 'rgba(99,102,241,0.06)'
                      }}
                      onMouseLeave={e => {
                        e.currentTarget.style.borderColor = 'var(--border)'
                        e.currentTarget.style.color = 'var(--text-2)'
                        e.currentTarget.style.background = 'var(--surface-1)'
                      }}
                    >
                      <span style={{ fontSize: 14, marginBottom: 4, display: 'block' }}>{s.icon}</span>
                      <span style={{ fontWeight: 500, display: 'block', fontSize: 12 }}>{s.title}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map(msg => (
                <div
                  key={msg.id}
                  style={{
                    marginBottom: '1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: msg.role === 'user' ? '80%' : '100%',
                    marginLeft: msg.role === 'user' ? 'auto' : 0,
                  }}
                >
                  {msg.role === 'user' ? (
                    /* User message */
                    <div>
                      <div className="msg-user" style={{ padding: '0.75rem 1rem', display: 'inline-block' }}>
                        <p style={{ fontSize: 14, lineHeight: 1.55, color: 'var(--text-1)', whiteSpace: 'pre-wrap' }}>
                          {msg.content}
                        </p>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 4, gap: 8 }}>
                        <span style={{ fontSize: 10.5, color: 'var(--text-3)' }}>{formatTimestamp(msg.timestamp)}</span>
                        <button onClick={() => handleCopy(msg.content, `user-${msg.id}`)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)', fontSize: 10.5, display: 'flex', alignItems: 'center', gap: 3, fontFamily: 'var(--font-sans)' }}>
                          {copiedStates[`user-${msg.id}`] ? <><Check size={9} /> Copied</> : <><Copy size={9} /> Copy</>}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* AI message */
                    <div style={{ width: '100%' }}>
                      {/* Tab selector */}
                      {msg.modelResponses && (
                        <div style={{ display: 'flex', gap: 5, marginBottom: '0.6rem' }}>
                          {MODEL_ORDER.map(id => {
                            const active = (activeTabState[msg.id] ?? MODEL_ORDER[0]) === id
                            return (
                              <button
                                key={id}
                                onClick={() => setActiveTabState(prev => ({ ...prev, [msg.id]: id }))}
                                className={cn('model-tab', active && `active-${id}`)}
                              >
                                <div style={{ width: 5, height: 5, borderRadius: '50%', background: MODEL_CONFIGS[id].accentColor, flexShrink: 0 }} />
                                {MODEL_CONFIGS[id].shortName}
                              </button>
                            )
                          })}
                          {/* Compare mode toggle */}
                          <button
                            onClick={() => setActiveTabState(prev => ({ ...prev, [msg.id]: prev[msg.id] === 'compare' as unknown as ModelId ? MODEL_ORDER[0] : 'compare' as unknown as ModelId }))}
                            className={cn('model-tab', (activeTabState[msg.id] as unknown as string) === 'compare' && 'active-gemini')}
                          >
                            <BarChart2 size={10} /> Compare
                          </button>
                        </div>
                      )}

                      {/* Response content */}
                      <div className="msg-ai" style={{ padding: '1rem' }}>
                        {msg.isLoading ? (
                          <div style={{ display: 'flex', gap: 8 }}>
                            {MODEL_ORDER.map(id => (
                              <div key={id} style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8, padding: '0.5rem 0' }}>
                                <div style={{ width: 5, height: 5, borderRadius: '50%', background: MODEL_CONFIGS[id].accentColor }} />
                                <div style={{ display: 'flex', gap: 4 }}>
                                  {[0,1,2].map(i => <div key={i} className="typing-dot" style={{ background: MODEL_CONFIGS[id].accentColor }} />)}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : msg.modelResponses ? (
                          (activeTabState[msg.id] as unknown as string) === 'compare' ? (
                            /* Side-by-side compare */
                            <div style={{ display: 'flex', gap: '1.25rem' }}>
                              {MODEL_ORDER.map(id => (
                                <div key={id} style={{ flex: 1, minWidth: 0, borderRight: id === MODEL_ORDER[0] ? '1px solid var(--border)' : 'none', paddingRight: id === MODEL_ORDER[0] ? '1.25rem' : 0 }}>
                                  <ModelResponsePanel
                                    modelId={id}
                                    response={msg.modelResponses![id]}
                                    isCopied={!!copiedStates[`${id}-resp`]}
                                    onCopy={handleCopy}
                                  />
                                </div>
                              ))}
                            </div>
                          ) : (
                            /* Single tab view */
                            <ModelResponsePanel
                              modelId={activeTabState[msg.id] ?? MODEL_ORDER[0]}
                              response={msg.modelResponses[activeTabState[msg.id] ?? MODEL_ORDER[0]]}
                              isCopied={!!copiedStates[`${activeTabState[msg.id] ?? MODEL_ORDER[0]}-resp`]}
                              onCopy={handleCopy}
                            />
                          )
                        ) : null}
                      </div>
                      <span style={{ fontSize: 10.5, color: 'var(--text-3)', marginTop: 4, display: 'block' }}>
                        {formatTimestamp(msg.timestamp)}
                      </span>
                    </div>
                  )}
                </div>
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* ── LIMIT BANNER ──── */}
          {isAtLimit && <LimitBanner user={user} resetTime="midnight" />}

          {/* ── PROMPT BAR ──────── */}
          <div className="prompt-bar">
            <div style={{ display: 'flex', gap: '0.625rem', alignItems: 'flex-end', maxWidth: 900, margin: '0 auto' }}>
              <textarea
                ref={textareaRef}
                className="prompt-textarea"
                placeholder={isAtLimit ? 'Daily limit reached — come back tomorrow' : 'Ask both models anything…'}
                value={prompt}
                onChange={e => setPrompt(e.target.value)}
                onKeyDown={handleKey}
                disabled={isAtLimit || isLoading}
                rows={1}
                style={{ flex: 1 }}
              />
              <button
                className="send-btn"
                onClick={handleSend}
                disabled={!prompt.trim() || isLoading || isAtLimit}
              >
                {isLoading
                  ? <><Loader size={13} style={{ animation: 'spin 1s linear infinite' }} /> Thinking</>
                  : <><Send size={13} /> Send</>
                }
              </button>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.4rem', maxWidth: 900, margin: '0.4rem auto 0', fontSize: 10.5, color: 'var(--text-3)' }}>
              <span>Enter ↵ to send · Shift+Enter for newline</span>
              <span style={{ color: prompt.length > UI.MAX_PROMPT_LENGTH * 0.9 ? '#fca5a5' : undefined }}>
                {prompt.length}/{UI.MAX_PROMPT_LENGTH}
              </span>
            </div>
          </div>
        </main>
      </div>

      {/* ── SETTINGS MODAL ──────────────────────────────────────── */}
      {showSettings && (
        <div className="auth-overlay" onClick={e => { if (e.target === e.currentTarget) setShowSettings(false) }}>
          <div className="auth-card" style={{ maxWidth: 480 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 17 }}>Settings</h2>
              <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-3)' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Temperature */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>Temperature</span>
                  <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}>{settings.temperature}</span>
                </div>
                <input type="range" min="0" max="2" step="0.1"
                  value={settings.temperature}
                  onChange={e => setSettings(s => ({ ...s, temperature: parseFloat(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#6366f1' }}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--text-3)', marginTop: 3 }}>
                  <span>Precise</span><span>Balanced</span><span>Creative</span>
                </div>
              </div>

              {/* Max tokens */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 12 }}>
                  <span style={{ color: 'var(--text-2)', fontWeight: 500 }}>Max Tokens</span>
                  <span style={{ color: 'var(--accent-text)', fontWeight: 600 }}>{settings.maxTokens}</span>
                </div>
                <input type="range" min="256" max="4096" step="256"
                  value={settings.maxTokens}
                  onChange={e => setSettings(s => ({ ...s, maxTokens: parseInt(e.target.value) }))}
                  style={{ width: '100%', accentColor: '#6366f1' }}
                />
              </div>

              {/* System prompt */}
              <div>
                <label style={{ display: 'block', color: 'var(--text-2)', fontWeight: 500, fontSize: 12, marginBottom: 6 }}>
                  System Prompt
                </label>
                <textarea
                  className="input-field"
                  value={settings.systemPrompt}
                  onChange={e => setSettings(s => ({ ...s, systemPrompt: e.target.value }))}
                  rows={3}
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Toggles */}
              {([
                ['autoScroll', 'Auto-scroll to new messages'],
                ['showLatency', 'Show response latency'],
              ] as [keyof AppSettings, string][]).map(([key, label]) => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-2)', fontSize: 12.5 }}>{label}</span>
                  <button
                    onClick={() => setSettings(s => ({ ...s, [key]: !s[key] }))}
                    style={{
                      width: 36, height: 20, borderRadius: 10,
                      background: settings[key] ? '#6366f1' : 'var(--surface-3)',
                      border: '1px solid var(--border)',
                      cursor: 'pointer', position: 'relative', transition: 'background 0.2s',
                    }}
                  >
                    <span style={{
                      position: 'absolute', top: 2,
                      left: settings[key] ? 18 : 2,
                      width: 14, height: 14, borderRadius: '50%',
                      background: 'white', transition: 'left 0.2s',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.4)',
                    }} />
                  </button>
                </div>
              ))}
            </div>

            <button className="btn-primary" style={{ marginTop: '1.5rem' }} onClick={() => setShowSettings(false)}>
              Save Settings
            </button>
          </div>
        </div>
      )}

      {/* Close profile menu on outside click */}
      {showProfileMenu && (
        <div onClick={() => setShowProfileMenu(false)} style={{ position: 'fixed', inset: 0, zIndex: 150 }} />
      )}
    </>
  )
}
