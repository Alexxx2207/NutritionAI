// Test data for development: a demo user with goals and 14 days of meals.
// Re-running deletes and recreates the demo user. Run with `npm run seed`.
import { NUTRIENT_KEYS, type Nutrients } from '@nai/shared';
import { eq } from 'drizzle-orm';
import { client, db } from './index';
import { goals, mealItems, meals, users } from './schema';

const DEMO_EMAIL = 'demo@nai.local';
const DAYS = 14;

type Food = { fdc_id: number; name_bg: string; name_en: string; per100g: Nutrients };

// Approximate per-100 g values. fdc_id values are placeholders until the USDA import (A1).
// `null` = no data (on purpose for vitamin D in several foods).
// prettier-ignore
const f = (fdc_id: number, name_bg: string, name_en: string,
  v: [number, number, number, number, number, number, number, number, number, number, number, number, number | null, number, number],
): Food => ({
  fdc_id, name_bg, name_en,
  per100g: Object.fromEntries(NUTRIENT_KEYS.map((k, i) => [k, v[i]])) as Nutrients,
});

// prettier-ignore
const FOODS = {
  //                                                                         kcal  prot  carb  fat   fib   sug   Na    K    Ca   Fe    Mg   vitC  vitD  B12   vitA
  yogurt:    f(900001, 'Кисело мляко', 'Yogurt, plain, whole milk',        [61,   3.5,  4.7,  3.3,  0,    4.7,  46,  155, 121, 0.05, 12,  0.5,  0.1,  0.37, 27]),
  egg:       f(900002, 'Варено яйце', 'Egg, whole, cooked, hard-boiled',   [155,  12.6, 1.1,  10.6, 0,    1.1,  124, 126, 50,  1.2,  10,  0,    2.2,  1.11, 149]),
  oats:      f(900003, 'Овесени ядки', 'Oats, regular, unenriched, dry',   [379,  13.2, 67.7, 6.5,  10.1, 1,    6,   362, 52,  4.25, 138, 0,    null, 0,    0]),
  banana:    f(900004, 'Банан', 'Bananas, raw',                            [89,   1.1,  22.8, 0.3,  2.6,  12.2, 1,   358, 5,   0.26, 27,  8.7,  null, 0,    3]),
  bread:     f(900005, 'Бял хляб', 'Bread, white, commercially prepared',  [266,  7.6,  50.6, 3.3,  2.4,  5.3,  490, 126, 151, 3.6,  25,  0,    null, 0,    0]),
  feta:      f(900006, 'Сирене', 'Cheese, feta',                           [264,  14.2, 4.1,  21.3, 0,    4.1,  1116, 62, 493, 0.65, 19,  0,    0.4,  1.69, 125]),
  coffee:    f(900007, 'Кафе', 'Beverages, coffee, brewed',                [1,    0.1,  0,    0,    0,    0,    2,   49,  2,   0.01, 3,   0,    0,    0,    0]),
  milk:      f(900008, 'Прясно мляко', 'Milk, whole, 3.25% milkfat',       [61,   3.2,  4.8,  3.3,  0,    5.1,  43,  132, 113, 0.03, 10,  0,    1.3,  0.45, 46]),
  chicken:   f(900009, 'Пилешко филе', 'Chicken, breast, meat only, roasted', [165, 31, 0,    3.6,  0,    0,    74,  256, 15,  1.04, 29,  0,    0.1,  0.34, 6]),
  rice:      f(900010, 'Варен ориз', 'Rice, white, long-grain, cooked',    [130,  2.7,  28.2, 0.3,  0.4,  0.1,  1,   35,  10,  1.2,  12,  0,    null, 0,    0]),
  beans:     f(900011, 'Боб', 'Beans, white, mature seeds, cooked',        [139,  9.7,  25.1, 0.35, 6.3,  0.3,  6,   561, 90,  3.7,  68,  0,    null, 0,    0]),
  tomato:    f(900012, 'Домат', 'Tomatoes, red, ripe, raw',                [18,   0.9,  3.9,  0.2,  1.2,  2.6,  5,   237, 10,  0.27, 11,  13.7, 0,    0,    42]),
  cucumber:  f(900013, 'Краставица', 'Cucumber, with peel, raw',           [15,   0.65, 3.6,  0.1,  0.5,  1.7,  2,   147, 16,  0.28, 13,  2.8,  0,    0,    5]),
  pasta:     f(900014, 'Макарони', 'Pasta, cooked, unenriched',            [158,  5.8,  30.9, 0.9,  1.8,  0.6,  1,   44,  7,   1.28, 18,  0,    null, 0,    0]),
  apple:     f(900015, 'Ябълка', 'Apples, raw, with skin',                 [52,   0.3,  13.8, 0.2,  2.4,  10.4, 1,   107, 6,   0.12, 5,   4.6,  0,    0,    3]),
  chocolate: f(900016, 'Млечен шоколад', 'Candies, milk chocolate',        [535,  7.7,  59.4, 29.7, 3.4,  51.5, 79,  372, 189, 2.35, 63,  0,    null, 0.75, 59]),
  wafer:     f(900017, 'Вафла', 'Cookies, wafers, with cream filling',     [502,  6,    66,   24,   1.5,  38,   100, 150, 25,  2,    30,  0,    null, 0.1,  5]),
} satisfies Record<string, Food>;

