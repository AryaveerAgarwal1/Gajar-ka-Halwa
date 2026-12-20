'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Check, Clock, Info, Quote } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { askDadi, isMockMode } from '@/lib/api/client'
import type { AskDadiContext, ChatMessage, Quantity } from '@/lib/types'
import { formatTimestamp } from '@/lib/format'

interface AskDadiSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  context: AskDadiContext
  initialQuestion?: string
  onSeek?: (seconds: number) => void
  /** When set, answers that include a concrete amount offer a one-tap "Use" action. */
  onUseQuantity?: (quantity: Quantity) => void
}

const starterQuestions = [
  'How much ghee should I use?',
  'What does “bhun lena” mean?',
  'How do I know the carrots are cooked?',
  'Can I skip khoya?',
]

export function AskDadiSheet({ open, onOpenChange, context, initialQuestion, onSeek, onUseQuantity }: AskDadiSheetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [pending, setPending] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)
  const sentInitial = useRef<string | null>(null)

  const send = async (question: string) => {
    const text = question.trim()
    if (!text || pending) return
    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: 'user', text }
    const history = [...messages, userMsg]
    setMessages(history)
    setInput('')
    setPending(true)
    try {
      const answer = await askDadi(text, context, history)
      setMessages((m) => [...m, { id: crypto.randomUUID(), role: 'assistant', answer }])
    } catch {
      setMessages((m) => [
        ...m,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          answer: { suggestion: 'Sorry — I couldn’t reach the Ask Grandma service. Please try again.', isMock: isMockMode },
        },
      ])
    } finally {
      setPending(false)
    }
  }

  useEffect(() => {
    if (open && initialQuestion && sentInitial.current !== initialQuestion) {
      sentInitial.current = initialQuestion
      void send(initialQuestion)
    }
    if (!open) sentInitial.current = null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialQuestion])

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, pending])

  const chips = [
    context.stepTitle && `Step: ${context.stepTitle}`,
    context.ingredientName && `Ingredient: ${context.ingredientName}`,
    context.timestamp !== undefined && `At ${formatTimestamp(context.timestamp)}`,
  ].filter(Boolean) as string[]

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 bg-background p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-5 pt-5 pb-4">
          <SheetTitle className="font-serif text-2xl font-normal">Ask Dadi</SheetTitle>
          <SheetDescription className="text-sm leading-relaxed text-muted-foreground">
            Answers are grounded in {context.recipeTitle}. You&apos;ll always see what Dadi said separately from what&apos;s suggested.
          </SheetDescription>
          {chips.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Question context">
              {chips.map((c) => (
                <li key={c} className="rounded-full bg-secondary px-2.5 py-1 text-xs text-secondary-foreground">
                  {c}
                </li>
              ))}
            </ul>
          )}
          {context.spoken && (
            <p className="mt-3 border-l-2 border-accent pl-3 font-serif text-sm italic text-foreground">
              Dadi said: “{context.spoken}”
            </p>
          )}
        </SheetHeader>

        <div ref={scrollRef} className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5" aria-live="polite">
          {isMockMode && (
            <p className="flex items-start gap-2 rounded-md bg-estimate-soft px-3 py-2 text-xs leading-relaxed text-estimate">
              <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Demo mode: these are sample answers, not from the Ask Grandma agent.
            </p>
          )}

          {messages.length === 0 && !pending && (
            <div className="flex flex-col gap-3">
              <p className="text-sm text-muted-foreground">Try asking</p>
              <div className="flex flex-col gap-2">
                {starterQuestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => send(q)}
                    className="rounded-md border border-border bg-card px-3 py-2.5 text-left text-sm transition-all duration-200 hover:translate-x-0.5 hover:border-primary hover:bg-confirmed-soft active:scale-[0.99]"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m) =>
            m.role === 'user' ? (
              <p
                key={m.id}
                className="ml-auto max-w-[85%] rounded-lg rounded-br-sm bg-primary px-3.5 py-2.5 text-sm leading-relaxed text-primary-foreground animate-in fade-in slide-in-from-bottom-1 duration-200"
              >
                {m.text}
              </p>
            ) : (
              <div key={m.id} className="flex max-w-[95%] flex-col gap-2.5 rounded-lg rounded-bl-sm border border-border bg-card p-4 animate-in fade-in slide-in-from-bottom-1">
                {m.answer?.dadiSaid && (
                  <div className="flex flex-col gap-1">
                    <span className="text-eyebrow text-[10px] text-confirmed">Dadi said</span>
                    <p className="flex items-start gap-2 font-serif text-base italic leading-snug">
                      <Quote className="mt-1 size-3.5 shrink-0 text-accent" aria-hidden />
                      {m.answer.dadiSaid.quote}
                    </p>
                    {onSeek && (
                      <button
                        type="button"
                        onClick={() => onSeek(m.answer!.dadiSaid!.timestamp)}
                        className="flex w-fit items-center gap-1 text-xs font-medium text-primary-deep underline-offset-2 hover:underline"
                      >
                        <Clock className="size-3" aria-hidden />
                        Watch at {formatTimestamp(m.answer.dadiSaid.timestamp)}
                      </button>
                    )}
                  </div>
                )}
                <div className="flex flex-col gap-1">
                  <span className="text-eyebrow text-[10px] text-estimate">Suggestion</span>
                  <p className="text-sm leading-relaxed">{m.answer?.suggestion}</p>
                </div>
                {onUseQuantity && m.answer?.quantity && (
                  <button
                    type="button"
                    onClick={() => onUseQuantity(m.answer!.quantity!)}
                    className="flex w-fit items-center gap-1.5 rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-deep"
                  >
                    <Check className="size-4" aria-hidden />
                    Use {m.answer.quantity.amount} {m.answer.quantity.unit}
                  </button>
                )}
                {m.answer?.uncertain && (
                  <p className="border-t border-border pt-2 text-xs leading-relaxed text-muted-foreground">
                    <span className="font-medium text-ask">Not certain: </span>
                    {m.answer.uncertain}
                  </p>
                )}
              </div>
            ),
          )}

          {pending && (
            <div className="flex w-fit items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-3" aria-label="Dadi is thinking">
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                  style={{ animationDelay: `${i * 120}ms` }}
                />
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void send(input)
          }}
          className="flex items-end gap-2 border-t border-border bg-card p-3"
        >
          <label htmlFor="ask-dadi-input" className="sr-only">
            Your question for Dadi
          </label>
          <textarea
            id="ask-dadi-input"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                void send(input)
              }
            }}
            placeholder="Ask about a step, a word, a quantity…"
            className="max-h-32 min-h-10 flex-1 resize-none rounded-md border border-input bg-background px-3 py-2.5 text-sm leading-relaxed outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30"
          />
          <button
            type="submit"
            disabled={!input.trim() || pending}
            aria-label="Send question"
            className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground transition-colors hover:bg-primary-deep disabled:opacity-40"
          >
            <ArrowUp className="size-4" />
          </button>
        </form>
      </SheetContent>
    </Sheet>
  )
}
