// ============================================================
// POKITO AI — Core Type Definitions
// TWO MODELS: Gemini + Llama (Claude removed)
// ============================================================

export type ModelId = 'gemini' | 'llama'

export type ResponseStatus = 'success' | 'error' | 'loading' | 'idle'

export interface ModelResponse {
  modelId: ModelId
  modelName: string
  status: ResponseStatus
  text: string | null
  errorMessage: string | null
  latencyMs: number | null
  tokensUsed?: number | null
}

export interface ChatApiResponse {
  requestId: string
  prompt: string
  timestamp: string
  responses: {
    gemini: ModelResponse
    llama: ModelResponse
  }
}

export interface ChatApiErrorResponse {
  error: string
  details?: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  modelResponses?: {
    gemini: ModelResponse
    llama: ModelResponse
  }
  activeTab?: ModelId
  isLoading?: boolean
}

export interface ModelConfig {
  id: ModelId
  displayName: string
  shortName: string
  provider: string
  tagline: string
  accentColor: string
  glowColor: string
  dimColor: string
  borderColor: string
  dotColor: string
  tabActiveClass: string
  tabHoverClass: string
  badgeClass: string
  iconBg: string
}

export interface AppSettings {
  temperature: number
  maxTokens: number
  systemPrompt: string
  autoScroll: boolean
  showTokenCounts: boolean
  showLatency: boolean
  soundEnabled: boolean
}

export interface LoadingState {
  gemini: boolean
  llama: boolean
}

export interface PromptSuggestion {
  id: string
  category: string
  icon: string
  title: string
  prompt: string
}

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
  id: string
  type: ToastType
  message: string
  duration?: number
}
