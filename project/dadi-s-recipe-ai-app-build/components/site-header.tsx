import Link from 'next/link'
import { DEMO_RECIPE_ID } from '@/lib/mock'
import { isMockMode } from '@/lib/api/client'
import { cn } from '@/lib/utils'

const links = [
  { href: '/', label: 'Home', key: 'home' },
  { href: `/recipe/${DEMO_RECIPE_ID}`, label: 'Recipe Studio', key: 'studio' },
  { href: `/recipe/${DEMO_RECIPE_ID}/cook`, label: 'Cook Along', key: 'cook' },
] as const

export function SiteHeader({ active }: { active?: (typeof links)[number]['key'] }) {
  return (
    <header className="border-b border-border bg-background/90 backdrop-blur supports-backdrop-filter:bg-background/75 sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 md:px-8">
        <Link
          href="/"
          className="group flex items-baseline gap-2 font-serif text-xl tracking-tight text-foreground transition-opacity hover:opacity-90"
        >
          <span className="italic">Dadi&apos;s</span>
          <span className="font-medium">Recipe</span>
          <span className="rounded-sm bg-primary px-1.5 py-0.5 font-sans text-[11px] font-semibold tracking-wider text-primary-foreground transition-transform duration-300 group-hover:-translate-y-0.5">
            AI
          </span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <Link
              key={l.key}
              href={l.href}
              aria-current={active === l.key ? 'page' : undefined}
              className={cn(
                'relative rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors duration-200 hover:text-foreground',
                active === l.key &&
                  'font-medium text-foreground after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:rounded-full after:bg-accent after:animate-in after:fade-in after:zoom-in-x-50 after:duration-300',
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>
        {isMockMode && (
          <span className="rounded-full border border-border bg-card px-2.5 py-1 text-xs text-muted-foreground">
            Demo data
          </span>
        )}
      </div>
    </header>
  )
}
