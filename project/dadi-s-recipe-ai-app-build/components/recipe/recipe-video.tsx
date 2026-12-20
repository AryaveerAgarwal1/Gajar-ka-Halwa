'use client'

import Image from '@/components/ui/safe-image'
import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { Captions, Pause, Play, Volume2, VolumeX } from 'lucide-react'
import type { Recipe } from '@/lib/types'
import { formatTimestamp } from '@/lib/format'
import { cn } from '@/lib/utils'

export interface RecipeVideoHandle {
  seek: (seconds: number, autoplay?: boolean) => void
  pause: () => void
}

interface RecipeVideoProps {
  recipe: Recipe
  /** Real video source. When missing, the player steps through the frames extracted for each step. */
  src?: string
  activeStepId?: string
  onStepMarkerClick?: (stepIndex: number) => void
  className?: string
  ref?: React.Ref<RecipeVideoHandle>
}

const TICK = 0.25

export function RecipeVideo({ recipe, src, activeStepId, onStepMarkerClick, className, ref }: RecipeVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [muted, setMuted] = useState(false)
  const [mediaDuration, setMediaDuration] = useState<number | null>(null)
  const [captions, setCaptions] = useState(!src)
  const isFrameMode = !src
  const duration = (isFrameMode ? recipe.videoDuration : mediaDuration) || recipe.videoDuration

  useImperativeHandle(ref, () => ({
    seek(seconds, autoplay) {
      const t = Math.min(Math.max(seconds, 0), duration)
      setTime(t)
      if (videoRef.current) {
        videoRef.current.currentTime = t
        if (autoplay) void videoRef.current.play()
      } else if (autoplay) {
        setPlaying(true)
      }
    },
    pause() {
      videoRef.current?.pause()
      setPlaying(false)
    },
  }))

  useEffect(() => {
    if (!isFrameMode || !playing) return
    const id = setInterval(() => {
      setTime((t) => {
        const next = t + TICK
        if (next >= duration) {
          setPlaying(false)
          return duration
        }
        return next
      })
    }, TICK * 1000)
    return () => clearInterval(id)
  }, [isFrameMode, playing, duration])

  const togglePlay = () => {
    const v = videoRef.current
    if (v) {
      if (v.paused) void v.play()
      else v.pause()
    } else {
      if (time >= duration) setTime(0)
      setPlaying((p) => !p)
    }
  }

  const scrub = (t: number) => {
    setTime(t)
    if (videoRef.current) videoRef.current.currentTime = t
  }

  const currentFrameIndex = Math.max(
    0,
    recipe.steps.findLastIndex((s) => s.timestamp <= time),
  )
  const caption = recipe.transcript.find((l) => time >= l.start && time < l.end)?.text

  return (
    <div className={cn('flex flex-col overflow-hidden rounded-lg bg-foreground text-background', className)}>
      <div className="relative aspect-video w-full overflow-hidden">
        {isFrameMode ? (
          <button
            type="button"
            onClick={togglePlay}
            className="group absolute inset-0 block h-full w-full cursor-pointer"
            aria-label={playing ? 'Pause' : 'Play'}
          >
            {recipe.steps.map((s, i) =>
              s.image ? (
                <Image
                  key={s.id}
                  src={s.image}
                  alt={i === currentFrameIndex ? `Video frame: ${s.title}` : ''}
                  fill
                  sizes="(min-width: 1024px) 60vw, 100vw"
                  priority={i === 0}
                  className={cn(
                    'object-cover transition-opacity duration-700',
                    i === currentFrameIndex ? 'opacity-100' : 'opacity-0',
                    playing && i === currentFrameIndex && 'scale-[1.04] transition-[opacity,transform] duration-[8000ms]',
                  )}
                />
              ) : null,
            )}
          </button>
        ) : (
          <video
            ref={videoRef}
            src={src}
            playsInline
            muted={muted}
            onClick={togglePlay}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
            onLoadedMetadata={(e) => setMediaDuration(e.currentTarget.duration)}
            className="absolute inset-0 h-full w-full bg-foreground object-contain"
          />
        )}

        {isFrameMode && (
          <span className="pointer-events-none absolute top-3 left-3 rounded-sm bg-foreground/70 px-2 py-1 text-[11px] font-medium tracking-wide text-background backdrop-blur">
            Demo · frames from Dadi&apos;s video
          </span>
        )}

        {!playing && (
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center animate-in fade-in zoom-in-90 duration-200">
            <span className="flex size-14 items-center justify-center rounded-full bg-background/90 text-foreground shadow-lg transition-transform duration-200 group-hover:scale-105">
              <Play className="ml-0.5 size-6 fill-current" aria-hidden />
            </span>
          </span>
        )}

        {captions && caption && (
          <p
            key={caption}
            aria-live="polite"
            className="pointer-events-none absolute inset-x-4 bottom-4 mx-auto w-fit max-w-[90%] rounded-sm bg-foreground/75 px-3 py-1.5 text-center font-serif text-base italic leading-snug text-background backdrop-blur-xs animate-in fade-in duration-300 md:text-lg"
          >
            {caption}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 px-3 pt-3 pb-3 md:px-4">
        <div className="relative h-5">
          <input
            type="range"
            min={0}
            max={duration}
            step={0.25}
            value={time}
            onChange={(e) => scrub(Number(e.target.value))}
            aria-label="Seek video"
            aria-valuetext={formatTimestamp(time)}
            className="absolute inset-0 h-5 w-full cursor-pointer appearance-none bg-transparent accent-accent [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-background/25 [&::-webkit-slider-thumb]:-mt-1.5 [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-background"
          />
          {recipe.steps.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                scrub(s.timestamp)
                onStepMarkerClick?.(i)
              }}
              title={`Step ${s.number}: ${s.title}`}
              aria-label={`Jump to step ${s.number}, ${s.title}`}
              style={{ left: `${(s.timestamp / duration) * 100}%` }}
              className={cn(
                'absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-foreground transition-transform hover:scale-150',
                s.id === activeStepId ? 'bg-accent scale-150' : 'bg-background/70',
              )}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? 'Pause' : 'Play'}
            className="flex size-8 items-center justify-center rounded-md hover:bg-background/10"
          >
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
          </button>
          <span className="font-mono text-xs tabular-nums text-background/75">
            {formatTimestamp(time)} / {formatTimestamp(duration)}
          </span>
          <span className="ml-1 hidden truncate text-xs text-background/60 sm:inline">
            Step {recipe.steps[currentFrameIndex]?.number} · {recipe.steps[currentFrameIndex]?.title}
          </span>
          <div className="ml-auto flex items-center gap-1">
            <button
              type="button"
              onClick={() => setCaptions((c) => !c)}
              aria-pressed={captions}
              aria-label="Show Dadi's words as captions"
              className={cn(
                'flex size-8 items-center justify-center rounded-md hover:bg-background/10',
                !captions && 'text-background/50',
              )}
            >
              <Captions className="size-4" />
            </button>
            {!isFrameMode && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                aria-label={muted ? 'Unmute' : 'Mute'}
                className="flex size-8 items-center justify-center rounded-md hover:bg-background/10"
              >
                {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
