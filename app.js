import Fastify from 'fastify';
import fastifyEnv from '@fastify/env';
import fastifySensible from '@fastify/sensible';
import fastifyCors from '@fastify/cors';
import fastifyHelmet from '@fastify/helmet';

import { envSchema } from '#config';
import { handleBooksRoute } from '#routes/booksRoutes.js';

function getLoggerConfig() {
  const isDevelopment = process.env.NODE_ENV === 'development';

  if (isDevelopment) {
    return {
      level: 'info',
      transport: {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      },
    };
  }

  return {
    level: 'error',
  };
}

const fastify = Fastify({
  logger: getLoggerConfig(),
});

await fastify.register(fastifyEnv, {
  schema: envSchema,
  dotenv: true,
});

await fastify.register(fastifySensible);

const corsOrigin = fastify.config.CORS_ORIGIN;

await fastify.register(fastifyCors, {
  origin: corsOrigin === '*' ? true : corsOrigin,
  methods: ['GET', 'POST', 'PATCH', 'DELETE'],
});

await fastify.register(fastifyHelmet, { global: true });

fastify.setErrorHandler((error, request, reply) => {
  request.log.error({
    err: error,
    method: request.method,
    url: request.url,
  });

  if (error.statusCode === 429) {
    return reply.too_many_requests();
  }

  if (error.statusCode === 400) {
    return reply.badRequest(error.message || 'Bad Request');
  }

  if (error.statusCode === 401) {
    return reply.unauthorized(error.message || 'Unauthorized');
  }

  if (error.statusCode === 403) {
    return reply.forbidden(error.message || 'Forbidden');
  }

  if (error.statusCode === 404) {
    return reply.notFound(error.message || 'Not Found');
  }

  reply.code(error.statusCode || 500).send({
    error: error.message || 'Internal Server Error',
  });
});

fastify.addHook('onRequest', async (request, reply) => {
  if (request.url === '/health/details') {
    const apiKey = request.headers['x-api-key'];

    if (!apiKey || apiKey !== fastify.config.ADMIN_API_KEY) {
      reply.code(401).send({
        error: 'Unauthorized',
        message: 'Invalid or missing API key',
      });
    }
  }
});

fastify.addHook('onClose', async (instance) => {
  instance.log.info('Server is closing');
});

fastify.get('/health', (request, reply) => {
  return reply.send({ status: 'ok' });
});

fastify.get('/health/details', (request, reply) => {
  const details = {
    pid: process.pid,
    nodeVersion: process.version,
    platform: process.platform,
    uptime: Math.round(process.uptime()),
    memoryUsage: process.memoryUsage(),
  };
  return reply.send(details);
});

fastify.register(handleBooksRoute, { prefix: '' });

fastify.setNotFoundHandler((request, reply) => {
  reply.notFound({ error: 'Route not found' });
});

async function gracefulShutdown(signal) {
  fastify.log.info(`Received ${signal}, starting graceful shutdown...`);

  try {
    await fastify.close();
    fastify.log.info('Server closed gracefully');
    process.exit(0);
  } catch (err) {
    fastify.log.error('Error during graceful shutdown:', err);
    process.exit(1);
  }

  setTimeout(() => {
    fastify.log.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

process.on('uncaughtException', (err) => {
  fastify.log.fatal('Uncaught Exception:', err);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (reason, promise) => {
  fastify.log.fatal('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

try {
  await fastify.listen({
    port: fastify.config.PORT,
    host: fastify.config.HOSTNAME,
  });
  fastify.log.info(
    `Server running at http://${fastify.config.HOSTNAME}:${fastify.config.PORT}`
  );
} catch (err) {
  fastify.log.error('Failed to start server:', err);
  process.exit(1);
}
