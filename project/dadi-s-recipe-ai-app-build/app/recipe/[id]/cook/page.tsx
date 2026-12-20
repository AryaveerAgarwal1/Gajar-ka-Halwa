import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { CookAlong } from '@/components/recipe/cook-along'
import { getValidatedRecipe } from '@/lib/api/client'

export async function generateMetadata({ params }: PageProps<'/recipe/[id]/cook'>): Promise<Metadata> {
  const { id } = await params
  const recipe = await getValidatedRecipe(id)
  return { title: recipe ? `Cook along: ${recipe.title} — Dadi's Recipe AI` : 'Recipe not found' }
}

export default async function CookPage({ params }: PageProps<'/recipe/[id]/cook'>) {
  const { id } = await params
  const recipe = await getValidatedRecipe(id)
  if (!recipe) notFound()

  return (
    <>
      <SiteHeader active="cook" />
      <CookAlong recipe={recipe} />
    </>
  )
}
