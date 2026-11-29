import { z } from 'zod';

/**
 * Fixed list of tracked nutrients. The unit is part of the key so it can't be misread.
 * All amounts are per the stated unit; vitamin A is µg RAE.
 */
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

/** `null` means "няма данни" (no data), never 0. */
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
