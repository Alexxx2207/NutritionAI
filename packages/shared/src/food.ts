import { z } from 'zod';

/** What the model extracts from a photo / text / transcript. Contains no nutrient values. */
export const ExtractedFoodSchema = z.object({
  /** Shown to the user. */
  name_bg: z.string().min(1),
  /** Used for the USDA search (USDA descriptions are in English). */
  name_en: z.string().min(1),
  grams: z.number().positive(),
  /** e.g. "boiled", "fried"; null if unknown. */
  preparation: z.string().nullable(),
  /** 0..1 */
  confidence: z.number().min(0).max(1),
});
export type ExtractedFood = z.infer<typeof ExtractedFoodSchema>;
