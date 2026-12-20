/**
 * Integration layer between the UI and the Python backend.
 *
 * Components only ever import from this file. Every function has a mock
 * implementation that runs when NEXT_PUBLIC_DADI_API_URL is unset, which is
 * the default for this preview.
 *
 * The HTTP paths in ENDPOINTS are PROPOSED contracts, not existing routes.
 * Align them with the Python service (e.g. FastAPI behind API Gateway / ALB)
 * before setting NEXT_PUBLIC_DADI_API_URL. Video upload is expected to use a
 * pre-signed Amazon S3 URL issued by the backend, so no AWS credentials ever
 * reach the browser.
 */
import type {
  AskDadiAnswer,
  AskDadiContext,
  ChatMessage,
  ProcessingStage,
  ProcessingStatus,
  QuestionForDadi,
  Recipe,
  RecipeSummary,
} from '@/lib/types'
import { DEMO_RECIPE_ID, mockRecentRecipes, mockRecipes } from '@/lib/mock'
import { mockAskDadi } from './mock-ask-dadi'

const API_BASE = process.env.NEXT_PUBLIC_DADI_API_URL?.replace(/\/$/, '')

export const isMockMode = !API_BASE

export const ENDPOINTS = {
  createUpload: '/uploads',
  processingStatus: (jobId: string) => `/jobs/${jobId}`,
  recipe: (id: string) => `/recipes/${id}`,
  validatedRecipe: (id: string) => `/recipes/${id}/validated`,
  questions: (id: string) => `/recipes/${id}/questions`,
  recentRecipes: '/recipes',
  askGrandma: '/ask-grandma',
} as const

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    cache: 'no-store',
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })
  if (!res.ok) throw new Error(`Backend responded ${res.status} for ${path}`)
  return res.json() as Promise<T>
}

const wait = (ms: number, signal?: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms)
    signal?.addEventListener('abort', () => {
      clearTimeout(t)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })

/* ------------------------------------------------------------------ */
/* Video upload + processing                                           */
/* ------------------------------------------------------------------ */

export interface GenerateRecipeInput {
  file: File
  recipeName: string
  onUpdate: (status: ProcessingStatus) => void
  signal?: AbortSignal
}

export async function generateRecipe({ file, recipeName, onUpdate, signal }: GenerateRecipeInput): Promise<string> {
  if (isMockMode) return mockGenerate(onUpdate, signal)

  const { jobId, uploadUrl } = await request<{ jobId: string; uploadUrl: string }>(ENDPOINTS.createUpload, {
    method: 'POST',
    body: JSON.stringify({
      fileName: file.name,
      contentType: file.type || 'application/octet-stream',
      size: file.size,
      recipeName,
    }),
    signal,
  })

  await uploadWithProgress(uploadUrl, file, (p) => onUpdate({ jobId, stage: 'uploading', progress: p }), signal)

  while (true) {
    const status = await request<ProcessingStatus>(ENDPOINTS.processingStatus(jobId), { signal })
    onUpdate(status)
    if (status.error) throw new Error(status.error)
    if (status.stage === 'done' && status.recipeId) return status.recipeId
    await wait(2500, signal)
  }
}

function uploadWithProgress(url: string, file: File, onProgress: (p: number) => void, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url)
    xhr.setRequestHeader('Content-Type', file.type || 'application/octet-stream')
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total)
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(`Upload failed (${xhr.status})`)))
    xhr.onerror = () => reject(new Error('Network error during upload'))
    signal?.addEventListener('abort', () => xhr.abort())
    xhr.send(file)
  })
}

async function mockGenerate(onUpdate: (s: ProcessingStatus) => void, signal?: AbortSignal) {
  const jobId = `demo-${Date.now()}`
  for (let p = 0; p <= 1; p += 0.08) {
    onUpdate({ jobId, stage: 'uploading', progress: Math.min(p, 1) })
    await wait(110, signal)
  }
  const stages: ProcessingStage[] = ['transcribing', 'ingredients', 'frames', 'writing']
  for (const stage of stages) {
    onUpdate({ jobId, stage, progress: 0 })
    await wait(1100, signal)
  }
  onUpdate({ jobId, stage: 'done', progress: 1, recipeId: DEMO_RECIPE_ID })
  return DEMO_RECIPE_ID
}

/* ------------------------------------------------------------------ */
/* Recipes                                                             */
/* ------------------------------------------------------------------ */

export async function getRecipe(id: string): Promise<Recipe | null> {
  if (isMockMode) return mockRecipes[id] ?? null
  try {
    return await request<Recipe>(ENDPOINTS.recipe(id))
  } catch (err) {
    if (err instanceof Error && err.message.includes('404')) return null
    throw err
  }
}

export async function getValidatedRecipe(id: string): Promise<Recipe | null> {
  if (isMockMode) return mockRecipes[id] ?? null
  try {
    return await request<Recipe>(ENDPOINTS.validatedRecipe(id))
  } catch (err) {
    if (err instanceof Error && err.message.includes('404')) return null
    throw err
  }
}

export async function getQuestionsForDadi(id: string): Promise<QuestionForDadi[]> {
  if (isMockMode) return mockRecipes[id]?.questions ?? []
  return request<QuestionForDadi[]>(ENDPOINTS.questions(id))
}

export async function getRecentRecipes(): Promise<RecipeSummary[]> {
  if (isMockMode) return mockRecentRecipes
  return request<RecipeSummary[]>(ENDPOINTS.recentRecipes)
}

/* ------------------------------------------------------------------ */
/* Ask Grandma agent                                                   */
/* ------------------------------------------------------------------ */

export async function askDadi(
  question: string,
  context: AskDadiContext,
  history: ChatMessage[],
): Promise<AskDadiAnswer> {
  if (isMockMode) {
    await wait(700 + Math.random() * 500)
    return mockAskDadi(question, context)
  }
  const answer = await request<Omit<AskDadiAnswer, 'isMock'>>(ENDPOINTS.askGrandma, {
    method: 'POST',
    body: JSON.stringify({ question, context, history }),
  })
  return { ...answer, isMock: false }
}
