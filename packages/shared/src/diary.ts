import type { Goals } from './goals';
import type { DailyTotals, IsoDate, Meal } from './meals';

/**
 * Implemented by Person A (backend/src/diary), used by the assistant tools (Person B).
 * `userId` always comes from the authenticated request, never from the model.
 * Date ranges are inclusive calendar days in APP_TIMEZONE.
 */
export interface DiaryService {
  getMeals(userId: string, from: IsoDate, to: IsoDate): Promise<Meal[]>;
  getDailyTotals(userId: string, from: IsoDate, to: IsoDate): Promise<DailyTotals[]>;
  getGoals(userId: string): Promise<Goals>;
  updateGoals(userId: string, goals: Partial<Goals>): Promise<Goals>;
}
