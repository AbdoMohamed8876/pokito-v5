import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        pokito: {
          bg: '#09090f',
          surface1: '#0f0f1a',
          surface2: '#141428',
          surface3: '#1a1a32',
          border: 'rgba(255,255,255,0.07)',
        },
        gemini: { DEFAULT: '#4a9eff' },
        llama:  { DEFAULT: '#f97316' },
        accent: { DEFAULT: '#6366f1', text: '#818cf8' },
      },
      fontFamily: {
        sans:    ['Inter', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
        display: ['Syne', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 2s linear infinite',
        'fade-in':   'fade-in 0.3s ease forwards',
        'slide-up':  'slide-up 0.35s ease forwards',
      },
      keyframes: {
        'fade-in':  { from: { opacity: '0' }, to: { opacity: '1' } },
        'slide-up': { from: { opacity: '0', transform: 'translateY(16px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}

export default config
