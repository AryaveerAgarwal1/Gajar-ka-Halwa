import { statusMeta } from '@/components/recipe/status-badge'
import { Reveal } from '@/components/ui/reveal'

const steps = [
  {
    title: 'Upload her video',
    body: 'Any phone recording works — Hindi, Punjabi, Tamil or a mix. No editing needed.',
  },
  {
    title: 'We listen and watch',
    body: 'Her words are transcribed and translated. Ingredients are matched to what appears on screen.',
  },
  {
    title: 'Cook along with her',
    body: 'Follow step by step with the video beside you. Unsure? Ask Dadi, right in the step.',
  },
]

export function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-16 md:px-8 lg:grid-cols-[1fr_2fr] lg:py-20">
        <Reveal className="flex flex-col gap-4">
          <h2 id="how-heading" className="font-serif text-4xl leading-tight tracking-tight text-balance">
            Honest about what Dadi said — and what she didn&apos;t.
          </h2>
          <p className="leading-relaxed text-muted-foreground">
            Every ingredient and step carries a label, so you always know where it came from.
          </p>
          <ul className="flex flex-col gap-2 pt-2">
            {(['confirmed', 'estimate', 'ask'] as const).map((k) => {
              const { label, description, className, Icon } = statusMeta[k]
              return (
                <li key={k} className="flex items-center gap-3 text-sm">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium transition-transform duration-200 hover:scale-105 ${className}`}>
                    <Icon className="size-3.5" aria-hidden />
                    {label}
                  </span>
                  <span className="text-muted-foreground">{description}</span>
                </li>
              )
            })}
          </ul>
        </Reveal>
        <ol className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.title}>
              <Reveal delay={i * 110} className="group flex flex-col gap-3 border-t border-foreground/15 pt-5 transition-colors duration-300 hover:border-accent">
                <span className="font-serif text-3xl text-accent transition-transform duration-300 group-hover:translate-x-0.5">{i + 1}</span>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{s.body}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
