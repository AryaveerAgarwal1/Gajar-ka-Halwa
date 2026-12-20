import { SiteHeader } from '@/components/site-header'
import { Hero } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { RecentRecipes } from '@/components/home/recent-recipes'
import { SiteFooter } from '@/components/site-footer'

export default function HomePage() {
  return (
    <>
      <SiteHeader active="home" />
      <main>
        <Hero />
        <HowItWorks />
        <RecentRecipes />
      </main>
      <SiteFooter />
    </>
  )
}
