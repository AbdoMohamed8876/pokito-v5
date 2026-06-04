// ============================================================
// POKITO AI — Model Configurations & Constants
// Models: Gemini 2.5 Flash + Llama 3.3 70B
// ============================================================

import type { ModelConfig, PromptSuggestion, AppSettings } from '@/types'

export const MODEL_CONFIGS: Record<string, ModelConfig> = {
  gemini: {
    id: 'gemini',
    displayName: 'Gemini 2.5 Flash Lite',
    shortName: 'Gemini',
    provider: 'Google',
    tagline: 'Google — Free Tier Active',
    accentColor: '#4f9ef8',
    glowColor: 'rgba(79,158,248,0.35)',
    dimColor: 'rgba(79,158,248,0.08)',
    borderColor: 'rgba(79,158,248,0.35)',
    dotColor: '#4f9ef8',
    tabActiveClass: 'bg-gemini/10 border-gemini/50 text-gemini shadow-[0_0_20px_rgba(79,158,248,0.25)]',
    tabHoverClass: 'hover:bg-gemini/5 hover:border-gemini/30 hover:text-gemini/80',
    badgeClass: 'bg-gemini/10 text-gemini border-gemini/30',
    iconBg: 'bg-gemini/15',
  },
  llama: {
    id: 'llama',
    displayName: 'Llama 3.3 70B',
    shortName: 'Llama',
    provider: 'Meta × Groq',
    tagline: "Meta's Latest via Groq",
    accentColor: '#f97316',
    glowColor: 'rgba(249,115,22,0.35)',
    dimColor: 'rgba(249,115,22,0.08)',
    borderColor: 'rgba(249,115,22,0.35)',
    dotColor: '#f97316',
    tabActiveClass: 'bg-llama/10 border-llama/50 text-llama shadow-[0_0_20px_rgba(249,115,22,0.25)]',
    tabHoverClass: 'hover:bg-llama/5 hover:border-llama/30 hover:text-llama/80',
    badgeClass: 'bg-llama/10 text-llama border-llama/30',
    iconBg: 'bg-llama/15',
  },
}

export const MODEL_ORDER: Array<'gemini' | 'llama'> = ['gemini', 'llama']

export const DEFAULT_SETTINGS: AppSettings = {
  temperature: 0.7,
  maxTokens: 2048,
  systemPrompt: 'You are a helpful, creative, and precise AI assistant. Provide thorough, well-structured answers. Use markdown for formatting when appropriate.',
  autoScroll: true,
  showTokenCounts: false,
  showLatency: true,
  soundEnabled: false,
}

export const PROMPT_SUGGESTIONS: PromptSuggestion[] = [
  {
    id: 'ps-1',
    category: 'Creative',
    icon: '✨',
    title: 'Write a sci-fi story',
    prompt: 'Write a captivating 3-paragraph science fiction story set in 2150 where AI and humans have merged consciousness.',
  },
  {
    id: 'ps-2',
    category: 'Technical',
    icon: '⚡',
    title: 'Explain quantum computing',
    prompt: 'Explain quantum computing in simple terms, including superposition, entanglement, and real-world applications.',
  },
  {
    id: 'ps-3',
    category: 'Analysis',
    icon: '🔍',
    title: 'Compare AI models',
    prompt: 'What are the fundamental architectural differences between transformer-based language models and what makes each approach unique?',
  },
  {
    id: 'ps-4',
    category: 'Code',
    icon: '💻',
    title: 'Build a REST API',
    prompt: 'Write a complete Node.js Express REST API with authentication, CRUD operations, and proper error handling. Include TypeScript types.',
  },
  {
    id: 'ps-5',
    category: 'Philosophy',
    icon: '🧠',
    title: 'AI consciousness debate',
    prompt: 'Do you think AI can ever be truly conscious? Explore the philosophical arguments for and against machine consciousness.',
  },
  {
    id: 'ps-6',
    category: 'Business',
    icon: '📊',
    title: 'Startup pitch deck',
    prompt: 'Create a compelling pitch deck outline for an AI-powered healthcare startup that uses predictive analytics to prevent chronic diseases.',
  },
]

export const API_ENDPOINTS = { chat: '/api/chat' } as const

export const APP_META = {
  name: 'Pokito AI',
  tagline: 'Two Minds. One Answer.',
  description: "Ask once. Get two perspectives simultaneously.",
  version: '1.0.0',
  author: 'Pokito AI Team',
} as const

export const UI = {
  MAX_PROMPT_LENGTH: 4000,
  TOAST_DURATION: 3500,
  SCROLL_DELAY: 100,
  TYPING_SPEED: 30,
} as const
