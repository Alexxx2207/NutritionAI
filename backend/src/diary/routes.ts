import type { FastifyPluginAsync } from 'fastify';

// Owner: Person A.
// /api/diary: POST /extract/text (A4), POST /extract/photo (A5), POST /extract/voice (A6),
//             POST /meals, PATCH/DELETE /meals/:id (A7), POST /meals/:id/repeat (A8)
export const diaryRoutes: FastifyPluginAsync = async () => {};

// /api/goals: GET, PUT (A8)
export const goalsRoutes: FastifyPluginAsync = async () => {};
