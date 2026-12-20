'use client'

import Image from '@/components/ui/safe-image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  LifeBuoy,
  MessageCircleQuestion,
  Play,
  RotateCcw,
  Undo2,
} from 'lucide-react'
import type { AskDadiContext, Ingredient, Recipe } from '@/lib/types'
import { formatTimestamp } from '@/lib/format'
import { useCookingSession, useRecipeProgress } from '@/lib/session/cooking-session'
import { cn } from '@/lib/utils'
import { AskDadiSheet } from './ask-dadi-sheet'
import { IngredientChecklist } from './ingredient-checklist'
import { NeedHelpDialog } from './need-help-dialog'
import { QuantityAssistant } from './quantity-assistant'
import { RecipeVideo, type RecipeVideoHandle } from './recipe-video'
import { StatusBadge } from './status-badge'

export function CookAlong({ recipe }: { recipe: Recipe }) {
  const { uploadedVideo } = useCookingSession()
  const progress = useRecipeProgress(recipe.id)
  const videoRef = useRef<RecipeVideoHandle>(null)
  const [helpOpen, setHelpOpen] = useState(false)
  const [ask, setAsk] = useState<{ context: AskDadiContext; question?: string } | null>(null)
  const [finishNotice, setFinishNotice] = useState(false)

  const total = recipe.steps.length
  const index = Math.min(progress.currentStepIndex, total - 1)
  const step = recipe.steps[index]
  const nextStep = recipe.steps[index + 1]
  const isLast = index === total - 1
  const isComplete = progress.completedSteps.includes(step.id)
  const completedCount = progress.completedSteps.length
  const allDone = completedCount === total
  const percent = Math.round((completedCount / total) * 100)
  const firstOpenIndex = recipe.steps.findIndex((s) => !progress.completedSteps.includes(s.id))
  const vague = step.vagueIngredientIds
    .map((id) => recipe.ingredients.find((i) => i.id === id))
    .filter(Boolean) as Ingredient[]
  const stepIngredients = recipe.ingredients.filter((i) => step.ingredientIds.includes(i.id))

  const goTo = (i: number) => {
    const next = Math.max(0, Math.min(i, total - 1))
    setFinishNotice(false)
    progress.setCurrentStepIndex(next)
    videoRef.current?.seek(recipe.steps[next].timestamp)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const markDone = () => {
    progress.setStepComplete(step.id, true)
    if (!isLast) goTo(index + 1)
    else setFinishNotice(true)
  }

  const stepContext: AskDadiContext = {
    recipeId: recipe.id,
    recipeTitle: recipe.title,
    stepId: step.id,
    stepTitle: step.title,
    timestamp: step.timestamp,
    spoken: step.dadiWords,
  }

  const quantityFor = (ing: Ingredient) => {
    const choice = progress.quantityChoices[ing.id]
    if (choice) return `${choice.amount} ${choice.unit}`
    if (ing.normalized) return `${ing.normalized.amount} ${ing.normalized.unit.split(',')[0]}`
    if (ing.aiSuggestion) return `~${ing.aiSuggestion.amount} ${ing.aiSuggestion.unit.split(',')[0]}`
    return null
  }

  const checklist = (
    <IngredientChecklist
      compact
      ingredients={recipe.ingredients}
      checked={progress.checkedIngredients}
      choices={progress.quantityChoices}
      onToggle={progress.toggleIngredient}
    />
  )

  return (
    <main className="pb-32 lg:pb-20">
      <div className="border-b border-border bg-card/60">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 md:px-8">
          <div className="flex items-center justify-between gap-4">
            <Link
              href={`/recipe/${recipe.id}`}
              className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-4 shrink-0" aria-hidden />
              <span className="truncate">Back to recipe</span>
            </Link>
            <p className="shrink-0 text-sm text-muted-foreground tabular-nums" aria-live="polite">
              <span className="font-semibold text-foreground">{completedCount}</span> of {total} steps done
              <span className="ml-2 hidden text-muted-foreground sm:inline">· {percent}%</span>
            </p>
          </div>
          <nav aria-label="Steps">
            <ol className="flex gap-1">
              {recipe.steps.map((s, i) => {
                const done = progress.completedSteps.includes(s.id)
                const current = i === index
                return (
                  <li key={s.id} className="flex-1">
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Step ${s.number}: ${s.title}${done ? ', done' : ''}`}
                      aria-current={current ? 'step' : undefined}
                      title={s.title}
                      className="group flex w-full flex-col gap-1.5 py-1 text-left"
                    >
                      <span
                        className={cn(
                          'block h-1.5 w-full rounded-full transition-all duration-300',
                          current
                            ? 'scale-y-110 bg-accent'
                            : done
                              ? 'bg-primary'
                              : 'bg-border group-hover:bg-muted-foreground/40',
                        )}
                      />
                      <span
                        className={cn(
                          'hidden truncate text-[11px] leading-tight lg:block',
                          current ? 'font-medium text-foreground' : 'text-muted-foreground',
                        )}
                      >
                        {s.title}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          </nav>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pt-6 md:px-8 md:pt-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:gap-12">
        <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
          <RecipeVideo
            ref={videoRef}
            recipe={recipe}
            src={uploadedVideo?.url ?? recipe.videoUrl}
            activeStepId={step.id}
            onStepMarkerClick={(i) => {
              setFinishNotice(false)
              progress.setCurrentStepIndex(i)
            }}
          />
          <section
            aria-labelledby="cook-ingredients"
            className="hidden rounded-xl border border-border bg-card px-5 py-4 shadow-paper lg:block"
          >
            <h2 id="cook-ingredients" className="flex items-baseline justify-between pb-2 text-sm font-semibold">
              Ingredients
              <span className="font-normal text-muted-foreground tabular-nums">
                {progress.checkedIngredients.length}/{recipe.ingredients.length} ready
              </span>
            </h2>
            {checklist}
          </section>
        </div>

        <section aria-labelledby="current-step" className="flex flex-col gap-8">
          <div key={step.id} className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <header className="flex flex-col gap-4">
              <div className="flex items-end gap-4">
                <span
                  aria-hidden
                  className="font-serif display text-7xl leading-[0.8] text-accent tabular-nums md:text-8xl"
                >
                  {step.number}
                </span>
                <div className="flex flex-col gap-2 pb-1">
                  <span className="text-eyebrow text-[10px] text-muted-foreground">
                    Step {step.number} of {total}
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusBadge status={step.status} />
                    {step.durationHint && <span className="text-sm text-muted-foreground">{step.durationHint}</span>}
                    {isComplete && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                        <Check className="size-3" aria-hidden /> Done
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <h1 id="current-step" className="font-serif display text-4xl leading-[1.05] text-balance md:text-5xl">
                {step.title}
              </h1>
              <p className="text-lg leading-relaxed text-pretty text-foreground/85">{step.instruction}</p>
            </header>

            <figure className="relative flex flex-col gap-3 border-l-2 border-accent py-1 pl-5 md:pl-6">
              <span className="text-eyebrow text-[10px] text-accent">In Dadi&apos;s words</span>
              <blockquote className="font-serif text-2xl italic leading-snug text-pretty md:text-[1.75rem]">
                &ldquo;{step.dadiWords}&rdquo;
              </blockquote>
              <figcaption className="flex flex-col gap-3">
                <p className="text-sm leading-relaxed text-muted-foreground">{step.translation}</p>
                <button
                  type="button"
                  onClick={() => videoRef.current?.seek(step.timestamp, true)}
                  className="flex w-fit items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-primary-deep transition-colors hover:border-primary"
                >
                  <Play className="size-3.5 fill-current" aria-hidden />
                  Watch her do it
                  <span className="font-mono text-xs text-muted-foreground tabular-nums">
                    {formatTimestamp(step.timestamp)}
                  </span>
                </button>
              </figcaption>
            </figure>

            {stepIngredients.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">
                  You&apos;ll need <span className="font-normal text-muted-foreground">— tap when it&apos;s ready</span>
                </h2>
                <ul className="flex flex-wrap gap-2">
                  {stepIngredients.map((ing) => {
                    const checked = progress.checkedIngredients.includes(ing.id)
                    const qty = quantityFor(ing)
                    return (
                      <li key={ing.id}>
                        <button
                          type="button"
                          aria-pressed={checked}
                          onClick={() => progress.toggleIngredient(ing.id)}
                          className={cn(
                            'flex items-center gap-2 rounded-full border py-1.5 pr-3.5 pl-2 text-sm transition-all duration-200 active:scale-95',
                            checked
                              ? 'border-primary bg-primary text-primary-foreground shadow-paper'
                              : 'border-border bg-card hover:border-primary/60',
                          )}
                        >
                          <span
                            aria-hidden
                            className={cn(
                              'flex size-5 items-center justify-center rounded-full border transition-colors',
                              checked ? 'border-primary-foreground/40 bg-primary-foreground/15' : 'border-foreground/25',
                            )}
                          >
                            {checked && <Check className="size-3 animate-in zoom-in-50 duration-150" strokeWidth={3} />}
                          </span>
                          <span className="font-medium">{ing.name}</span>
                          {qty && (
                            <span className={cn('tabular-nums', checked ? 'text-primary-foreground/80' : 'text-muted-foreground')}>
                              {qty}
                            </span>
                          )}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            )}

            {step.reviewNote && (
              <p className="flex items-start gap-2.5 rounded-lg bg-ask-soft px-4 py-3 text-sm leading-relaxed text-ask">
                <CircleHelp className="mt-0.5 size-4 shrink-0" aria-hidden />
                {step.reviewNote}
              </p>
            )}

            {vague.map((ing) => (
              <QuantityAssistant
                key={ing.id}
                ingredient={ing}
                choice={progress.quantityChoices[ing.id]}
                onChoose={(c) => progress.chooseQuantity(ing.id, c)}
                onAskDadi={() =>
                  setAsk({
                    context: { ...stepContext, ingredientId: ing.id, ingredientName: ing.name, spoken: ing.spoken ?? step.dadiWords },
                    question: `How much ${ing.name.toLowerCase()} should I use?`,
                  })
                }
              />
            ))}

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <span className="text-muted-foreground">Stuck?</span>
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                className="flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
              >
                <LifeBuoy className="size-4 text-primary-deep" aria-hidden />
                Need help
              </button>
              <button
                type="button"
                onClick={() => setAsk({ context: stepContext })}
                className="flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
              >
                <MessageCircleQuestion className="size-4 text-ask" aria-hidden />
                Ask Dadi
              </button>
              <button
                type="button"
                onClick={() => videoRef.current?.seek(step.timestamp, true)}
                className="flex items-center gap-1.5 font-medium text-foreground underline-offset-4 hover:underline"
              >
                <RotateCcw className="size-4 text-muted-foreground" aria-hidden />
                Replay step
              </button>
            </div>
          </div>

          {finishNotice && !allDone && firstOpenIndex >= 0 && (
            <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-secondary px-4 py-3 text-sm animate-in fade-in">
              <span>
                {total - completedCount} {total - completedCount === 1 ? 'step is' : 'steps are'} still open.
              </span>
              <button
                type="button"
                onClick={() => goTo(firstOpenIndex)}
                className="font-medium text-primary-deep underline underline-offset-2"
              >
                Go to step {recipe.steps[firstOpenIndex].number}
              </button>
            </div>
          )}

          {allDone && (
            <div role="status" className="overflow-hidden rounded-xl bg-card shadow-paper animate-in fade-in zoom-in-95 duration-500">
              <div className="relative aspect-[16/7]">
                <Image src={recipe.heroImage} alt={`Finished ${recipe.title}`} fill sizes="(min-width: 1024px) 40vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col gap-2 p-5 md:p-6">
                <p className="font-serif display text-3xl text-confirmed">Just like Dadi makes it.</p>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  All {total} steps done. You still have {recipe.questions.length} questions for her — a good excuse to call.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    progress.reset()
                    setFinishNotice(false)
                    videoRef.current?.seek(0)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className="mt-1 w-fit text-sm font-medium text-primary-deep underline underline-offset-2"
                >
                  Cook again
                </button>
              </div>
            </div>
          )}

          {nextStep && (
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              className="group flex items-center gap-4 rounded-xl border border-border bg-card p-3 text-left shadow-paper transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/50 active:scale-[0.99]"
            >
              <span className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-muted">
                {nextStep.image && (
                  <Image src={nextStep.image} alt="" fill sizes="64px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                )}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-eyebrow text-[10px] text-muted-foreground">Up next · Step {nextStep.number}</span>
                <span className="truncate font-serif text-lg leading-snug">{nextStep.title}</span>
              </span>
              <ArrowRight className="mr-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
            </button>
          )}

          <details className="group rounded-xl border border-border bg-card lg:hidden">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 text-sm font-semibold [&::-webkit-details-marker]:hidden">
              All ingredients
              <span className="flex items-center gap-2 font-normal text-muted-foreground tabular-nums">
                {progress.checkedIngredients.length}/{recipe.ingredients.length} ready
                <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden />
              </span>
            </summary>
            <div className="px-5 pb-3">{checklist}</div>
          </details>

          <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
            <div className="mx-auto flex max-w-xl items-center gap-2 lg:max-w-none lg:border-t lg:border-border lg:pt-6">
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                className="flex h-12 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium transition-colors hover:bg-secondary disabled:pointer-events-none disabled:opacity-40"
              >
                <ArrowLeft className="size-4" aria-hidden />
                <span className="hidden sm:inline">Previous</span>
                <span className="sr-only sm:hidden">Previous step</span>
              </button>
              {isComplete && (
                <button
                  type="button"
                  onClick={() => {
                    progress.setStepComplete(step.id, false)
                    setFinishNotice(false)
                  }}
                  className="flex h-12 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  <Undo2 className="size-4" aria-hidden />
                  <span className="hidden sm:inline">Not done</span>
                  <span className="sr-only sm:hidden">Mark step not done</span>
                </button>
              )}
              <button
                type="button"
                onClick={markDone}
                disabled={isLast && allDone}
                className="flex h-12 flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-base font-medium text-primary-foreground shadow-paper transition-colors hover:bg-primary-deep disabled:bg-confirmed-soft disabled:text-confirmed disabled:shadow-none"
              >
                <Check className="size-4" aria-hidden />
                {isLast ? (allDone ? 'All done' : 'Done — finish') : 'Done — next step'}
              </button>
            </div>
          </div>
        </section>
      </div>

      <NeedHelpDialog step={step} open={helpOpen} onOpenChange={setHelpOpen} onWatch={(t) => videoRef.current?.seek(t, true)} />
      <AskDadiSheet
        key={`${ask?.context.stepId ?? step.id}:${ask?.context.ingredientId ?? ''}`}
        open={ask !== null}
        onOpenChange={(o) => !o && setAsk(null)}
        context={ask?.context ?? stepContext}
        initialQuestion={ask?.question}
        onSeek={(t) => {
          videoRef.current?.seek(t, true)
          setAsk(null)
        }}
        onUseQuantity={
          ask?.context.ingredientId
            ? (q) => {
                progress.chooseQuantity(ask.context.ingredientId!, { source: 'dadi', ...q })
                setAsk(null)
              }
            : undefined
        }
      />
    </main>
  )
}
