const express = require('express');
const { Pool } = require('pg');

const router = express.Router();
const databaseUrl = process.env.DATABASE_URL?.trim();
const columns = 'id, name, duration_minutes, description';
const maxInteger = 2147483647;
let pool;

function databaseUnavailable(res) {
  console.error('[trainings API] PostgreSQL query or connection failed');
  return res.status(503).json({ error: 'База данных временно недоступна.' });
}

async function query(sql, params) {
  if (!pool) {
    pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5000 });
    pool.on('error', () => {
      console.error('[trainings API] PostgreSQL idle connection failed');
    });
  }
  return pool.query(sql, params);
}

router.use((req, res, next) => {
  if (!databaseUrl) {
    console.error('[trainings API] DATABASE_URL is not configured');
    return res.status(503).json({ error: 'База данных временно недоступна.' });
  }
  next();
});

router.get('/', async (req, res) => {
  try {
    const { rows } = await query(`SELECT ${columns} FROM trainings ORDER BY id`);
    res.json(rows);
  } catch {
    databaseUnavailable(res);
  }
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > maxInteger) {
    return res.status(400).json({ error: 'ID должен быть положительным целым числом.' });
  }

  try {
    const { rows } = await query(`SELECT ${columns} FROM trainings WHERE id = $1`, [id]);
    if (!rows.length) {
      return res.status(404).json({ error: 'Тренировка не найдена.' });
    }
    res.json(rows[0]);
  } catch {
    databaseUnavailable(res);
  }
});

router.post('/', express.json({ limit: '16kb' }), async (req, res) => {
  const { name, duration_minutes: duration, description } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()
    || !Number.isInteger(duration) || duration < 1 || duration > maxInteger
    || typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({
      error: 'Укажите непустые name и description и положительное целое duration_minutes.',
    });
  }

  try {
    const { rows } = await query(
      `INSERT INTO trainings (name, duration_minutes, description)
       VALUES ($1, $2, $3) RETURNING ${columns}`,
      [name.trim(), duration, description.trim()],
    );
    res.location(`/api/trainings/${rows[0].id}`).status(201).json(rows[0]);
  } catch {
    databaseUnavailable(res);
  }
});

router.use((error, req, res, next) => {
  if (error.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Тело запроса слишком большое.' });
  }
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Не удалось прочитать тело запроса как JSON.' });
  }
  console.error('[trainings API] Unexpected request processing error');
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

module.exports = router;
