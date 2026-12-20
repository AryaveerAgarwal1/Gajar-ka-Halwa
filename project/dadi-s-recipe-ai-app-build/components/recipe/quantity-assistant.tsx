'use client'

import { useId, useState } from 'react'
import { Check, MessageCircleQuestion, PencilLine, Sparkles } from 'lucide-react'
import type { Ingredient, QuantityChoice } from '@/lib/types'
import { cn } from '@/lib/utils'

interface QuantityAssistantProps {
  ingredient: Ingredient
  choice?: QuantityChoice
  onChoose: (choice: QuantityChoice | null) => void
  onAskDadi: () => void
}

const units = ['tbsp', 'tsp', 'cup', 'g', 'ml', 'pinch', 'handful']
const sourceLabel: Record<QuantityChoice['source'], string> = {
  ai: 'AI suggestion',
  dadi: 'Ask Dadi',
  user: 'your own amount',
}

const NUMBER = String.raw`\d+(?:\.\d+)?|\d+\/\d+|\d+\s+\d+\/\d+`
const amountPattern = new RegExp(`^(?:${NUMBER})(?:\\s*[-–]\\s*(?:${NUMBER}))?$`)

function validateAmount(raw: string) {
  const value = raw.trim()
  if (!value) return 'Enter an amount.'
  if (!amountPattern.test(value)) return 'Use a number like 2, 1.5, 3/4 or 2–3.'
  if (/^0+(?:\.0+)?$/.test(value)) return 'Amount must be more than zero.'
  return null
}

export function QuantityAssistant({ ingredient, choice, onChoose, onAskDadi }: QuantityAssistantProps) {
  const suggestion = ingredient.aiSuggestion
  const defaultUnit = suggestion?.unit.split(',')[0].trim() ?? 'tbsp'
  const [editing, setEditing] = useState(false)
  const [amount, setAmount] = useState(choice?.source === 'user' ? choice.amount : '')
  const [unit, setUnit] = useState(choice?.source === 'user' ? choice.unit : defaultUnit)
  const [error, setError] = useState<string | null>(null)
  const id = useId()

  const valueFor = (source: QuantityChoice['source']) =>
    choice?.source === source ? `${choice.amount} ${choice.unit}` : null

  const options = [
    {
      source: 'ai' as const,
      Icon: Sparkles,
      label: 'AI suggestion',
      value: suggestion ? `${suggestion.amount} ${suggestion.unit}` : 'Not available',
      hint: 'Estimated from the video',
      disabled: !suggestion,
      onSelect: () => {
        if (!suggestion) return
        setEditing(false)
        onChoose({ source: 'ai', amount: suggestion.amount, unit: suggestion.unit })
      },
    },
    {
      source: 'dadi' as const,
      Icon: MessageCircleQuestion,
      label: 'Ask Dadi',
      value: valueFor('dadi') ?? 'Ask the assistant',
      hint: 'Grounded in her recipe',
      disabled: false,
      onSelect: () => {
        setEditing(false)
        onAskDadi()
      },
    },
    {
      source: 'user' as const,
      Icon: PencilLine,
      label: 'My own quantity',
      value: valueFor('user') ?? 'Enter an amount',
      hint: 'However your family makes it',
      disabled: false,
      onSelect: () => {
        setError(null)
        setEditing(true)
      },
    },
  ]

  return (
    <section
      aria-label={`Quantity for ${ingredient.name}`}
      className="flex flex-col gap-5 rounded-xl border border-estimate/20 bg-estimate-soft/50 p-5 md:p-6"
    >
      <header className="flex flex-col gap-2">
        <p className="text-eyebrow text-[10px] text-estimate">Dadi didn&apos;t measure this</p>
        <h3 className="font-serif text-2xl leading-tight tracking-tight">How much {ingredient.name.toLowerCase()}?</h3>
        {ingredient.spoken && (
          <p className="font-serif text-base italic leading-snug text-foreground/75">
            She said: &ldquo;{ingredient.spoken}&rdquo;
          </p>
        )}
      </header>

      <div role="group" aria-label="Choose a quantity" className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {options.map(({ source, Icon, label, value, hint, disabled, onSelect }) => {
          const selected = choice?.source === source || (source === 'user' && editing)
          return (
            <button
              key={source}
              type="button"
              onClick={onSelect}
              disabled={disabled}
              aria-pressed={selected}
              className={cn(
                'group relative flex items-start gap-3 rounded-lg border bg-card p-3.5 text-left transition-all sm:flex-col sm:gap-2',
                selected
                  ? 'border-primary shadow-paper ring-1 ring-primary'
                  : 'border-border hover:border-primary/50 hover:shadow-paper',
                disabled && 'cursor-not-allowed opacity-50',
              )}
            >
              <span
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center rounded-full transition-colors',
                  selected ? 'bg-primary text-primary-foreground' : 'bg-secondary text-foreground/70',
                )}
              >
                {selected ? <Check className="size-4" aria-hidden /> : <Icon className="size-4" aria-hidden />}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-xs font-medium text-muted-foreground">{label}</span>
                <span className="text-base font-semibold leading-snug">{value}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">{hint}</span>
              </span>
            </button>
          )
        })}
      </div>

      {suggestion && !editing && (
        <p className="flex items-start gap-2 text-sm leading-relaxed text-foreground/80">
          <Sparkles className="mt-0.5 size-3.5 shrink-0 text-estimate" aria-hidden />
          <span>
            <span className="font-medium text-foreground">Why {suggestion.amount} {suggestion.unit}? </span>
            {suggestion.rationale}
          </span>
        </p>
      )}

      {editing && (
        <form
          noValidate
          className="flex flex-col gap-3 rounded-lg bg-card p-4 animate-in fade-in slide-in-from-top-1"
          onSubmit={(e) => {
            e.preventDefault()
            const problem = validateAmount(amount)
            setError(problem)
            if (problem) return
            onChoose({ source: 'user', amount: amount.trim(), unit })
            setEditing(false)
          }}
        >
          <div className="flex flex-wrap items-end gap-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-amount`} className="text-xs font-medium text-muted-foreground">
                Amount
              </label>
              <input
                id={`${id}-amount`}
                inputMode="decimal"
                autoFocus
                value={amount}
                maxLength={10}
                placeholder="e.g. 2"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? `${id}-error` : undefined}
                onChange={(e) => {
                  setAmount(e.target.value)
                  if (error) setError(null)
                }}
                className="h-10 w-28 rounded-md border border-input bg-background px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 aria-invalid:border-destructive"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${id}-unit`} className="text-xs font-medium text-muted-foreground">
                Unit
              </label>
              <select
                id={`${id}-unit`}
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="h-10 rounded-md border border-input bg-background px-2.5 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
              >
                {[...new Set([unit, ...units])].map((u) => (
                  <option key={u}>{u}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="h-10 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-deep"
            >
              Use this amount
            </button>
            <button
              type="button"
              onClick={() => {
                setEditing(false)
                setError(null)
              }}
              className="h-10 px-2 text-sm text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
          {error && (
            <p id={`${id}-error`} role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </form>
      )}

      {choice && !editing && (
        <p
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 border-t border-estimate/15 pt-4 text-sm"
        >
          <span className="flex items-center gap-2 text-confirmed">
            <Check className="size-4" aria-hidden />
            <span>
              Using <strong className="font-semibold">{choice.amount} {choice.unit}</strong> from {sourceLabel[choice.source]}
            </span>
          </span>
          <button
            type="button"
            onClick={() => onChoose(null)}
            className="text-sm font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            Clear
          </button>
        </p>
      )}
    </section>
  )
}
