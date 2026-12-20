import type { AskDadiAnswer, AskDadiContext } from '@/lib/types'
import { mockRecipes } from '@/lib/mock'

/**
 * Keyword-matched sample answers for the preview. These are NOT produced by
 * the Python Ask Grandma agent and are always flagged with isMock: true.
 */
export function mockAskDadi(question: string, context: AskDadiContext): AskDadiAnswer {
  const recipe = mockRecipes[context.recipeId]
  const q = question.toLowerCase()
  const ingredient = recipe?.ingredients.find(
    (i) => i.id === context.ingredientId || q.includes(i.name.toLowerCase()) || (i.localName && q.includes(i.localName.toLowerCase())),
  )
  const step = recipe?.steps.find((s) => s.id === context.stepId)

  if (q.includes('skip') && q.includes('khoya')) {
    return {
      dadiSaid: { quote: 'Thoda khoya mila do…', timestamp: 410 },
      suggestion:
        'You can skip it. Many families make gajar ka halwa without khoya — cook the milk down a little longer for a similar richness, or stir in 2 tbsp of milk powder.',
      uncertain: 'Dadi did not say whether khoya is optional in her version.',
      isMock: true,
    }
  }

  if (q.includes('bhun') || q.includes('roast')) {
    return {
      dadiSaid: { quote: 'phir gajar daal ke bhun lena', timestamp: 150 },
      suggestion:
        '“Bhun lena” means to roast while stirring continuously on medium heat, until the raw smell goes and the carrots soften in the ghee.',
      isMock: true,
    }
  }

  if (q.includes('cooked') || q.includes('soft') || q.includes('done') || q.includes('ready') || q.includes('know when')) {
    const cue = step?.help
    return {
      dadiSaid: step ? { quote: step.dadiWords, timestamp: step.timestamp } : undefined,
      suggestion: cue
        ? `${cue.meaning} Look for: ${cue.signs.join('; ').toLowerCase()}.`
        : 'Taste and look at the texture — it should be soft with no raw bite.',
      uncertain: 'Dadi judges this by eye, so timings are approximate.',
      isMock: true,
    }
  }

  if (ingredient && (q.includes('how much') || q.includes('quantity') || q.includes('kitna'))) {
    return {
      dadiSaid: ingredient.spoken
        ? { quote: ingredient.spoken, timestamp: ingredient.timestamp ?? 0 }
        : undefined,
      suggestion: ingredient.normalized
        ? `Dadi was specific here: ${ingredient.normalized.amount} ${ingredient.normalized.unit}.`
        : ingredient.aiSuggestion
          ? `A reasonable starting point is ${ingredient.aiSuggestion.amount} ${ingredient.aiSuggestion.unit}. ${ingredient.aiSuggestion.rationale}`
          : 'There is not enough context in the video to suggest an amount.',
      uncertain: ingredient.normalized ? undefined : `Dadi did not give an exact amount for ${ingredient.name.toLowerCase()}.`,
      quantity: ingredient.normalized ?? (ingredient.aiSuggestion && { amount: ingredient.aiSuggestion.amount, unit: ingredient.aiSuggestion.unit }),
      isMock: true,
    }
  }

  if (q.includes('cashew') || q.includes('meva') || q.includes('nuts')) {
    return {
      dadiSaid: { quote: 'Upar se meva daal do.', timestamp: 485 },
      suggestion:
        '“Meva” means dry fruits in general. The video shows cashews and almonds, with a few raisins — so yes, cashews are a safe choice.',
      uncertain: 'She never named the specific nuts.',
      isMock: true,
    }
  }

  return {
    dadiSaid: step ? { quote: step.dadiWords, timestamp: step.timestamp } : undefined,
    suggestion:
      'I can only answer from what is in the recipe so far. Try asking about a quantity, a cooking cue, or what one of Dadi’s words means.',
    uncertain: 'This sample assistant has a limited set of answers.',
    isMock: true,
  }
}
