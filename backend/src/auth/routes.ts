import type { FastifyPluginAsync } from 'fastify';

// Owner: Person B (task B1).
// /api/auth: POST /register, POST /login, POST /logout, GET /me, PUT /profile
// B1 also adds the hook that sets request.userId for all other routes.
export const authRoutes: FastifyPluginAsync = async () => {};
