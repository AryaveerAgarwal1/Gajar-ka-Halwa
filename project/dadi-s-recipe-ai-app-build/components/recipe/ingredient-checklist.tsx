'use client'

import { Check, Eye, Mic, Sparkles } from 'lucide-react'
import type { Ingredient, QuantityChoice } from '@/lib/types'
import { formatTimestamp } from '@/lib/format'
import { cn } from '@/lib/utils'
import { StatusBadge } from './status-badge'

interface IngredientChecklistProps {
  ingredients: Ingredient[]
  checked: string[]
  choices: Record<string, QuantityChoice>
  onToggle: (id: string) => void
  onAsk?: (ingredient: Ingredient) => void
  compact?: boolean
}

export function quantityLabel(ing: Ingredient, choice?: QuantityChoice) {
  if (choice) {
    const tag = { ai: 'AI suggestion, accepted', dadi: 'From Ask Dadi', user: 'Your choice' }[choice.source]
    return { primary: `${choice.amount} ${choice.unit}`, tag }
  }
  if (ing.normalized) return { primary: `${ing.normalized.amount} ${ing.normalized.unit}`, tag: null }
  if (ing.aiSuggestion) return { primary: `~${ing.aiSuggestion.amount} ${ing.aiSuggestion.unit}`, tag: 'AI estimate' }
  return { primary: '—', tag: null }
}

export function IngredientChecklist({ ingredients, checked, choices, onToggle, onAsk, compact }: IngredientChecklistProps) {
  return (
    <ul className="flex flex-col divide-y divide-border">
      {ingredients.map((ing) => {
        const isChecked = checked.includes(ing.id)
        const q = quantityLabel(ing, choices[ing.id])
        return (
          <li key={ing.id} className={cn('flex flex-col gap-1', compact ? 'py-1' : 'py-3')}>
            <label className="group -mx-2 flex cursor-pointer items-start gap-3 rounded-md px-2 py-1.5 transition-colors duration-200 hover:bg-secondary/50">
              <input
                type="checkbox"
                checked={isChecked}
                onChange={() => onToggle(ing.id)}
                className="peer sr-only"
              />
              <span
                aria-hidden
                className={cn(
                  'mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-[5px] border transition-all peer-focus-visible:ring-3 peer-focus-visible:ring-ring/40',
                  isChecked
                    ? 'scale-100 border-primary bg-primary text-primary-foreground'
                    : 'border-foreground/25 bg-card group-hover:border-primary',
                )}
              >
                {isChecked && <Check className="size-3.5 animate-in zoom-in-50 duration-150" strokeWidth={3} />}
              </span>
              <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className={cn('font-medium leading-snug transition-colors', isChecked && 'text-muted-foreground line-through decoration-foreground/30')}>
                  {ing.name}
                  {ing.localName && <span className="ml-1.5 text-sm font-normal text-muted-foreground no-underline">{ing.localName}</span>}
                </span>
                <span className={cn('flex items-center gap-1 text-sm font-semibold tabular-nums', isChecked && 'text-muted-foreground')}>
                  {q.tag === 'AI estimate' && <Sparkles className="size-3.5 text-estimate" aria-label="AI estimate" />}
                  {q.tag && q.tag !== 'AI estimate' && <Check className="size-3.5 text-confirmed" aria-label={q.tag} />}
                  {q.primary}
                </span>
              </span>
            </label>
            <div className="flex min-w-0 flex-col gap-1 pl-8">
              {!compact && (
                <>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {ing.spoken ? (
                      <>
                        Dadi: <span className="font-serif italic text-foreground">“{ing.spoken}”</span>
                      </>
                    ) : (
                      ing.note
                    )}
                    {q.tag && q.tag !== 'AI estimate' && <span className="ml-1.5 text-confirmed">· {q.tag}</span>}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <StatusBadge status={ing.status} />
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      {ing.evidence.includes('speech') && <Mic className="size-3" aria-label="Heard in audio" />}
                      {ing.evidence.includes('visual') && <Eye className="size-3" aria-label="Seen in video" />}
                      {ing.timestamp !== undefined && formatTimestamp(ing.timestamp)}
                    </span>
                    {ing.status === 'ask' && onAsk && (
                      <button
                        type="button"
                        onClick={() => onAsk(ing)}
                        className="ml-auto text-xs font-medium text-ask underline-offset-2 hover:underline"
                      >
                        Ask Dadi
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
