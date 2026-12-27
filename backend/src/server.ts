import { sql } from 'drizzle-orm';
import Fastify from 'fastify';
import { chatRoutes } from './assistant/routes';
import { authRoutes } from './auth/routes';
import { config } from './config';
import { db } from './db';
import { diaryRoutes, goalsRoutes } from './diary/routes';

const app = Fastify({ logger: true });

app.get('/api/health', async () => {
  await db.execute(sql`select 1`);
  return { status: 'ok' };
});

app.register(diaryRoutes, { prefix: '/api/diary' });
app.register(goalsRoutes, { prefix: '/api/goals' });
app.register(authRoutes, { prefix: '/api/auth' });
app.register(chatRoutes, { prefix: '/api/chat' });

await app.listen({ host: '127.0.0.1', port: config.PORT });
