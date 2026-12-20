'use client'

import { useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, CircleAlert, Film, Loader2, Upload, X } from 'lucide-react'
import { generateRecipe, isMockMode } from '@/lib/api/client'
import { useCookingSession } from '@/lib/session/cooking-session'
import type { ProcessingStage, ProcessingStatus } from '@/lib/types'
import { formatBytes } from '@/lib/format'
import { cn } from '@/lib/utils'

const MAX_BYTES = 2 * 1024 * 1024 * 1024

const stages: { key: Exclude<ProcessingStage, 'done'>; label: string }[] = [
  { key: 'uploading', label: 'Uploading the video' },
  { key: 'transcribing', label: 'Listening to Dadi' },
  { key: 'ingredients', label: 'Finding ingredients & quantities' },
  { key: 'frames', label: 'Reading the cooking frames' },
  { key: 'writing', label: 'Writing your recipe' },
]

export function UploadCard() {
  const router = useRouter()
  const { setUploadedVideo } = useCookingSession()
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [dragging, setDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<ProcessingStatus | null>(null)
  const busy = status !== null && !error

  const pick = (f: File | undefined) => {
    setError(null)
    if (!f) return
    const hasVideoExt = /\.(mp4|mov|mkv|avi|webm|m4v)$/i.test(f.name)
    if (!f.type.startsWith('video/') && !hasVideoExt) return setError('That doesn’t look like a video. Try an MP4, MOV or WebM file.')
    if (f.size > MAX_BYTES) return setError('That video is over 2 GB. Try trimming it first.')
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(f)
    setPreviewUrl(URL.createObjectURL(f))
    if (!name) setName(f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '))
  }

  const clear = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setFile(null)
    setPreviewUrl(null)
    setStatus(null)
    setError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const submit = async () => {
    if (!file || !previewUrl) return
    setError(null)
    setStatus({ jobId: '', stage: 'uploading', progress: 0 })
    try {
      const recipeId = await generateRecipe({ file, recipeName: name || file.name, onUpdate: setStatus })
      setUploadedVideo({ url: previewUrl, fileName: file.name, recipeName: name })
      router.push(`/recipe/${recipeId}`)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong while processing the video.')
      setStatus(null)
    }
  }

  const activeIndex = status ? stages.findIndex((s) => s.key === status.stage) : -1
  const done = status?.stage === 'done'

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-border bg-card p-5 shadow-[0_1px_0_0_var(--border),0_24px_48px_-24px_color-mix(in_srgb,var(--foreground)_18%,transparent)] md:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-serif text-2xl leading-tight">Upload Dadi&apos;s video</h2>
        {isMockMode && <span className="text-xs text-muted-foreground">Demo processing</span>}
      </div>

      {!file ? (
        <label
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault()
            setDragging(false)
            pick(e.dataTransfer.files[0])
          }}
          className={cn(
            'group flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed border-border bg-background px-6 py-10 text-center transition-all duration-300 focus-within:border-primary hover:border-primary/60 hover:bg-secondary/40',
            dragging && 'scale-[1.01] border-primary bg-confirmed-soft',
          )}
        >
          <span
            className={cn(
              'flex size-12 items-center justify-center rounded-full bg-secondary text-primary-deep transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105',
              dragging && '-translate-y-1 scale-110 bg-primary text-primary-foreground',
            )}
          >
            <Upload className="size-5" aria-hidden />
          </span>
          <span className="flex flex-col gap-1">
            <span className="font-medium">Drop a cooking video here</span>
            <span className="text-sm text-muted-foreground">or click to choose · MP4, MOV, WebM up to 2 GB</span>
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            className="sr-only"
            onChange={(e) => pick(e.target.files?.[0])}
          />
        </label>
      ) : (
        <div className="flex items-center gap-3 rounded-lg border border-border bg-background p-3">
          <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-foreground">
            {previewUrl && <video src={previewUrl} muted preload="metadata" className="h-full w-full object-cover" aria-hidden />}
            <Film className="absolute right-1.5 bottom-1.5 size-3.5 text-background" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{file.name}</p>
            <p className="text-xs text-muted-foreground">{formatBytes(file.size)}</p>
          </div>
          {!busy && (
            <button
              type="button"
              onClick={clear}
              aria-label="Remove video"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="recipe-name" className="text-sm font-medium">
          Recipe name
        </label>
        <input
          id="recipe-name"
          value={name}
          disabled={busy}
          maxLength={80}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Dadi’s Gajar ka Halwa"
          className="h-11 rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60"
        />
      </div>

      {error && (
        <p role="alert" className="flex items-start gap-2 rounded-md bg-ask-soft px-3 py-2 text-sm text-ask">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}

      {busy ? (
        <div className="flex flex-col gap-3 animate-in fade-in duration-300">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{
                width: `${done ? 100 : Math.max(8, Math.round(((activeIndex + (status?.stage === 'uploading' ? (status.progress ?? 0) : 0.5)) / stages.length) * 100))}%`,
              }}
            />
          </div>
          <ol className="flex flex-col gap-2.5" aria-live="polite" aria-label="Processing progress">
            {stages.map((s, i) => {
              const state = done || i < activeIndex ? 'done' : i === activeIndex ? 'active' : 'todo'
              return (
                <li
                  key={s.key}
                  className={cn(
                    'flex items-center gap-3 text-sm transition-opacity duration-300',
                    state === 'todo' && 'opacity-65',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-5 shrink-0 items-center justify-center rounded-full transition-colors duration-300',
                      state === 'done' && 'bg-primary text-primary-foreground',
                      state === 'active' && 'text-accent',
                      state === 'todo' && 'border border-border',
                    )}
                  >
                    {state === 'done' && <Check className="size-3 animate-in zoom-in-50 duration-200" aria-hidden />}
                    {state === 'active' && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  </span>
                  <span className={cn('transition-colors duration-200', state === 'todo' ? 'text-muted-foreground' : 'font-medium text-foreground')}>
                    {s.label}
                  </span>
                  {s.key === 'uploading' && state === 'active' && (
                    <span className="ml-auto font-mono text-xs tabular-nums text-muted-foreground">
                      {Math.round((status?.progress ?? 0) * 100)}%
                    </span>
                  )}
                  <span className="sr-only">{state === 'done' ? 'complete' : state === 'active' ? 'in progress' : 'waiting'}</span>
                </li>
              )
            })}
          </ol>
        </div>
      ) : (
        <button
          type="button"
          onClick={submit}
          disabled={!file}
          className="flex h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 text-base font-medium text-primary-foreground shadow-paper transition-all duration-200 hover:bg-primary-deep active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-45 disabled:shadow-none"
        >
          Generate Recipe
        </button>
      )}
    </div>
  )
}
