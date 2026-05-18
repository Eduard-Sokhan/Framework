import Fastify from 'fastify';
import fastifyCors from '@fastify/cors';
import fastifyEnv from '@fastify/env';
import fastifyHelmet from '@fastify/helmet';
import fastifyMultipart from '@fastify/multipart';
import fastifyRateLimit from '@fastify/rate-limit';
import fastifySensible from '@fastify/sensible';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import fastifyStatic from '@fastify/static';

import { envSchema } from './config/env.js';
import { ERROR_MESSAGES } from './constants/errors.js';
import {
  registerApiV1Routes,
  registerApiV2Routes,
} from './routes/item.routes.js';
import { createBackup } from './services/backup.service.js';
import { checkModelVersion } from './services/migration-check.service.js';
import {
  healthDetailsSchema,
  healthResponseSchema,
} from './schemas/item.schemas.js';
import { uploadsDir } from './utils/paths.js';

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

async function buildServer() {
  const fastify = Fastify({
    logger: getLoggerConfig(),
  });

  await fastify.register(fastifyEnv, {
    schema: envSchema,
    dotenv: true,
  });

  await fastify.register(fastifySensible);
  await fastify.register(fastifyRateLimit, {
    global: true,
    max: 100,
    timeWindow: '1 minute',
    errorResponseBuilder() {
      return {
        error: 'Too Many Requests',
        message: 'Rate limit exceeded',
        statusCode: 429,
      };
    },
  });
  await fastify.register(fastifyMultipart, {
    limits: {
      fileSize: 5 * 1024 * 1024,
      files: 1,
    },
  });

  const corsOrigin = fastify.config.CORS_ORIGIN;

  await fastify.register(fastifyCors, {
    origin: corsOrigin === '*' ? true : corsOrigin,
    methods: ['GET', 'POST', 'PATCH', 'DELETE'],
  });

  await fastify.register(fastifyHelmet, { global: true });
  await fastify.register(fastifyStatic, {
    root: uploadsDir,
    prefix: '/',
  });
  await fastify.register(fastifySwagger, {
    openapi: {
      info: {
        title: 'Book API',
        description: 'API documentation for the book server',
        version: '1.0.0',
      },
      tags: [
        { name: 'items', description: 'Item and book management endpoints' },
        { name: 'github', description: 'GitHub analytics endpoints' },
      ],
    },
  });
  await fastify.register(fastifySwaggerUi, {
    routePrefix: '/docs',
  });

  fastify.setErrorHandler((error, request, reply) => {
    request.log.error({
      err: error,
      method: request.method,
      url: request.url,
    });

    if (
      error.code === 'FST_FILES_LIMIT' ||
      error.code === 'FST_REQ_FILE_TOO_LARGE'
    ) {
      return reply.code(413).send({
        error: ERROR_MESSAGES.FILE_TOO_LARGE,
      });
    }

    if (error.validation) {
      return reply.badRequest(error.message);
    }

    if (error.statusCode === 401) {
      return reply.unauthorized(error.message || ERROR_MESSAGES.UNAUTHORIZED);
    }

    if (error.statusCode === 404) {
      return reply.notFound(error.message || ERROR_MESSAGES.NOT_FOUND);
    }

    return reply.code(error.statusCode || 500).send({
      error: error.message || 'Internal Server Error',
    });
  });

  fastify.addHook('onRequest', async (request, reply) => {
    if (request.url === '/health/details') {
      const apiKey = request.headers['x-api-key'];

      if (!apiKey || apiKey !== fastify.config.ADMIN_API_KEY) {
        return reply.code(401).send({
          error: ERROR_MESSAGES.UNAUTHORIZED,
          message: ERROR_MESSAGES.INVALID_API_KEY,
        });
      }
    }
  });

  fastify.addHook('onClose', async (instance) => {
    instance.log.info('Server is closing');
  });

  fastify.get(
    '/health',
    {
      schema: {
        hide: false,
        response: {
          200: healthResponseSchema,
        },
      },
    },
    async (request, reply) => reply.send({ status: 'ok' })
  );

  fastify.get(
    '/health/details',
    {
      schema: {
        hide: false,
        response: {
          200: healthDetailsSchema,
        },
      },
    },
    async (request, reply) => {
      const details = {
        pid: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
        uptime: Math.round(process.uptime()),
        memoryUsage: process.memoryUsage(),
      };

      return reply.send(details);
    }
  );

  fastify.get(
    '/favicon.ico',
    {
      schema: {
        hide: true,
      },
      logLevel: 'silent',
    },
    async (request, reply) => reply.code(204).send()
  );

  await fastify.register(registerApiV1Routes, { prefix: '/api/v1' });
  await fastify.register(registerApiV2Routes, { prefix: '/api/v2' });

  fastify.setNotFoundHandler((request, reply) => {
    return reply.notFound(ERROR_MESSAGES.ROUTE_NOT_FOUND);
  });

  return fastify;
}

function registerProcessHandlers(fastify) {
  async function gracefulShutdown(signal) {
    fastify.log.info(`Received ${signal}, starting graceful shutdown...`);

    try {
      await fastify.close();
      fastify.log.info('Server closed gracefully');
      process.exit(0);
    } catch (error) {
      fastify.log.error(error, 'Error during graceful shutdown');
      process.exit(1);
    }
  }

  process.on('SIGINT', () => void gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => void gracefulShutdown('SIGTERM'));

  process.on('uncaughtException', (error) => {
    fastify.log.fatal(error, 'Uncaught Exception');
    void gracefulShutdown('uncaughtException');
  });

  process.on('unhandledRejection', (reason) => {
    fastify.log.fatal({ reason }, 'Unhandled Rejection');
    void gracefulShutdown('unhandledRejection');
  });
}

async function startServer() {
  const fastify = await buildServer();

  try {
    await createBackup();

    const needsMigration = await checkModelVersion();

    if (needsMigration) {
      fastify.log.warn(
        'Data schema changed. Run "npm run migrate" to update existing files.'
      );
    }

    await fastify.listen({
      port: Number.parseInt(fastify.config.PORT, 10),
      host: fastify.config.HOSTNAME,
    });

    fastify.log.info(
      `Server running at http://${fastify.config.HOSTNAME}:${fastify.config.PORT}`
    );

    registerProcessHandlers(fastify);
  } catch (error) {
    fastify.log.error(error, 'Failed to start server');
    process.exit(1);
  }
}

export { buildServer, startServer };
