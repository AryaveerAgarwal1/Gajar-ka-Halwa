/**
 * Shared recipe model. Mirrors the shape the Python pipeline is expected to
 * return once wired up — adjust field names here (and only here) if the
 * backend JSON differs.
 */

export type VerificationStatus = 'confirmed' | 'estimate' | 'ask'

export type EvidenceSource = 'speech' | 'visual' | 'inferred'

export interface Quantity {
  amount: string
  unit: string
}

export interface AiSuggestion extends Quantity {
  rationale: string
}

export interface Ingredient {
  id: string
  name: string
  localName?: string
  /** Exactly what Dadi said, untouched. Null when the ingredient was only seen, not spoken. */
  spoken: string | null
  /** A quantity normalized from Dadi's own words. Never filled with a guess. */
  normalized: Quantity | null
  status: VerificationStatus
  evidence: EvidenceSource[]
  timestamp?: number
  note?: string
  aiSuggestion?: AiSuggestion
}

export interface StepHelp {
  meaning: string
  signs: string[]
  proceedWhen: string
}

export interface CookingStep {
  id: string
  number: number
  title: string
  /** Plain-language explanation produced by the AI. */
  instruction: string
  /** Dadi's original spoken words, in the language she used. */
  dadiWords: string
  /** Literal translation of Dadi's words. */
  translation: string
  timestamp: number
  endTimestamp: number
  image?: string
  status: VerificationStatus
  reviewNote?: string
  ingredientIds: string[]
  /** Ingredients whose quantity in this step is vague and should trigger the Quantity Assistant. */
  vagueIngredientIds: string[]
  durationHint?: string
  help: StepHelp
}

export interface QuestionForDadi {
  id: string
  question: string
  context: string
  ingredientId?: string
  stepId?: string
  timestamp?: number
}

export interface TranscriptLine {
  start: number
  end: number
  text: string
}

export interface Recipe {
  id: string
  title: string
  localTitle?: string
  description: string
  story?: string
  heroImage: string
  /** Remote video URL (e.g. S3). When absent the player falls back to extracted frames. */
  videoUrl?: string
  videoDuration: number
  narrator: string
  language: string
  servings: number
  prepMinutes?: number
  cookMinutes?: number
  ingredients: Ingredient[]
  steps: CookingStep[]
  questions: QuestionForDadi[]
  transcript: TranscriptLine[]
}

export interface RecipeSummary {
  id: string
  title: string
  localTitle?: string
  image: string
  narrator: string
  status: 'ready' | 'processing' | 'needs-review'
  openQuestions: number
  available: boolean
}

export type ProcessingStage = 'uploading' | 'transcribing' | 'ingredients' | 'frames' | 'writing' | 'done'

export interface ProcessingStatus {
  jobId: string
  stage: ProcessingStage
  progress: number
  recipeId?: string
  error?: string
}

/** The three separate values we must never conflate. */
export interface QuantityChoice extends Quantity {
  source: 'ai' | 'dadi' | 'user'
}

export interface AskDadiContext {
  recipeId: string
  recipeTitle: string
  stepId?: string
  stepTitle?: string
  ingredientId?: string
  ingredientName?: string
  spoken?: string | null
  timestamp?: number
}

export interface AskDadiAnswer {
  dadiSaid?: { quote: string; timestamp: number }
  suggestion: string
  uncertain?: string
  /** A concrete amount the cook can apply directly to the ingredient. */
  quantity?: Quantity
  isMock: boolean
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  text?: string
  answer?: AskDadiAnswer
}
