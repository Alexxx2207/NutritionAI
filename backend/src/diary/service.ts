import type { DiaryService } from '@nai/shared';

// Owner: Person A (task A8). Contract in packages/shared/src/diary.ts.
// Person B uses this from the assistant tools; until A8 it runs against the seed data.
const notImplemented = (): never => {
  throw new Error('DiaryService is not implemented yet (task A8)');
};

export const diaryService: DiaryService = {
  getMeals: async () => notImplemented(),
  getDailyTotals: async () => notImplemented(),
  getGoals: async () => notImplemented(),
  updateGoals: async () => notImplemented(),
};
