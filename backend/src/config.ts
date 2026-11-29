import './load-env';
import { z } from 'zod';

const num = z.coerce.number();

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: num.int().default(3001),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  APP_TIMEZONE: z.string().default('Europe/Sofia'),

  DATABASE_URL: z.string().min(1),
  APP_SECRET_KEY: z.string().min(32, 'APP_SECRET_KEY must be at least 32 characters'),

  // LLM - the key is optional so the app can start without it; callModel fails if missing.
  ANTHROPIC_API_KEY: z.string().optional(),
  VISION_MODEL: z.string().default('claude-haiku-5-5'),
  EXTRACTION_MODEL: z.string().default('claude-haiku-5-5'),
  GUARD_MODEL: z.string().default('claude-haiku-5-5'),
  ASSISTANT_MODEL: z.string().default('claude-sonnet-5-5'),

  // Speech to text
  STT_PROVIDER: z.enum(['local', 'openai']).default('local'),
  STT_URL: z.string().default('http://stt:8000'),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_STT_MODEL: z.string().default('whisper-1'),

  EMBEDDING_MODEL: z.string().default('Xenova/multilingual-e5-small'),

  // Hard limits for goal proposals
  MIN_DAILY_KCAL_FEMALE: num.default(1200),
  MIN_DAILY_KCAL_MALE: num.default(1500),
  MAX_WEEKLY_WEIGHT_LOSS_PERCENT: num.default(1),

  // Cost and input limits
  DAILY_USER_BUDGET_USD: num.default(0.5),
  RATE_LIMIT_PER_MINUTE: num.int().default(20),
  MAX_MESSAGE_CHARS: num.int().default(2000),
  MAX_IMAGE_SIZE_MB: num.default(5),
  MAX_AUDIO_SECONDS: num.default(60),
});

export type Config = z.infer<typeof EnvSchema>;

// Treat `KEY=` (empty) in .env as "not set" so defaults apply.
const env = Object.fromEntries(Object.entries(process.env).filter(([, v]) => v !== ''));
const parsed = EnvSchema.safeParse(env);

if (!parsed.success) {
  console.error('Invalid environment configuration:\n' + z.prettifyError(parsed.error));
  process.exit(1);
}

export const config: Config = parsed.data;
