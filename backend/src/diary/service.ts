import type { DiaryService } from '@nai/shared';

const notImplemented = (): never => {
  throw new Error('DiaryService is not implemented yet (task A8)');
};

export const diaryService: DiaryService = {
  getMeals: async () => notImplemented(),
  getDailyTotals: async () => notImplemented(),
  getGoals: async () => notImplemented(),
  updateGoals: async () => notImplemented(),
};
