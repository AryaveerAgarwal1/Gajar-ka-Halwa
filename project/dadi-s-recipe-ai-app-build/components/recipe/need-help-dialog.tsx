'use client'

import { Check, Eye, PlayCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import type { CookingStep } from '@/lib/types'
import { formatTimestamp } from '@/lib/format'

interface NeedHelpDialogProps {
  step: CookingStep
  open: boolean
  onOpenChange: (open: boolean) => void
  onWatch: (seconds: number) => void
}

export function NeedHelpDialog({ step, open, onOpenChange, onWatch }: NeedHelpDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-5 bg-background p-6 sm:max-w-lg">
        <DialogHeader className="gap-1.5">
          <p className="text-eyebrow text-muted-foreground">Step {step.number} · Help</p>
          <DialogTitle className="font-serif text-2xl font-normal leading-tight">{step.title}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
            General cooking guidance from the AI — not Dadi&apos;s own words.
          </DialogDescription>
        </DialogHeader>

        <section className="flex flex-col gap-1.5">
          <h3 className="text-sm font-semibold">What this step means</h3>
          <p className="text-sm leading-relaxed text-foreground/85">{step.help.meaning}</p>
        </section>

        <section className="flex flex-col gap-2">
          <h3 className="flex items-center gap-1.5 text-sm font-semibold">
            <Eye className="size-4 text-primary" aria-hidden />
            Signs to look for
          </h3>
          <ul className="flex flex-col gap-1.5">
            {step.help.signs.map((s) => (
              <li key={s} className="flex items-start gap-2 text-sm leading-relaxed">
                <Check className="mt-1 size-3.5 shrink-0 text-primary" aria-hidden />
                {s}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-md bg-confirmed-soft px-4 py-3">
          <h3 className="text-sm font-semibold text-confirmed">Move on when</h3>
          <p className="text-sm leading-relaxed text-foreground">{step.help.proceedWhen}</p>
        </section>

        <button
          type="button"
          onClick={() => {
            onWatch(step.timestamp)
            onOpenChange(false)
          }}
          className="flex items-center justify-center gap-2 rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium transition-colors hover:border-primary"
        >
          <PlayCircle className="size-4" aria-hidden />
          Watch Dadi do it ({formatTimestamp(step.timestamp)})
        </button>
      </DialogContent>
    </Dialog>
  )
}
