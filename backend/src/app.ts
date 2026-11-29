import type { HealthResponse } from '@nai/shared';
import { sql } from 'drizzle-orm';
import Fastify from 'fastify';
import { chatRoutes } from './assistant/routes';
import { authRoutes } from './auth/routes';
import { config } from './config';
import { client, db } from './db';
import { diaryRoutes, goalsRoutes } from './diary/routes';

export async function buildApp() {
  const app = Fastify({ logger: { level: config.LOG_LEVEL } });

  app.addHook('onClose', async () => {
    await client.end();
  });

  // /health per PLAN.md; /api/health is what the frontend calls through the /api proxy.
  for (const url of ['/health', '/api/health']) {
    app.get(url, async (_req, reply) => {
      try {
        await db.execute(sql`select 1`);
        return { status: 'ok', db: 'ok' } satisfies HealthResponse;
      } catch (err) {
        app.log.error(err, 'database health check failed');
        return reply.code(503).send({ status: 'error', db: 'error' } satisfies HealthResponse);
      }
    });
  }

  // Person A
  await app.register(diaryRoutes, { prefix: '/api/diary' });
  await app.register(goalsRoutes, { prefix: '/api/goals' });
  // Person B
  await app.register(authRoutes, { prefix: '/api/auth' });
  await app.register(chatRoutes, { prefix: '/api/chat' });

  return app;
}
