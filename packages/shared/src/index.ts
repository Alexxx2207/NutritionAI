import { z } from 'zod';

export const NUTRIENT_UNITS = {
  kcal: 'kcal',
  protein_g: 'g',
  carbs_g: 'g',
  fat_g: 'g',
  fiber_g: 'g',
  sugars_g: 'g',
  sodium_mg: 'mg',
  potassium_mg: 'mg',
  calcium_mg: 'mg',
  iron_mg: 'mg',
  magnesium_mg: 'mg',
  vitamin_c_mg: 'mg',
  vitamin_d_ug: 'µg',
  vitamin_b12_ug: 'µg',
  vitamin_a_ug: 'µg',
} as const;

export type NutrientKey = keyof typeof NUTRIENT_UNITS;
export const NUTRIENT_KEYS = Object.keys(NUTRIENT_UNITS) as NutrientKey[];

const amount = z.number().nonnegative().nullable();

export const NutrientsSchema = z.object({
  kcal: amount,
  protein_g: amount,
  carbs_g: amount,
  fat_g: amount,
  fiber_g: amount,
  sugars_g: amount,
  sodium_mg: amount,
  potassium_mg: amount,
  calcium_mg: amount,
  iron_mg: amount,
  magnesium_mg: amount,
  vitamin_c_mg: amount,
  vitamin_d_ug: amount,
  vitamin_b12_ug: amount,
  vitamin_a_ug: amount,
});
export type Nutrients = z.infer<typeof NutrientsSchema>;

export const ExtractedFoodSchema = z.object({
  name_bg: z.string().min(1),
  name_en: z.string().min(1),
  grams: z.number().positive(),
  preparation: z.string().nullable(),
  confidence: z.number().min(0).max(1),
});
export type ExtractedFood = z.infer<typeof ExtractedFoodSchema>;

export const MEAL_SOURCES = ['photo', 'voice', 'text', 'repeat'] as const;
export const MealSourceSchema = z.enum(MEAL_SOURCES);
export type MealSource = z.infer<typeof MealSourceSchema>;

export const MealItemSchema = z.object({
  id: z.uuid(),
  fdc_id: z.number().int(),
  name_bg: z.string(),
  name_en: z.string(),
  grams: z.number().positive(),
  preparation: z.string().nullable(),
  nutrients: NutrientsSchema,
});
export type MealItem = z.infer<typeof MealItemSchema>;

export const MealSchema = z.object({
  id: z.uuid(),
  eaten_at: z.iso.datetime({ offset: true }),
  source: MealSourceSchema,
  note: z.string().nullable(),
  items: z.array(MealItemSchema),
});
export type Meal = z.infer<typeof MealSchema>;

export const IsoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof IsoDateSchema>;

export const DailyTotalsSchema = z.object({
  date: IsoDateSchema,
  totals: NutrientsSchema,
  incomplete: z.array(NutrientsSchema.keyof()),
});
export type DailyTotals = z.infer<typeof DailyTotalsSchema>;

export const GoalsSchema = NutrientsSchema;
export type Goals = z.infer<typeof GoalsSchema>;

export const GoalChangeProposalSchema = z.object({
  id: z.uuid(),
  changes: GoalsSchema.partial(),
  reason: z.string(),
});
export type GoalChangeProposal = z.infer<typeof GoalChangeProposalSchema>;

export interface DiaryService {
  getMeals(userId: string, from: IsoDate, to: IsoDate): Promise<Meal[]>;
  getDailyTotals(userId: string, from: IsoDate, to: IsoDate): Promise<DailyTotals[]>;
  getGoals(userId: string): Promise<Goals>;
  updateGoals(userId: string, goals: Partial<Goals>): Promise<Goals>;
}

export const LLM_PURPOSES = ['vision', 'extract', 'guard', 'assistant'] as const;
export type LlmPurpose = (typeof LLM_PURPOSES)[number];

export type ModelContentPart =
  { type: 'text'; text: string } | { type: 'image'; mediaType: string; data: string };

export interface ModelMessage {
  role: 'user' | 'assistant';
  content: string | ModelContentPart[];
}

export interface CallModelParams<T = unknown> {
  purpose: LlmPurpose;
  userId: string;
  model?: string;
  system?: string;
  messages: ModelMessage[];
  schema?: z.ZodType<T>;
  maxOutputTokens?: number;
}

export interface CallModelResult<T = unknown> {
  text: string;
  object?: T;
  usage: {
    input_tokens: number;
    output_tokens: number;
    cache_read_input_tokens: number;
    cache_creation_input_tokens: number;
    cost_usd: number;
  };
}

export type CallModel = <T = unknown>(params: CallModelParams<T>) => Promise<CallModelResult<T>>;
