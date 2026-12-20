import { CircleCheck, CircleHelp, Sparkles } from 'lucide-react'
import type { VerificationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

export const statusMeta: Record<VerificationStatus, { label: string; description: string; className: string; Icon: typeof CircleCheck }> = {
  confirmed: {
    label: 'Confirmed',
    description: 'Clearly said or shown by Dadi',
    className: 'bg-confirmed-soft text-confirmed',
    Icon: CircleCheck,
  },
  estimate: {
    label: 'AI estimate',
    description: 'Inferred by AI — check before cooking',
    className: 'bg-estimate-soft text-estimate',
    Icon: Sparkles,
  },
  ask: {
    label: 'Ask Dadi',
    description: 'Unclear — worth confirming with her',
    className: 'bg-ask-soft text-ask',
    Icon: CircleHelp,
  },
}

export function StatusBadge({ status, className }: { status: VerificationStatus; className?: string }) {
  const { label, className: tone, Icon } = statusMeta[status]
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium',
        tone,
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}
