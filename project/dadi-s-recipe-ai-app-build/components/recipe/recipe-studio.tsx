'use client'

import Image from '@/components/ui/safe-image'
import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, CircleHelp, Clock, Info, Users } from 'lucide-react'
import type { AskDadiContext, Ingredient, QuestionForDadi, Recipe } from '@/lib/types'
import { formatMinutes, formatTimestamp } from '@/lib/format'
import { useCookingSession, useRecipeProgress } from '@/lib/session/cooking-session'
import { AskDadiSheet } from './ask-dadi-sheet'
import { IngredientChecklist } from './ingredient-checklist'
import { StatusBadge, statusMeta } from './status-badge'
import { Reveal } from '@/components/ui/reveal'

export function RecipeStudio({ recipe }: { recipe: Recipe }) {
  const { uploadedVideo } = useCookingSession()
  const progress = useRecipeProgress(recipe.id)
  const [ask, setAsk] = useState<{ context: AskDadiContext; question?: string } | null>(null)

  const baseContext: AskDadiContext = { recipeId: recipe.id, recipeTitle: recipe.title }

  const askAboutIngredient = (ing: Ingredient) =>
    setAsk({
      context: { ...baseContext, ingredientId: ing.id, ingredientName: ing.name, spoken: ing.spoken, timestamp: ing.timestamp },
      question: `How much ${ing.name.toLowerCase()} should I use?`,
    })

  const askQuestion = (q: QuestionForDadi) => {
    const ing = recipe.ingredients.find((i) => i.id === q.ingredientId)
    const step = recipe.steps.find((s) => s.id === q.stepId)
    setAsk({
      context: {
        ...baseContext,
        ingredientId: ing?.id,
        ingredientName: ing?.name,
        spoken: ing?.spoken,
        stepId: step?.id,
        stepTitle: step?.title,
        timestamp: q.timestamp,
      },
      question: q.question,
    })
  }

  const checkedCount = progress.checkedIngredients.length

  return (
    <main className="pb-28">
      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 pt-8 md:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12 lg:pt-12">
        <div className="flex flex-col justify-end gap-5 animate-in fade-in slide-in-from-bottom-2 duration-700 lg:order-1 lg:pb-4">
          {uploadedVideo && (
            <p className="flex items-start gap-2 rounded-md bg-estimate-soft px-3 py-2 text-sm leading-relaxed text-estimate">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                Received <strong className="font-semibold">{uploadedVideo.fileName}</strong>. In demo mode we show a sample recipe; your video plays in Cook Along.
              </span>
            </p>
          )}
          <p className="text-eyebrow text-accent">Recipe Studio · as told by {recipe.narrator}</p>
          <h1 className="font-serif text-5xl leading-[1.02] tracking-tight text-balance md:text-6xl">
            {recipe.title}
            {recipe.localTitle && (
              <span className="mt-2 block font-sans text-2xl font-normal tracking-normal text-muted-foreground">{recipe.localTitle}</span>
            )}
          </h1>
          <p className="max-w-xl text-lg leading-relaxed text-pretty">{recipe.description}</p>
          {recipe.story && <p className="max-w-xl leading-relaxed text-muted-foreground text-pretty">{recipe.story}</p>}
          <dl className="flex flex-wrap gap-x-8 gap-y-3 border-t border-border pt-5 text-sm">
            {[
              { label: 'Prep', value: formatMinutes(recipe.prepMinutes), Icon: Clock },
              { label: 'Cook', value: formatMinutes(recipe.cookMinutes), Icon: Clock },
              { label: 'Serves', value: String(recipe.servings), Icon: Users },
              { label: 'Video', value: `${formatTimestamp(recipe.videoDuration)} · ${recipe.language}`, Icon: null },
            ].map((m) => (
              <div key={m.label} className="flex flex-col gap-0.5">
                <dt className="text-xs text-muted-foreground">{m.label}</dt>
                <dd className="font-medium">{m.value}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-muted shadow-paper-lg animate-in fade-in slide-in-from-bottom-3 duration-1000 [animation-delay:140ms] [animation-fill-mode:both] lg:order-2 lg:aspect-[5/4]">
          <Image
            src={recipe.heroImage}
            alt={`Finished ${recipe.title}`}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </section>

      <div className="mx-auto mt-14 grid max-w-6xl grid-cols-1 gap-12 px-5 md:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <aside aria-labelledby="ingredients-heading" className="lg:sticky lg:top-24 lg:self-start">
          <div className="flex flex-col gap-2.5 border-b border-foreground pb-3">
            <div className="flex items-baseline justify-between">
              <h2 id="ingredients-heading" className="font-serif text-3xl">Ingredients</h2>
              <span className="text-sm text-muted-foreground tabular-nums">
                {checkedCount}/{recipe.ingredients.length} ready
              </span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
                style={{ width: `${recipe.ingredients.length ? Math.round((checkedCount / recipe.ingredients.length) * 100) : 0}%` }}
              />
            </div>
          </div>
          <IngredientChecklist
            ingredients={recipe.ingredients}
            checked={progress.checkedIngredients}
            choices={progress.quantityChoices}
            onToggle={progress.toggleIngredient}
            onAsk={askAboutIngredient}
          />
          <ul className="mt-4 flex flex-col gap-1.5 rounded-md bg-secondary px-4 py-3 text-xs text-muted-foreground" aria-label="Label legend">
            {(['confirmed', 'estimate', 'ask'] as const).map((k) => (
              <li key={k}>
                <span className="font-medium text-foreground">{statusMeta[k].label}:</span> {statusMeta[k].description}
              </li>
            ))}
          </ul>
        </aside>

        <div className="flex flex-col gap-14">
          <section aria-labelledby="steps-heading">
            <div className="border-b border-foreground pb-3">
              <h2 id="steps-heading" className="font-serif text-3xl">Method</h2>
            </div>
            <ol className="flex flex-col divide-y divide-border">
              {recipe.steps.map((s, i) => (
                <li key={s.id} className="py-7">
                  <Reveal delay={Math.min(i * 50, 200)} className="group grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 md:grid-cols-[auto_1fr_8rem]">
                    <span className="font-serif text-4xl leading-none text-accent transition-transform duration-300 group-hover:scale-105" aria-hidden>
                      {s.number}
                    </span>
                    <div className="flex min-w-0 flex-col gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-xl font-semibold">
                          <span className="sr-only">Step {s.number}: </span>
                          {s.title}
                        </h3>
                        <StatusBadge status={s.status} />
                      </div>
                      <p className="leading-relaxed">{s.instruction}</p>
                      <blockquote className="flex flex-col gap-1 border-l-2 border-accent/60 pl-4 transition-colors duration-300 group-hover:border-accent">
                        <p className="font-serif text-lg italic leading-snug">“{s.dadiWords}”</p>
                        <footer className="text-sm text-muted-foreground">
                          {s.translation} · <span className="tabular-nums">{formatTimestamp(s.timestamp)}</span>
                        </footer>
                      </blockquote>
                      {(s.reviewNote || s.durationHint) && (
                        <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          {s.durationHint && (
                            <span className="flex items-center gap-1">
                              <Clock className="size-3.5" aria-hidden />
                              {s.durationHint}
                            </span>
                          )}
                          {s.reviewNote && <span>{s.reviewNote}</span>}
                        </p>
                      )}
                    </div>
                    {s.image && (
                      <div className="relative col-span-2 aspect-video overflow-hidden rounded-md bg-muted shadow-paper md:col-span-1 md:aspect-square">
                        <Image
                          src={s.image}
                          alt={`Frame at ${formatTimestamp(s.timestamp)}: ${s.title}`}
                          fill
                          sizes="(min-width: 768px) 8rem, 100vw"
                          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                    )}
                  </Reveal>
                </li>
              ))}
            </ol>
          </section>

          <Reveal>
            <section aria-labelledby="questions-heading" className="rounded-xl bg-ask-soft p-6 md:p-8">
              <div className="flex flex-col gap-2 pb-5">
                <h2 id="questions-heading" className="flex items-center gap-2 font-serif text-3xl">
                  <CircleHelp className="size-6 text-ask" aria-hidden />
                  Questions for Dadi
                </h2>
                <p className="leading-relaxed text-foreground/80">
                  Things the video couldn&apos;t settle. Call her, or ask the assistant for a best guess.
                </p>
              </div>
              <ul className="flex flex-col gap-3">
                {recipe.questions.map((q) => (
                  <li key={q.id} className="flex flex-col gap-3 rounded-lg bg-card p-4 shadow-paper transition-all duration-200 hover:-translate-y-0.5 sm:flex-row sm:items-center">
                    <div className="flex flex-1 flex-col gap-1">
                      <p className="font-medium">{q.question}</p>
                      <p className="text-sm leading-relaxed text-muted-foreground">{q.context}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => askQuestion(q)}
                      className="shrink-0 rounded-md border border-ask/30 px-3 py-2 text-sm font-medium text-ask transition-all duration-200 hover:bg-ask-soft active:scale-95"
                    >
                      Ask Dadi
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        </div>
      </div>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3 md:px-8">
          <p className="hidden text-sm text-muted-foreground sm:block">
            {recipe.steps.length} steps · {recipe.questions.length} open questions
          </p>
          <Link
            href={`/recipe/${recipe.id}/cook`}
            className="group flex h-12 w-full items-center justify-center gap-2 rounded-md bg-primary px-6 text-base font-medium text-primary-foreground shadow-paper transition-all duration-200 hover:bg-primary-deep active:scale-[0.99] sm:w-auto"
          >
            Start Cooking Along
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
          </Link>
        </div>
      </div>

      <AskDadiSheet
        open={ask !== null}
        onOpenChange={(o) => !o && setAsk(null)}
        context={ask?.context ?? baseContext}
        initialQuestion={ask?.question}
      />
    </main>
  )
}
