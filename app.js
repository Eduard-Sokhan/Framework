require('module-alias/register');

const { createServer } = require('node:http');
const config = require('#config');
const { handleBooksRoute } = require('#routes/booksRoutes.js');
const { log } = require('#utils/logger.js');

const server = createServer((req, res) => {
  const method = req.method;
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  req.query = Object.fromEntries(parsedUrl.searchParams);
  req.pathname = pathname;

  res.setHeader('Content-Type', 'application/json');

  if (pathname === '/health') {
    if (method === 'GET') {
      const data = {
        pid: process.pid,
        nodeVersion: process.version,
        platform: process.platform,
        uptime: process.uptime(),
        memoryUsage: process.memoryUsage(),
      };
      res.statusCode = 200;
      log(req, 200);
      return res.end(JSON.stringify(data));
    }
  }

  if (pathname.startsWith('/books')) {
    return handleBooksRoute(req, res);
  }

  res.statusCode = 404;
  log(req, 404);
  res.end(JSON.stringify({ error: 'Route not found' }));
});

function gracefulShutdown(signal) {
  console.log(`Received ${signal}`);
  server.close((err) => {
    if (err) {
      console.error('Error shutting down');
      process.exit(1);
    }
    console.log('Server closed');
    process.exit(0);
  });
  setTimeout(() => {
    console.error('Force shutdown');
    process.exit(1);
  }, 10000);
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));

process.on('uncaughtException', (err) => {
  console.error('Uncaught Exception:', err.message);
  gracefulShutdown('uncaughtException');
});

process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err);
  gracefulShutdown('unhandledRejection');
});

server.listen(config.PORT, config.HOSTNAME, () => {
  console.log(`Server running at http://${config.HOSTNAME}:${config.PORT}`);
});