type Portion = [food: keyof typeof FOODS, grams: number, preparation?: string];
type MealTemplate = { time: string; items: Portion[] };

const BREAKFASTS: MealTemplate[] = [
  {
    time: '08:00',
    items: [
      ['yogurt', 200],
      ['oats', 50],
      ['banana', 120],
    ],
  },
  {
    time: '07:45',
    items: [
      ['egg', 100, 'boiled'],
      ['bread', 60],
      ['feta', 40],
      ['tomato', 100],
    ],
  },
  {
    time: '08:15',
    items: [
      ['coffee', 200],
      ['milk', 50],
      ['bread', 60],
      ['feta', 50],
    ],
  },
];
const LUNCHES: MealTemplate[] = [
  {
    time: '13:00',
    items: [
      ['chicken', 150, 'roasted'],
      ['rice', 180, 'boiled'],
      ['tomato', 100],
      ['cucumber', 100],
    ],
  },
  {
    time: '12:45',
    items: [
      ['beans', 300, 'stewed'],
      ['bread', 60],
    ],
  },
  {
    time: '13:15',
    items: [
      ['pasta', 200, 'boiled'],
      ['feta', 40],
    ],
  },
];
const DINNERS: MealTemplate[] = [
  {
    time: '19:30',
    items: [
      ['chicken', 120, 'grilled'],
      ['tomato', 150],
      ['cucumber', 150],
      ['feta', 50],
    ],
  },
  {
    time: '20:00',
    items: [
      ['egg', 100, 'fried'],
      ['bread', 60],
      ['yogurt', 150],
    ],
  },
  {
    time: '19:45',
    items: [
      ['beans', 250, 'stewed'],
      ['apple', 150],
    ],
  },
];
const EVENING_SWEETS: MealTemplate[] = [
  { time: '21:30', items: [['chocolate', 50]] },
  { time: '22:00', items: [['wafer', 60]] },
];

function nutrientsFor(food: Food, grams: number): Nutrients {
  const out = {} as Nutrients;
  for (const k of NUTRIENT_KEYS) {
    const v = food.per100g[k];
    out[k] = v === null ? null : Math.round(v * grams) / 100;
  }
  return out;
}

/** `YYYY-MM-DD` for `daysAgo` days before today. */
function isoDay(daysAgo: number): string {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

async function seed() {
  await db.delete(users).where(eq(users.email, DEMO_EMAIL));

  const [user] = await db
    .insert(users)
    .values({
      email: DEMO_EMAIL,
      // Not a real hash - login for the demo user is set up with auth (B1).
      password_hash: '!seed-no-login',
      sex: 'male',
      birth_year: 1995,
      height_cm: 180,
      weight_kg: 82,
    })
    .returning();

  await db.insert(goals).values({
    user_id: user.id,
    kcal: 2200,
    protein_g: 120,
    carbs_g: 250,
    fat_g: 75,
    fiber_g: 30,
    sugars_g: 50,
    sodium_mg: 2000,
    calcium_mg: 1000,
    iron_mg: 11,
    vitamin_d_ug: 15,
  });

  let mealCount = 0;
  for (let day = DAYS - 1; day >= 0; day--) {
    const templates = [BREAKFASTS[day % 3], LUNCHES[(day + 1) % 3], DINNERS[(day + 2) % 3]];
    // Sweets in the evening on most days - material for "Защо вечер ми се яде сладко?"
    if (day % 3 !== 0) templates.push(EVENING_SWEETS[day % 2]);

    for (const t of templates) {
      // Fixed +02:00 (Sofia winter time) is good enough for seed data.
      const eatenAt = new Date(`${isoDay(day)}T${t.time}:00+02:00`);
      const [meal] = await db
        .insert(meals)
        .values({ user_id: user.id, eaten_at: eatenAt, source: 'text' })
        .returning({ id: meals.id });

      await db.insert(mealItems).values(
        t.items.map(([key, grams, preparation]) => {
          const food = FOODS[key];
          return {
            meal_id: meal.id,
            fdc_id: food.fdc_id,
            name_bg: food.name_bg,
            name_en: food.name_en,
            grams,
            preparation: preparation ?? null,
            ...nutrientsFor(food, grams),
          };
        }),
      );
      mealCount++;
    }
  }

  console.log(`Seeded ${DEMO_EMAIL} (id ${user.id}) with ${mealCount} meals over ${DAYS} days.`);
}

try {
  await seed();
} finally {
  await client.end();
}
