'use strict';

const { createApp } = require('./index');
const logger = require('../logging/logger');

const PORT = process.env.PORT || 7000;
const app = createApp();

const server = app.listen(PORT, () => {
  logger.info('server_started', {
    port: Number(PORT),
    env: process.env.NODE_ENV || 'development',
  });
});

let shuttingDown = false;

function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;

  logger.info('server_shutting_down', { signal });

  server.close((err) => {
    if (err) {
      logger.error('server_close_error', { message: err.message });
      process.exit(1);
      return;
    }
    process.exit(0);
  });

  // Garante que conexões keep-alive abertas não travem a saída do container
  if (typeof server.closeIdleConnections === 'function') {
    server.closeIdleConnections();
  }

  const forceExitTimer = setTimeout(() => {
    process.exit(0);
  }, 3000);
  forceExitTimer.unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

process.on('uncaughtException', (err) => {
  logger.error('uncaught_exception', { message: err && err.message ? err.message : String(err) });
  process.exit(1);
});

process.on('unhandledRejection', (reason) => {
  const message = reason instanceof Error ? reason.message : String(reason);
  logger.error('unhandled_rejection', { message });
  process.exit(1);
});
