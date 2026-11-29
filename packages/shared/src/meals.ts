import { z } from 'zod';
import { NutrientsSchema } from './nutrients';

export const MEAL_SOURCES = ['photo', 'voice', 'text', 'repeat'] as const;
export const MealSourceSchema = z.enum(MEAL_SOURCES);
export type MealSource = z.infer<typeof MealSourceSchema>;

/**
 * A saved food in a meal. `nutrients` is a copy calculated at save time
 * (value_per_100g * grams / 100), so readers never need the USDA tables.
 */
export const MealItemSchema = z.object({
  id: z.uuid(),
  fdc_id: z.number().int(),
  name_bg: z.string(),
  /** USDA description. */
  name_en: z.string(),
  grams: z.number().positive(),
  preparation: z.string().nullable(),
  nutrients: NutrientsSchema,
});
export type MealItem = z.infer<typeof MealItemSchema>;

export const MealSchema = z.object({
  id: z.uuid(),
  /** ISO 8601 timestamp. */
  eaten_at: z.iso.datetime({ offset: true }),
  source: MealSourceSchema,
  note: z.string().nullable(),
  items: z.array(MealItemSchema),
});
export type Meal = z.infer<typeof MealSchema>;

/** Calendar day in APP_TIMEZONE, "YYYY-MM-DD". */
export const IsoDateSchema = z.iso.date();
export type IsoDate = z.infer<typeof IsoDateSchema>;

/**
 * Sum per nutrient for one day.
 * - value is the sum of the known values; `null` only if no item had data for it;
 * - `incomplete` lists nutrients where at least one item had `null`
 *   (shown as "≥ 4 µg, непълни данни").
 */
export const DailyTotalsSchema = z.object({
  date: IsoDateSchema,
  totals: NutrientsSchema,
  incomplete: z.array(NutrientsSchema.keyof()),
});
export type DailyTotals = z.infer<typeof DailyTotalsSchema>;
