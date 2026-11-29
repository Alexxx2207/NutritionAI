/**
 * API ownership (PLAN.md):
 *   /api/diary/*  /api/goals  -> Person A
 *   /api/chat/*   /api/auth/* -> Person B
 */
export interface HealthResponse {
  status: 'ok' | 'error';
  db: 'ok' | 'error';
}
