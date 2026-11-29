// Shared tables from F3 (PLAN.md). Task-specific tables (foods, food_nutrients,
// chat_messages, guideline_chunks, goal proposals, ...) are added by their owners.
// After changing this file: `npm run db:generate` and commit the generated SQL.
import { LLM_PURPOSES, MEAL_SOURCES } from '@nai/shared';
import {
  doublePrecision,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

/** One nullable column per key of `Nutrients` (@nai/shared). NULL = "няма данни". */
const nutrientColumns = () => ({
  kcal: doublePrecision(),
  protein_g: doublePrecision(),
  carbs_g: doublePrecision(),
  fat_g: doublePrecision(),
  fiber_g: doublePrecision(),
  sugars_g: doublePrecision(),
  sodium_mg: doublePrecision(),
  potassium_mg: doublePrecision(),
  calcium_mg: doublePrecision(),
  iron_mg: doublePrecision(),
  magnesium_mg: doublePrecision(),
  vitamin_c_mg: doublePrecision(),
  vitamin_d_ug: doublePrecision(),
  vitamin_b12_ug: doublePrecision(),
  vitamin_a_ug: doublePrecision(),
});

export const sexEnum = pgEnum('sex', ['female', 'male']);
export const mealSourceEnum = pgEnum('meal_source', MEAL_SOURCES);
export const llmPurposeEnum = pgEnum('llm_purpose', LLM_PURPOSES);

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  password_hash: text().notNull(),
  // Profile (needed for the hard limits and the assistant); filled in after registration.
  sex: sexEnum(),
  birth_year: smallint(),
  height_cm: doublePrecision(),
  weight_kg: doublePrecision(),
  created_at: createdAt(),
});

/** Current daily targets, one row per user. NULL = no target. */
export const goals = pgTable('goals', {
  user_id: uuid()
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  ...nutrientColumns(),
  updated_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const meals = pgTable(
  'meals',
  {
    id: uuid().primaryKey().defaultRandom(),
    user_id: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    eaten_at: timestamp({ withTimezone: true }).notNull(),
    source: mealSourceEnum().notNull(),
    note: text(),
    created_at: createdAt(),
  },
  (t) => [index().on(t.user_id, t.eaten_at)],
);

/** Nutrients are a copy calculated at save time - no FK to the USDA tables on purpose. */
export const mealItems = pgTable(
  'meal_items',
  {
    id: uuid().primaryKey().defaultRandom(),
    meal_id: uuid()
      .notNull()
      .references(() => meals.id, { onDelete: 'cascade' }),
    fdc_id: integer().notNull(),
    name_bg: text().notNull(),
    name_en: text().notNull(),
    grams: doublePrecision().notNull(),
    preparation: text(),
    ...nutrientColumns(),
  },
  (t) => [index().on(t.meal_id)],
);

export const llmUsage = pgTable(
  'llm_usage',
  {
    id: uuid().primaryKey().defaultRandom(),
    user_id: uuid().references(() => users.id, { onDelete: 'set null' }),
    purpose: llmPurposeEnum().notNull(),
    model: text().notNull(),
    input_tokens: integer().notNull().default(0),
    output_tokens: integer().notNull().default(0),
    cache_read_input_tokens: integer().notNull().default(0),
    cache_creation_input_tokens: integer().notNull().default(0),
    cost_usd: numeric({ precision: 12, scale: 6, mode: 'number' }).notNull(),
    created_at: createdAt(),
  },
  (t) => [index().on(t.user_id, t.created_at)],
);
