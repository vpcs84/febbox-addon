const server = app.listen(PORT, () => {
  logger.info('server_started', { port: Number(PORT), env: process.env.NODE_ENV || 'development' });
});

function shutdown(signal) {
  logger.info('server_shutting_down', { signal });
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
