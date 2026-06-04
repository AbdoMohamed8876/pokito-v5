# 🤖 Pokito AI — Three Minds. One Answer.

> A production-ready multi-model AI chat application powered by **Gemini 1.5 Pro**, **Llama 3 70B**, and **Claude 3.5 Sonnet** — running concurrently via `Promise.allSettled()`.

---

## ✨ Features

- **Concurrent AI Queries** — All three models respond simultaneously using `Promise.allSettled()`
- **Resilient Architecture** — If one model fails or rate-limits, the others still respond
- **Tabbed Interface** — Switch between Gemini (Blue), Llama (Orange), and Claude (Purple) responses
- **Glassmorphism UI** — Deep dark mode with neon glowing accents
- **Markdown Rendering** — Full markdown + syntax highlighting for all AI responses
- **Response Stats** — Latency, word count, token usage per model
- **Settings Panel** — Adjust temperature, max tokens, system prompt, and more
- **Export Chat** — Download conversations as Markdown
- **Auto-scroll** — Smooth scrolling to the latest message
- **Toast Notifications** — Non-intrusive success/error feedback
- **Loading Skeletons** — Per-model animated loading states

---

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npx create-next-app@14 pokito-ai --typescript --tailwind --eslint --app --no-src-dir --import-alias "@/*"
cd pokito-ai
```

Then install the required packages:

```bash
npm install @anthropic-ai/sdk @google/generative-ai groq-sdk lucide-react react-markdown remark-gfm rehype-raw react-syntax-highlighter
npm install -D @types/react-syntax-highlighter
```

### 2. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your API keys:

```env
GOOGLE_GEMINI_API_KEY=your_key_here
GROQ_API_KEY=your_key_here
ANTHROPIC_API_KEY=your_key_here
```

Get your keys from:
- 🔵 **Gemini**: https://aistudio.google.com/app/apikey
- 🟠 **Groq (Llama)**: https://console.groq.com/keys
- 🟣 **Anthropic (Claude)**: https://console.anthropic.com/

### 3. Copy Project Files

Copy all files from this project into your Next.js directory, replacing the defaults.

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you should see Pokito AI!

---

## 📁 Project Structure

```
pokito-ai/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts          # Backend: concurrent AI API calls
│   ├── globals.css               # Global styles + animations
│   ├── layout.tsx                # Root layout + metadata
│   └── page.tsx                  # Main frontend (massive component)
├── lib/
│   ├── constants.ts              # Model configs, suggestions, app meta
│   └── utils.ts                  # Utility functions
├── types/
│   └── index.ts                  # TypeScript type definitions
├── .env.local.example            # Environment variable template
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
└── package.json                  # Dependencies
```

---

## 🏗️ Architecture

### Backend: `app/api/chat/route.ts`

```typescript
// All three models called CONCURRENTLY
const [geminiResult, llamaResult, claudeResult] = await Promise.allSettled([
  callGemini(prompt, ...),
  callLlama(prompt, ...),
  callClaude(prompt, ...),
])
```

**Why `Promise.allSettled()` instead of `Promise.all()`?**
- `Promise.all()` — If ANY model throws, the ENTIRE request fails ❌
- `Promise.allSettled()` — Each model's result is captured independently ✅

Each model function also has its own internal try/catch, providing **double-layer error handling**.

### Frontend: `app/page.tsx`

- **State Management**: React `useState` + `useCallback` + `useRef`
- **Loading Pattern**: Placeholder messages with skeleton loaders per model
- **Tab System**: Per-message active tab state in `activeTabs` record
- **Auto-scroll**: `useEffect` watching messages + `scrollIntoView()`
- **Settings Persistence**: `localStorage` for user preferences

---

## 🔧 API Endpoint

### `POST /api/chat`

**Request Body:**
```json
{
  "prompt": "Your question here",
  "systemPrompt": "Optional system instructions",
  "temperature": 0.7,
  "maxTokens": 2048
}
```

**Response:**
```json
{
  "requestId": "req_...",
  "prompt": "Your question here",
  "timestamp": "2024-...",
  "responses": {
    "gemini": {
      "modelId": "gemini",
      "modelName": "Gemini 1.5 Pro",
      "status": "success",
      "text": "Response text...",
      "latencyMs": 1234,
      "tokensUsed": 512,
      "errorMessage": null
    },
    "llama": { ... },
    "claude": { ... }
  }
}
```

### `GET /api/chat` — Health Check

Returns API key configuration status for all three models.

---

## 🚢 Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Add your environment variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## 📝 License

MIT — Built with ❤️ by the Pokito AI Team.
