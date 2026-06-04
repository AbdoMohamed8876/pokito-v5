// ============================================================
// POKITO AI — 404 Not Found Page
// app/not-found.tsx
// ============================================================

import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="fixed inset-0 bg-[#070711] flex items-center justify-center p-6">
      {/* Background */}
      <div
        className="fixed inset-0 opacity-20"
        style={{
          backgroundImage:
            'linear-gradient(rgba(79,158,248,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(79,158,248,0.05) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(79,158,248,0.06) 0%, transparent 70%)',
        }}
        aria-hidden="true"
      />

      <div className="relative text-center max-w-sm mx-auto">
        {/* 404 display */}
        <p
          className="text-8xl font-black tracking-wider mb-0 leading-none select-none"
          style={{
            fontFamily: 'var(--font-display, monospace)',
            background: 'linear-gradient(135deg, #4f9ef820, #a855f720)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
          aria-hidden="true"
        >
          404
        </p>

        {/* Divider */}
        <div
          className="w-16 h-px mx-auto my-6"
          style={{ background: 'linear-gradient(90deg, transparent, #4f9ef840, transparent)' }}
        />

        {/* Message */}
        <h1
          className="text-lg font-bold tracking-widest text-slate-300 mb-3"
          style={{ fontFamily: 'var(--font-display, monospace)' }}
        >
          PAGE NOT FOUND
        </h1>
        <p className="text-slate-600 text-sm leading-relaxed mb-8">
          The page you&apos;re looking for doesn&apos;t exist in the Pokito AI universe.
        </p>

        {/* CTA */}
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-bold text-sm text-white transition-all"
          style={{
            background: 'linear-gradient(135deg, #4f9ef8, #a855f7)',
            boxShadow: '0 4px 20px rgba(79,158,248,0.3)',
          }}
        >
          ← Back to Pokito AI
        </Link>

        <p className="text-[10px] text-slate-800 mt-8 font-mono tracking-widest">
          POKITO AI — THREE MINDS · ONE ANSWER
        </p>
      </div>
    </div>
  )
}
