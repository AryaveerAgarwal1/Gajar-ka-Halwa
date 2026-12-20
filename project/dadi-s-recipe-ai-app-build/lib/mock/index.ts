import type { Recipe, RecipeSummary } from '@/lib/types'
import { gajarKaHalwa } from './gajar-ka-halwa'

export const mockRecipes: Record<string, Recipe> = {
  [gajarKaHalwa.id]: gajarKaHalwa,
}

export const DEMO_RECIPE_ID = gajarKaHalwa.id

export const mockRecentRecipes: RecipeSummary[] = [
  {
    id: gajarKaHalwa.id,
    title: gajarKaHalwa.title,
    localTitle: gajarKaHalwa.localTitle,
    image: gajarKaHalwa.heroImage,
    narrator: 'Dadi · Meerut',
    status: 'needs-review',
    openQuestions: gajarKaHalwa.questions.length,
    available: true,
  },
  {
    id: 'dal-tadka',
    title: 'Dhaba-style Dal Tadka',
    localTitle: 'दाल तड़का',
    image: '/images/dal-tadka.png',
    narrator: 'Nani · Lucknow',
    status: 'ready',
    openQuestions: 0,
    available: false,
  },
  {
    id: 'aloo-paratha',
    title: 'Sunday Aloo Paratha',
    localTitle: 'आलू पराठा',
    image: '/images/aloo-paratha.png',
    narrator: 'Dadi · Meerut',
    status: 'processing',
    openQuestions: 0,
    available: false,
  },
]
