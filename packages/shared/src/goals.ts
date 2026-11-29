import { z } from 'zod';
import { NutrientsSchema } from './nutrients';

/** Daily targets in the same keys/units as Nutrients. `null` = no target set. */
export const GoalsSchema = NutrientsSchema;
export type Goals = z.infer<typeof GoalsSchema>;

/**
 * Suggested by the assistant (propose_goal_change). Saves nothing by itself;
 * applied only after the user confirms and the hard limits from .env pass.
 */
export const GoalChangeProposalSchema = z.object({
  id: z.uuid(),
  /** Only the targets that change. */
  changes: GoalsSchema.partial(),
  reason: z.string(),
});
export type GoalChangeProposal = z.infer<typeof GoalChangeProposalSchema>;
