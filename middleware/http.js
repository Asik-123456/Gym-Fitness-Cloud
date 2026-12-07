const { performance } = require('node:perf_hooks');
const { DatabaseUnavailableError } = require('../db');

function logRequests(req, res, next) {
  const start = performance.now();
  const path = req.path;
  // Log known paths only. Query strings and arbitrary path segments can carry secrets.
  const url = /^\/(?:info|trainings|health(?:\/db)?|api\/trainings(?:\/\d{1,10})?)?\/?$/i.test(path)
    ? path
    : '[redacted]';

  res.once('finish', () => {
    console.log(JSON.stringify({
      timestamp: new Date().toISOString(),
      method: req.method,
      url,
      status: res.statusCode,
      durationMs: Math.round((performance.now() - start) * 100) / 100,
    }));
  });
  next();
}

function handleError(error, req, res, next) {
  if (res.headersSent) {
    return next(new Error('Response interrupted'));
  }
  if (error instanceof DatabaseUnavailableError) {
    console.error('[database] PostgreSQL unavailable');
    return res.status(503).json(res.locals.databaseHealthCheck
      ? { status: 'degraded', database: 'unavailable' }
      : { error: 'База данных временно недоступна.' });
  }
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Тело запроса слишком большое.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Не удалось прочитать запрос.' });
  }
  console.error('[http] Unexpected request processing error');
  return res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
}

module.exports = { logRequests, handleError };
