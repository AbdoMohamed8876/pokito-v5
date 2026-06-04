// ============================================================
// POKITO AI — Loading UI
// app/loading.tsx
// ============================================================

export default function Loading() {
  return (
    <div className="fixed inset-0 bg-[#070711] flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        {/* Animated logo */}
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center relative"
          style={{
            background: 'linear-gradient(135deg, rgba(79,158,248,0.15), rgba(168,85,247,0.15))',
            border: '1px solid rgba(79,158,248,0.3)',
            boxShadow: '0 0 40px rgba(79,158,248,0.2)',
            animation: 'float 3s ease-in-out infinite',
          }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#4f9ef8"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 2a10 10 0 1 0 10 10" />
            <path d="M12 6a6 6 0 0 1 6 6" />
            <circle cx="12" cy="12" r="2" fill="#a855f7" stroke="none" />
          </svg>

          {/* Orbit dots */}
          {['#4f9ef8', '#f97316'].map((color, i) => (
            <span
              key={i}
              style={{
                position: 'absolute',
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: color,
                boxShadow: `0 0 8px ${color}`,
                animation: `orbit ${4 + i}s linear ${i * 1.3}s infinite${i % 2 ? ' reverse' : ''}`,
                top: '50%',
                left: '50%',
                marginTop: -3,
                marginLeft: -3,
              }}
            />
          ))}
        </div>

        {/* Brand name */}
        <div className="text-center">
          <p
            className="text-lg font-black tracking-widest"
            style={{
              fontFamily: 'var(--font-display, monospace)',
              background: 'linear-gradient(135deg, #4f9ef8, #a855f7, #f97316)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            POKITO AI
          </p>
          <p className="text-xs text-slate-700 mt-1 tracking-widest font-mono">
            INITIALIZING...
          </p>
        </div>

        {/* Loading bar */}
        <div
          className="w-48 h-0.5 rounded-full overflow-hidden"
          style={{ background: 'rgba(255,255,255,0.05)' }}
        >
          <div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #4f9ef8, #a855f7, #f97316)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 1.5s linear infinite',
              width: '60%',
            }}
          />
        </div>
      </div>
    </div>
  )
}
