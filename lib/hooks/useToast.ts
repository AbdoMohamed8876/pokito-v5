// ============================================================
// POKITO AI — useToast Custom Hook
// lib/hooks/useToast.ts
// ============================================================

'use client'

import { useState, useCallback } from 'react'
import type { Toast } from '@/types'
import { generateId } from '@/lib/utils'
import { UI } from '@/lib/constants'

interface UseToastReturn {
  toasts: Toast[]
  showToast: (message: string, type?: Toast['type'], duration?: number) => void
  dismissToast: (id: string) => void
  clearToasts: () => void
}

export function useToast(): UseToastReturn {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback(
    (
      message: string,
      type: Toast['type'] = 'info',
      duration: number = UI.TOAST_DURATION
    ) => {
      const id = generateId()
      const toast: Toast = { id, type, message, duration }

      setToasts((prev) => {
        // Max 4 toasts at once — remove oldest if exceeded
        const next = prev.length >= 4 ? prev.slice(1) : prev
        return [...next, toast]
      })

      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, duration)
    },
    []
  )

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const clearToasts = useCallback(() => {
    setToasts([])
  }, [])

  return { toasts, showToast, dismissToast, clearToasts }
}
