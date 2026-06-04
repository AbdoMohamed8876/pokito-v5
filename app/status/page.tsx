'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { RefreshCw, Check, X, Activity, ArrowLeft } from 'lucide-react'

interface ModelStatus { configured: boolean; provider: string }
interface HealthResponse {
  status: 'ready' | 'degraded'
  app: string
  version: string
  models: {
    'gemini-2.5-flash-preview-05-20': ModelStatus
    'llama-3.3-70b-versatile': ModelStatus
  }
  timestamp: string
}

const MODEL_DISPLAY = {
  'gemini-2.5-flash-preview-05-20': { name: 'Gemini 2.5 Flash', color: '#4f9ef8', short: 'G', envKey: 'GOOGLE_GEMINI_API_KEY' },
  'llama-3.3-70b-versatile':        { name: 'Llama 3.3 70B',    color: '#f97316', short: 'L', envKey: 'GROQ_API_KEY' },
}

export default function StatusPage() {
  const [health, setHealth] = useState<HealthResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [lastChecked, setLastChecked] = useState<Date | null>(null)

  const checkHealth = async () => {
    setLoading(true); setError(null)
    try {
      const res = await fetch('/api/chat', { method: 'GET' })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setHealth(await res.json())
      setLastChecked(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach API')
    } finally { setLoading(false) }
  }

  useEffect(() => {
    checkHealth()
    const t = setInterval(checkHealth, 30_000)
    return () => clearInterval(t)
  }, [])

  const isReady = health?.status === 'ready'
  const configuredCount = health ? Object.values(health.models).filter((m) => m.configured).length : 0

  return (
    <div className="min-h-screen bg-[#070711] flex items-center justify-center p-6">
      <div className="fixed inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(79,158,248,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(79,158,248,0.03) 1px, transparent 1px)', backgroundSize: '40px 40px' }} aria-hidden="true" />
      <div className="relative w-full max-w-md">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-400 transition-colors mb-6 font-mono">
          <ArrowLeft size={14} /> Back to Pokito AI
        </Link>
        <div className="rounded-2xl overflow-hidden border" style={{ background: 'rgba(11,11,25,0.97)', borderColor: isReady ? 'rgba(79,158,248,0.2)' : 'rgba(239,68,68,0.2)', boxShadow: isReady ? '0 0 40px rgba(79,158,248,0.08)' : '0 0 40px rgba(239,68,68,0.08)' }}>
          <div className="px-6 py-5 border-b flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            <div>
              <h1 className="text-base font-black tracking-widest text-slate-200" style={{ fontFamily: 'monospace' }}>POKITO AI — SYSTEM STATUS</h1>
              <p className="text-xs text-slate-600 mt-0.5 font-mono">v{health?.version ?? '—'} · Gemini 2.5 Flash + Llama 3.3 70B</p>
            </div>
            <button onClick={checkHealth} disabled={loading} className="w-9 h-9 rounded-lg flex items-center justify-center text-slate-500 hover:text-blue-400 hover:bg-blue-950/30 border border-white/5 transition-all" aria-label="Refresh">
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
          <div className="px-6 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.05)' }}>
            {loading && !health ? (
              <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-slate-700 animate-pulse" /><span className="text-sm text-slate-500 font-mono">Checking systems...</span></div>
            ) : error ? (
              <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full bg-red-500" /><span className="text-sm text-red-400 font-mono">API Unreachable: {error}</span></div>
            ) : (
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${isReady ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400 animate-pulse'}`} />
                  <div>
                    <p className="text-sm font-bold" style={{ color: isReady ? '#34d399' : '#fbbf24', fontFamily: 'monospace' }}>{isReady ? '✓ ALL SYSTEMS OPERATIONAL' : '⚠ PARTIALLY CONFIGURED'}</p>
                    <p className="text-xs text-slate-600 font-mono mt-0.5">{configuredCount}/2 models configured</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-700 font-mono"><Activity size={11} className="text-emerald-500" /><span>{configuredCount * 50}%</span></div>
              </div>
            )}
          </div>
          <div className="p-6 space-y-3">
            {Object.entries(MODEL_DISPLAY).map(([key, display]) => {
              const mk = key as keyof typeof MODEL_DISPLAY
              const configured = health?.models[mk]?.configured ?? false
              return (
                <div key={key} className="flex items-center gap-4 p-4 rounded-xl border transition-all" style={{ background: configured ? `${display.color}06` : 'rgba(255,255,255,0.02)', borderColor: configured ? `${display.color}20` : 'rgba(255,255,255,0.05)' }}>
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-black shrink-0" style={{ background: `${display.color}15`, border: `1px solid ${display.color}30`, color: display.color, fontFamily: 'monospace' }}>{display.short}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-300">{display.name}</p>
                    <p className="text-xs text-slate-600 font-mono">{display.envKey}</p>
                  </div>
                  {loading && !health ? (
                    <div className="w-5 h-5 rounded-full border border-slate-700 animate-spin border-t-slate-400" />
                  ) : configured ? (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-mono font-semibold"><Check size={14} />READY</div>
                  ) : (
                    <div className="flex items-center gap-1.5 text-xs text-red-400 font-mono font-semibold"><X size={14} />NOT SET</div>
                  )}
                </div>
              )
            })}
          </div>
          <div className="px-6 py-3 border-t flex items-center justify-between text-[11px] font-mono" style={{ borderColor: 'rgba(255,255,255,0.05)', background: 'rgba(0,0,0,0.2)' }}>
            <span className="text-slate-700">{lastChecked ? `Last checked: ${lastChecked.toLocaleTimeString()}` : 'Checking...'}</span>
            {!isReady && !loading && <span className="text-amber-600">Add API keys in Vercel → Settings → Environment Variables</span>}
          </div>
        </div>
        {health && !isReady && (
          <div className="mt-4 p-4 rounded-xl border text-xs font-mono" style={{ background: 'rgba(251,191,36,0.05)', borderColor: 'rgba(251,191,36,0.15)' }}>
            <p className="text-amber-500 font-semibold mb-2">⚠ Add these to Vercel Environment Variables:</p>
            <code className="block text-slate-500 leading-loose">GOOGLE_GEMINI_API_KEY = AIza...<br />GROQ_API_KEY = gsk_...</code>
          </div>
        )}
      </div>
    </div>
  )
}
