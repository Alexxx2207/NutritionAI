import { existsSync } from 'node:fs';
import { z } from 'zod';

if (existsSync('../.env')) process.loadEnvFile('../.env');

export const config = z
  .object({
    PORT: z.coerce.number().int().default(3001),
    DATABASE_URL: z.string().min(1).default('postgres://nai:nai@localhost:5432/nai'),
    ANTHROPIC_API_KEY: z.string().optional(),
  })
  .parse(process.env);
