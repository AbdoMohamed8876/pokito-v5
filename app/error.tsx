'use client'

// ============================================================
// POKITO AI — Global Error Boundary
// app/error.tsx
// ============================================================

import { useEffect } from 'react'
import { RefreshCw, AlertTriangle } from 'lucide-react'

interface ErrorPageProps {
  error: Error & { digest?: string }
  reset: () => void
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('[Pokito AI] Global error:', error)
  }, [error])

  return (
    <div className="fixed inset-0 bg-[#070711] flex items-center justify-center z-50 p-6">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-30"
        style={{
          backgroundImage:
            'linear-gradient(rgba(239,68,68,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(239,68,68,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
        aria-hidden="true"
      />

      <div className="relative text-center max-w-md mx-auto">
        {/* Error icon */}
        <div
          className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6"
          style={{
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            boxShadow: '0 0 40px rgba(239,68,68,0.15)',
          }}
        >
          <AlertTriangle size={32} className="text-red-400" />
        </div>

        {/* Title */}
        <h1
          className="text-2xl font-black tracking-widest mb-3"
          style={{
            fontFamily: 'var(--font-display, monospace)',
            color: '#ef4444',
          }}
        >
          SYSTEM ERROR
        </h1>

        {/* Message */}
        <p className="text-slate-400 text-sm mb-2 leading-relaxed">
          Something went wrong. The Pokito AI system encountered an unexpected error.
        </p>

        {error.message && (
          <div
            className="my-4 px-4 py-3 rounded-xl text-xs font-mono text-left overflow-auto max-h-28"
            style={{
              background: 'rgba(239,68,68,0.05)',
              border: '1px solid rgba(239,68,68,0.15)',
              color: '#fca5a5',
            }}
          >
            {error.message}
          </div>
        )}

        {error.digest && (
          <p className="text-[10px] text-slate-700 mb-6 font-mono">
            Error ID: {error.digest}
          </p>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-6">
          <button
            onClick={reset}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all"
            style={{
              background: 'linear-gradient(135deg, #4f9ef8, #a855f7)',
              boxShadow: '0 4px 20px rgba(79,158,248,0.3)',
            }}
          >
            <RefreshCw size={15} />
            Try Again
          </button>

          <button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-6 py-3 rounded-xl text-sm text-slate-400 hover:text-slate-200 transition-colors"
            style={{
              background: 'rgba(255,255,255,0.03)',
              border: '1px solid rgba(255,255,255,0.08)',
            }}
          >
            Reload Page
          </button>
        </div>

        {/* Pokito branding */}
        <p className="text-[11px] text-slate-800 mt-8 font-mono tracking-widest">
          POKITO AI — THREE MINDS · ONE ANSWER
        </p>
      </div>
    </div>
  )
}
