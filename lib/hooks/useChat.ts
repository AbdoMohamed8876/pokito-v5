// ============================================================
// POKITO AI — useChat Custom Hook
// lib/hooks/useChat.ts
// TWO MODELS: Gemini + Llama
// ============================================================

'use client'

import { useState, useCallback, useRef } from 'react'
import type { ChatMessage, ModelId, AppSettings, Toast, ChatApiResponse } from '@/types'
import { generateId, sanitizePrompt, truncateText } from '@/lib/utils'
import { UI } from '@/lib/constants'

interface UseChatReturn {
  messages: ChatMessage[]
  isLoading: boolean
  currentLoadingMsgId: string | null
  sendMessage: (prompt: string, settings: AppSettings) => Promise<void>
  clearMessages: () => void
  retryMessage: (messageId: string, settings: AppSettings) => void
  setActiveTab: (messageId: string, modelId: ModelId) => void
  activeTabs: Record<string, ModelId>
}

export function useChat(
  onToast?: (message: string, type: Toast['type']) => void
): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [currentLoadingMsgId, setCurrentLoadingMsgId] = useState<string | null>(null)
  const [activeTabs, setActiveTabs] = useState<Record<string, ModelId>>({})
  const abortControllerRef = useRef<AbortController | null>(null)

  const toast = useCallback(
    (message: string, type: Toast['type'] = 'info') => { onToast?.(message, type) },
    [onToast]
  )

  const setActiveTab = useCallback((messageId: string, modelId: ModelId) => {
    setActiveTabs((prev) => ({ ...prev, [messageId]: modelId }))
  }, [])

  const clearMessages = useCallback(() => {
    abortControllerRef.current?.abort()
    setMessages([])
    setActiveTabs({})
    setIsLoading(false)
    setCurrentLoadingMsgId(null)
  }, [])

  const sendMessage = useCallback(
    async (rawPrompt: string, settings: AppSettings) => {
      const prompt = sanitizePrompt(rawPrompt)
      if (!prompt || isLoading) return
      if (prompt.length > UI.MAX_PROMPT_LENGTH) {
        toast(`Prompt too long. Max ${UI.MAX_PROMPT_LENGTH} characters.`, 'warning')
        return
      }

      abortControllerRef.current?.abort()
      abortControllerRef.current = new AbortController()

      const userMsg: ChatMessage = {
        id: generateId(),
        role: 'user',
        content: prompt,
        timestamp: new Date(),
      }

      const assistantId = generateId()
      const loadingMsg: ChatMessage = {
        id: assistantId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
        isLoading: true,
        modelResponses: {
          gemini: { modelId: 'gemini', modelName: 'Gemini 2.5 Flash Lite', status: 'loading', text: null, errorMessage: null, latencyMs: null },
          llama: { modelId: 'llama', modelName: 'Llama 3.3 70B', status: 'loading', text: null, errorMessage: null, latencyMs: null },
        },
        activeTab: 'gemini',
      }

      setMessages((prev) => [...prev, userMsg, loadingMsg])
      setActiveTabs((prev) => ({ ...prev, [assistantId]: 'gemini' }))
      setCurrentLoadingMsgId(assistantId)
      setIsLoading(true)

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          signal: abortControllerRef.current.signal,
          body: JSON.stringify({
            prompt,
            systemPrompt: settings.systemPrompt,
            temperature: settings.temperature,
            maxTokens: settings.maxTokens,
          }),
        })

        if (!response.ok) {
          let detail = `Server error ${response.status}`
          try {
            const errJson = await response.json()
            detail = errJson.details ?? errJson.error ?? detail
          } catch { /* ignore */ }
          throw new Error(detail)
        }

        const data: ChatApiResponse = await response.json()
        const successCount = Object.values(data.responses).filter((r) => r.status === 'success').length

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id !== assistantId ? msg : { ...msg, isLoading: false, modelResponses: data.responses }
          )
        )

        toast(
          `${successCount}/2 models responded.`,
          successCount === 2 ? 'success' : successCount > 0 ? 'warning' : 'error'
        )
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return

        const errMsg = err instanceof Error ? err.message : 'Unknown network error'
        const mkErr = (modelId: ModelId, modelName: string) => ({
          modelId, modelName, status: 'error' as const, text: null, errorMessage: errMsg, latencyMs: null,
        })

        setMessages((prev) =>
          prev.map((msg) =>
            msg.id !== assistantId ? msg : {
              ...msg,
              isLoading: false,
              modelResponses: {
                gemini: mkErr('gemini', 'Gemini 2.5 Flash Lite'),
                llama: mkErr('llama', 'Llama 3.3 70B'),
              },
            }
          )
        )
        toast(`Request failed: ${truncateText(errMsg, 80)}`, 'error')
      } finally {
        setIsLoading(false)
        setCurrentLoadingMsgId(null)
      }
    },
    [isLoading, toast]
  )

  const retryMessage = useCallback(
    (messageId: string, settings: AppSettings) => {
      const msgIdx = messages.findIndex((m) => m.id === messageId)
      if (msgIdx < 1) return
      const prevUserMsg = messages[msgIdx - 1]
      if (prevUserMsg?.role !== 'user') return
      sendMessage(prevUserMsg.content, settings)
    },
    [messages, sendMessage]
  )

  return { messages, isLoading, currentLoadingMsgId, sendMessage, clearMessages, retryMessage, setActiveTab, activeTabs }
}
