'use client'

import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { QuantityChoice } from '@/lib/types'

interface RecipeProgress {
  checkedIngredients: string[]
  completedSteps: string[]
  currentStepIndex: number
  quantityChoices: Record<string, QuantityChoice>
  dismissedSuggestions: string[]
}

interface UploadedVideo {
  url: string
  fileName: string
  recipeName: string
}

interface CookingSessionValue {
  uploadedVideo: UploadedVideo | null
  setUploadedVideo: (video: UploadedVideo | null) => void
  getProgress: (recipeId: string) => RecipeProgress
  updateProgress: (recipeId: string, updater: (p: RecipeProgress) => RecipeProgress) => void
}

const emptyProgress: RecipeProgress = {
  checkedIngredients: [],
  completedSteps: [],
  currentStepIndex: 0,
  quantityChoices: {},
  dismissedSuggestions: [],
}

const CookingSessionContext = createContext<CookingSessionValue | null>(null)

/**
 * In-memory session for the current visit. Persisting cook progress to the
 * backend can be added in lib/api without touching components.
 */
export function CookingSessionProvider({ children }: { children: React.ReactNode }) {
  const [uploadedVideo, setUploadedVideoState] = useState<UploadedVideo | null>(null)
  const [progress, setProgress] = useState<Record<string, RecipeProgress>>({})

  const setUploadedVideo = useCallback((video: UploadedVideo | null) => {
    setUploadedVideoState((prev) => {
      if (prev && prev.url !== video?.url) URL.revokeObjectURL(prev.url)
      return video
    })
  }, [])

  const getProgress = useCallback((recipeId: string) => progress[recipeId] ?? emptyProgress, [progress])

  const updateProgress = useCallback(
    (recipeId: string, updater: (p: RecipeProgress) => RecipeProgress) =>
      setProgress((all) => ({ ...all, [recipeId]: updater(all[recipeId] ?? emptyProgress) })),
    [],
  )

  const value = useMemo(
    () => ({ uploadedVideo, setUploadedVideo, getProgress, updateProgress }),
    [uploadedVideo, setUploadedVideo, getProgress, updateProgress],
  )

  return <CookingSessionContext.Provider value={value}>{children}</CookingSessionContext.Provider>
}

export function useCookingSession() {
  const ctx = useContext(CookingSessionContext)
  if (!ctx) throw new Error('useCookingSession must be used within CookingSessionProvider')
  return ctx
}

export function useRecipeProgress(recipeId: string) {
  const { getProgress, updateProgress } = useCookingSession()
  const progress = getProgress(recipeId)

  const toggle = (key: 'checkedIngredients' | 'completedSteps', id: string, force?: boolean) =>
    updateProgress(recipeId, (p) => {
      const has = p[key].includes(id)
      const next = force ?? !has
      if (next === has) return p
      return { ...p, [key]: next ? [...p[key], id] : p[key].filter((x) => x !== id) }
    })

  return {
    ...progress,
    toggleIngredient: (id: string) => toggle('checkedIngredients', id),
    setStepComplete: (id: string, done: boolean) => toggle('completedSteps', id, done),
    setCurrentStepIndex: (i: number) => updateProgress(recipeId, (p) => ({ ...p, currentStepIndex: i })),
    chooseQuantity: (ingredientId: string, choice: QuantityChoice | null) =>
      updateProgress(recipeId, (p) => {
        const next = { ...p.quantityChoices }
        if (choice) next[ingredientId] = choice
        else delete next[ingredientId]
        return { ...p, quantityChoices: next }
      }),
    dismissSuggestion: (ingredientId: string, dismissed: boolean) =>
      updateProgress(recipeId, (p) => ({
        ...p,
        dismissedSuggestions: dismissed
          ? [...new Set([...p.dismissedSuggestions, ingredientId])]
          : p.dismissedSuggestions.filter((x) => x !== ingredientId),
      })),
    reset: () => updateProgress(recipeId, () => emptyProgress),
  }
}
