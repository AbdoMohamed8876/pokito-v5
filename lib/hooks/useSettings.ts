// ============================================================
// POKITO AI — useSettings Custom Hook
// lib/hooks/useSettings.ts
// ============================================================

'use client'

import { useState, useCallback, useEffect } from 'react'
import type { AppSettings } from '@/types'
import { DEFAULT_SETTINGS } from '@/lib/constants'
import { saveToStorage, loadFromStorage } from '@/lib/utils'

interface UseSettingsReturn {
  settings: AppSettings
  updateSettings: (updates: Partial<AppSettings>) => void
  resetSettings: () => void
}

export function useSettings(): UseSettingsReturn {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)

  // Load on mount
  useEffect(() => {
    const saved = loadFromStorage<AppSettings>('settings', DEFAULT_SETTINGS)
    // Merge with defaults to handle new fields added in updates
    setSettings({ ...DEFAULT_SETTINGS, ...saved })
  }, [])

  // Persist on change
  useEffect(() => {
    saveToStorage('settings', settings)
  }, [settings])

  const updateSettings = useCallback((updates: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...updates }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
    saveToStorage('settings', DEFAULT_SETTINGS)
  }, [])

  return { settings, updateSettings, resetSettings }
}
