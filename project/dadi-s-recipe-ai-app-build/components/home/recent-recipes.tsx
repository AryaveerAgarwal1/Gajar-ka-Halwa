import Image from '@/components/ui/safe-image'
import Link from 'next/link'
import { Reveal } from '@/components/ui/reveal'
import { getRecentRecipes } from '@/lib/api/client'
import type { RecipeSummary } from '@/lib/types'
import { cn } from '@/lib/utils'

const statusLabel: Record<RecipeSummary['status'], string> = {
  ready: 'Ready to cook',
  'needs-review': 'Needs review',
  processing: 'Processing',
}

export async function RecentRecipes() {
  const recipes = await getRecentRecipes()

  return (
    <section aria-labelledby="recent-heading" className="mx-auto max-w-6xl px-5 py-16 md:px-8 lg:py-20">
      <Reveal className="mb-8 flex items-end justify-between gap-4">
        <h2 id="recent-heading" className="font-serif text-4xl tracking-tight">
          The family cookbook
        </h2>
        <p className="hidden text-sm text-muted-foreground md:block">Recently saved recipes</p>
      </Reveal>
      <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {recipes.map((r, i) => {
          const body = (
            <>
              <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-muted shadow-paper transition-shadow duration-300 group-hover:shadow-paper-lg">
                <Image
                  src={r.image}
                  alt={r.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className={cn(
                    'object-cover transition-transform duration-700 ease-out',
                    r.available && 'group-hover:scale-[1.04]',
                    r.status === 'processing' && 'opacity-70',
                  )}
                />
              </div>
              <div className="flex flex-col gap-1.5 pt-4">
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 font-medium',
                      r.status === 'ready' && 'bg-confirmed-soft text-confirmed',
                      r.status === 'needs-review' && 'bg-ask-soft text-ask',
                      r.status === 'processing' && 'bg-secondary text-muted-foreground',
                    )}
                  >
                    {r.status === 'processing' && (
                      <span className="size-1.5 rounded-full bg-accent animate-pulse" aria-hidden />
                    )}
                    {statusLabel[r.status]}
                  </span>
                  {r.openQuestions > 0 && (
                    <span className="text-muted-foreground">{r.openQuestions} questions for Dadi</span>
                  )}
                </div>
                <h3 className="font-serif text-2xl leading-tight transition-colors duration-200 group-hover:text-primary-deep">
                  {r.title}
                  {r.localTitle && <span className="ml-2 font-sans text-base text-muted-foreground">{r.localTitle}</span>}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {r.narrator}
                  {!r.available && ' · Sample card'}
                </p>
              </div>
            </>
          )
          return (
            <li key={r.id}>
              <Reveal delay={i * 90}>
                {r.available ? (
                  <Link
                    href={`/recipe/${r.id}`}
                    className="group block rounded-lg outline-offset-4 transition-transform duration-300 ease-out hover:-translate-y-1"
                  >
                    {body}
                  </Link>
                ) : (
                  <div aria-disabled className="block">
                    {body}
                  </div>
                )}
              </Reveal>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
