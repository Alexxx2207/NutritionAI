import type { z } from 'zod';

export const LLM_PURPOSES = ['vision', 'extract', 'guard', 'assistant'] as const;
export type LlmPurpose = (typeof LLM_PURPOSES)[number];

export type ModelContentPart =
  { type: 'text'; text: string } | { type: 'image'; mediaType: string; data: string /* base64 */ };

export interface ModelMessage {
  role: 'user' | 'assistant';
  content: string | ModelContentPart[];
}

/**
 * Draft of the LLM wrapper contract (implemented by Person B in backend/src/llm, task B2).
 * Every call writes a row to llm_usage and checks DAILY_USER_BUDGET_USD first.
 * Tools and streaming for the assistant are B's internal concern and will extend this.
 */
export interface CallModelParams<T = unknown> {
  purpose: LlmPurpose;
  userId: string;
  /** Defaults to the model configured for the purpose in .env. */
  model?: string;
  system?: string;
  messages: ModelMessage[];
  /** If set, the result is structured output validated against this schema. */
  schema?: z.ZodType<T>;
  maxOutputTokens?: number;
}

export interface CallModelResult<T = unknown> {
  text: string;
  /** Present when `schema` was passed. */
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
