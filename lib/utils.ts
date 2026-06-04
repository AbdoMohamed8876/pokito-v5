// ============================================================
// POKITO AI — Utility Functions
// ============================================================

import type { ModelId, ChatMessage, ModelResponse } from '@/types'

// -------------------------------------------------------
// ID Generation
// -------------------------------------------------------
export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`
}

// -------------------------------------------------------
// Time Utilities
// -------------------------------------------------------
export function formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
}

export function formatLatency(ms: number | null): string {
  if (ms === null) return '—'
  if (ms < 1000) return `${ms}ms`
  return `${(ms / 1000).toFixed(2)}s`
}

export function formatDate(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const minutes = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)

  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  if (hours < 24) return `${hours}h ago`
  return date.toLocaleDateString()
}

// -------------------------------------------------------
// String Utilities
// -------------------------------------------------------
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength - 3) + '...'
}

export function estimateWordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

export function estimateReadingTime(text: string): string {
  const words = estimateWordCount(text)
  const minutes = Math.ceil(words / 200)
  return minutes === 1 ? '1 min read' : `${minutes} min read`
}

// -------------------------------------------------------
// FIXED: Clipboard — works even when Clipboard API is blocked
// by permissions policy (iframes, certain hosts, etc.)
// -------------------------------------------------------
export function copyToClipboard(text: string): Promise<void> {
  // 1) Modern async API — works in secure contexts where permitted
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function' &&
    window.isSecureContext
  ) {
    return navigator.clipboard.writeText(text).catch(() => {
      // If modern API throws (e.g. permissions policy), fall through to legacy
      return legacyCopy(text)
    })
  }
  // 2) Legacy execCommand fallback — works even inside iframes
  return legacyCopy(text)
}

function legacyCopy(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    try {
      const textArea = document.createElement('textarea')
      textArea.value = text
      // Make it invisible but focusable
      textArea.setAttribute('readonly', '')
      Object.assign(textArea.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '1px',
        height: '1px',
        padding: '0',
        border: 'none',
        outline: 'none',
        boxShadow: 'none',
        background: 'transparent',
        opacity: '0',
        zIndex: '-9999',
      })
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      // iOS Safari needs setSelectionRange
      textArea.setSelectionRange(0, textArea.value.length)
      const success = document.execCommand('copy')
      document.body.removeChild(textArea)
      if (success) {
        resolve()
      } else {
        reject(new Error('execCommand copy failed'))
      }
    } catch (err) {
      reject(err)
    }
  })
}

// -------------------------------------------------------
// Model Response Utilities
// -------------------------------------------------------
export function getSuccessfulResponseCount(
  responses: ChatMessage['modelResponses']
): number {
  if (!responses) return 0
  return Object.values(responses).filter((r) => r.status === 'success').length
}

export function getAverageLatency(
  responses: ChatMessage['modelResponses']
): number | null {
  if (!responses) return null
  const latencies = Object.values(responses)
    .filter((r) => r.latencyMs !== null)
    .map((r) => r.latencyMs as number)
  if (latencies.length === 0) return null
  return Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length)
}

export function getFastestModel(
  responses: ChatMessage['modelResponses']
): ModelId | null {
  if (!responses) return null
  let fastest: ModelId | null = null
  let fastestMs = Infinity

  for (const [key, response] of Object.entries(responses)) {
    if (response.status === 'success' && response.latencyMs !== null) {
      if (response.latencyMs < fastestMs) {
        fastestMs = response.latencyMs
        fastest = key as ModelId
      }
    }
  }
  return fastest
}

// -------------------------------------------------------
// Prompt Utilities
// -------------------------------------------------------
export function sanitizePrompt(prompt: string): string {
  return prompt.trim().replace(/\s+/g, ' ').substring(0, 4000)
}

export function detectCodeInText(text: string): boolean {
  const codePatterns = [
    /```[\w]*\n/,
    /`[^`]+`/,
    /function\s+\w+\s*\(/,
    /const\s+\w+\s*=/,
    /import\s+.+\s+from/,
    /class\s+\w+/,
    /<[a-z]+>/i,
  ]
  return codePatterns.some((pattern) => pattern.test(text))
}

// -------------------------------------------------------
// CSS Utilities
// -------------------------------------------------------
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

// -------------------------------------------------------
// Color Utilities
// -------------------------------------------------------
export const MODEL_COLORS: Record<ModelId, string> = {
  gemini: '#4f9ef8',
  llama: '#f97316',
}

export const MODEL_GLOW_COLORS: Record<ModelId, string> = {
  gemini: 'rgba(79,158,248,0.4)',
  llama: 'rgba(249,115,22,0.4)',
}

// -------------------------------------------------------
// localStorage Utilities
// -------------------------------------------------------
export function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`pokito_${key}`, JSON.stringify(value))
  } catch (error) {
    console.warn('Could not save to localStorage:', error)
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(`pokito_${key}`)
    if (stored === null) return defaultValue
    return JSON.parse(stored) as T
  } catch (error) {
    console.warn('Could not load from localStorage:', error)
    return defaultValue
  }
}

export function clearStorage(key?: string): void {
  try {
    if (key) {
      localStorage.removeItem(`pokito_${key}`)
    } else {
      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i)
        if (k?.startsWith('pokito_')) keysToRemove.push(k)
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k))
    }
  } catch (error) {
    console.warn('Could not clear localStorage:', error)
  }
}

// -------------------------------------------------------
// Download Utilities
// -------------------------------------------------------
export function downloadAsMarkdown(
  messages: ChatMessage[],
  filename = 'pokito-ai-chat'
): void {
  let content = `# Pokito AI Chat Export\n\n`
  content += `Exported at: ${new Date().toLocaleString()}\n\n---\n\n`

  messages.forEach((msg) => {
    if (msg.role === 'user') {
      content += `## You\n\n${msg.content}\n\n`
    } else {
      content += `## Pokito AI\n\n`
      if (msg.modelResponses) {
        const responses = ['gemini', 'llama'] as ModelId[]
        responses.forEach((modelId) => {
          const response = msg.modelResponses![modelId]
          const name = MODEL_CONFIGS[modelId]?.displayName ?? modelId
          content += `### ${name}\n\n`
          if (response.status === 'success' && response.text) {
            content += `${response.text}\n\n`
          } else {
            content += `*Error: ${response.errorMessage ?? 'Unknown error'}*\n\n`
          }
        })
      }
    }
    content += `---\n\n`
  })

  const blob = new Blob([content], { type: 'text/markdown' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${filename}-${Date.now()}.md`
  link.click()
  URL.revokeObjectURL(url)
}

// Import needed for downloadAsMarkdown
import { MODEL_CONFIGS } from './constants'
