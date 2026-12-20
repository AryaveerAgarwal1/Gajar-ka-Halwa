import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { SiteHeader } from '@/components/site-header'
import { RecipeStudio } from '@/components/recipe/recipe-studio'
import { getValidatedRecipe } from '@/lib/api/client'

export async function generateMetadata({ params }: PageProps<'/recipe/[id]'>): Promise<Metadata> {
  const { id } = await params
  const recipe = await getValidatedRecipe(id)
  return { title: recipe ? `${recipe.title} — Dadi's Recipe AI` : 'Recipe not found' }
}

export default async function RecipePage({ params }: PageProps<'/recipe/[id]'>) {
  const { id } = await params
  const recipe = await getValidatedRecipe(id)
  if (!recipe) notFound()

  return (
    <>
      <SiteHeader active="studio" />
      <RecipeStudio recipe={recipe} />
    </>
  )
}
