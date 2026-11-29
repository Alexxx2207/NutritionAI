import type { CallModel } from '@nai/shared';

// Owner: Person B (task B2). Contract in packages/shared/src/llm.ts.
// Until B2 lands, Person A can swap in a local mock with the same signature.
export const callModel: CallModel = async () => {
  throw new Error('callModel is not implemented yet (task B2)');
};
