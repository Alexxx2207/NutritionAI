import { NUTRIENT_KEYS, type Nutrients } from '@nai/shared';
import { eq } from 'drizzle-orm';
import { client, db } from './index';
import { goals, mealItems, meals, users } from './schema';

const EMAIL = 'demo@nai.local';
const DAYS = 14;

// prettier-ignore
const FOODS = {
  yogurt:    [900001, 'Кисело мляко', 'Yogurt, plain, whole milk',             [61,  3.5,  4.7,  3.3,  0,    4.7,  46,   155, 121, 0.05, 12,  0.5,  0.1,  0.37, 27]],
  egg:       [900002, 'Варено яйце', 'Egg, whole, cooked, hard-boiled',        [155, 12.6, 1.1,  10.6, 0,    1.1,  124,  126, 50,  1.2,  10,  0,    2.2,  1.11, 149]],
  oats:      [900003, 'Овесени ядки', 'Oats, regular, unenriched, dry',        [379, 13.2, 67.7, 6.5,  10.1, 1,    6,    362, 52,  4.25, 138, 0,    null, 0,    0]],
  bread:     [900005, 'Бял хляб', 'Bread, white, commercially prepared',       [266, 7.6,  50.6, 3.3,  2.4,  5.3,  490,  126, 151, 3.6,  25,  0,    null, 0,    0]],
  chicken:   [900009, 'Пилешко филе', 'Chicken, breast, meat only, roasted',   [165, 31,   0,    3.6,  0,    0,    74,   256, 15,  1.04, 29,  0,    0.1,  0.34, 6]],
  rice:      [900010, 'Варен ориз', 'Rice, white, long-grain, cooked',         [130, 2.7,  28.2, 0.3,  0.4,  0.1,  1,    35,  10,  1.2,  12,  0,    null, 0,    0]],
  tomato:    [900012, 'Домат', 'Tomatoes, red, ripe, raw',                     [18,  0.9,  3.9,  0.2,  1.2,  2.6,  5,    237, 10,  0.27, 11,  13.7, 0,    0,    42]],
  chocolate: [900016, 'Млечен шоколад', 'Candies, milk chocolate',             [535, 7.7,  59.4, 29.7, 3.4,  51.5, 79,   372, 189, 2.35, 63,  0,    null, 0.75, 59]],
} satisfies Record<string, [number, string, string, (number | null)[]]>;

type Meal = [time: string, items: [food: keyof typeof FOODS, grams: number][]];

// prettier-ignore
const DAY_MENUS: Meal[][] = [
  [['08:00', [['yogurt', 200], ['oats', 50]]], ['13:00', [['chicken', 150], ['rice', 180]]], ['19:30', [['egg', 100], ['bread', 60]]]],
  [['07:45', [['egg', 100], ['bread', 60]]], ['12:45', [['chicken', 120], ['tomato', 150]]], ['20:00', [['yogurt', 200], ['bread', 60]]], ['21:30', [['chocolate', 50]]]],
  [['08:15', [['oats', 60], ['yogurt', 150]]], ['13:15', [['rice', 200], ['tomato', 150]]], ['19:45', [['chicken', 150], ['bread', 60]]], ['22:00', [['chocolate', 70]]]],
];

const nutrientsFor = (per100g: (number | null)[], grams: number) =>
  Object.fromEntries(
    NUTRIENT_KEYS.map((key, i) => {
      const value = per100g[i];
      return [key, value === null ? null : (value * grams) / 100];
    }),
  ) as Nutrients;

await db.transaction(async (tx) => {
  await tx.delete(users).where(eq(users.email, EMAIL));
  const [user] = await tx
    .insert(users)
    .values({
      email: EMAIL,
      password_hash: '!seed-no-login',
      sex: 'male',
      birth_year: 1995,
      height_cm: 180,
      weight_kg: 82,
    })
    .returning();
  await tx.insert(goals).values({
    user_id: user.id,
    kcal: 2200,
    protein_g: 120,
    carbs_g: 250,
    fat_g: 75,
    sugars_g: 50,
    vitamin_d_ug: 15,
  });

  for (let daysAgo = 0; daysAgo < DAYS; daysAgo++) {
    const date = new Date(Date.now() - daysAgo * 86_400_000).toISOString().slice(0, 10);
    for (const [time, items] of DAY_MENUS[daysAgo % DAY_MENUS.length]) {
      const [meal] = await tx
        .insert(meals)
        .values({
          user_id: user.id,
          eaten_at: new Date(`${date}T${time}:00+02:00`),
          source: 'text',
        })
        .returning();
      await tx.insert(mealItems).values(
        items.map(([food, grams]) => {
          const [fdc_id, name_bg, name_en, per100g] = FOODS[food];
          return {
            meal_id: meal.id,
            fdc_id,
            name_bg,
            name_en,
            grams,
            ...nutrientsFor(per100g, grams),
          };
        }),
      );
    }
  }
  console.log(`Seeded ${EMAIL} (id ${user.id}) with ${DAYS} days of meals.`);
});
await client.end();
