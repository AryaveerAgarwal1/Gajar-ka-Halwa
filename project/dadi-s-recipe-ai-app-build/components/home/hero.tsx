import Image from '@/components/ui/safe-image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { DEMO_RECIPE_ID } from '@/lib/mock'
import { UploadCard } from './upload-card'

export function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pt-10 pb-16 md:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:pt-16 lg:pb-24">
      <div className="flex flex-col gap-8">
        <div className="flex flex-col gap-5 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <p className="text-eyebrow text-accent">From her kitchen to yours</p>
          <h1 className="font-serif text-5xl leading-[1.02] tracking-tight text-balance md:text-6xl lg:text-7xl">
            Cook it <em className="font-normal text-primary-deep">exactly</em> the way Dadi does.
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-muted-foreground text-pretty">
            Upload a video of your grandmother cooking. We&apos;ll turn her <em>thoda sa</em> and <em>andaaze se</em> into a recipe you can follow — while keeping every word she said.
          </p>
        </div>
        <div className="animate-in fade-in slide-in-from-bottom-3 duration-700 [animation-delay:120ms] [animation-fill-mode:both]">
          <UploadCard />
        </div>
        <Link
          href={`/recipe/${DEMO_RECIPE_ID}`}
          className="group flex w-fit items-center gap-2 text-sm font-medium text-primary-deep transition-colors hover:text-foreground animate-in fade-in slide-in-from-bottom-2 duration-700 [animation-delay:220ms] [animation-fill-mode:both]"
        >
          No video handy? Open Dadi&apos;s Gajar ka Halwa
          <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
        </Link>
      </div>

      <figure className="relative flex flex-col gap-3 animate-in fade-in slide-in-from-bottom-3 duration-1000 [animation-delay:200ms] [animation-fill-mode:both] lg:pt-4">
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-4 -z-10 rounded-3xl bg-radial from-accent/12 via-transparent to-transparent blur-2xl"
        />
        <div className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-muted shadow-paper-lg">
          <Image
            src="/images/hero-dadi-kitchen.png"
            alt="Dadi’s hands stirring gajar ka halwa in a brass kadhai"
            fill
            priority
            sizes="(min-width: 1024px) 45vw, 100vw"
            className="object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
          />
        </div>
        <figcaption className="flex flex-col gap-1 border-l-2 border-accent pl-4">
          <span className="font-serif text-xl italic leading-snug">“Kadhai mein thoda sa ghee daal dena…”</span>
          <span className="text-sm text-muted-foreground">Dadi, 1:55 — we keep her words, and tell you when we had to guess.</span>
        </figcaption>
      </figure>
    </section>
  )
}
