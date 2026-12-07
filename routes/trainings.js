const express = require('express');
const { query } = require('../db');

const router = express.Router();
const columns = 'id, name, duration_minutes, description';
const maxInteger = 2147483647;

router.param('id', (req, res, next, value) => {
  const id = Number(value);
  if (!/^\d+$/.test(value) || !Number.isInteger(id) || id < 1 || id > maxInteger) {
    return res.status(400).json({ error: 'ID должен быть положительным целым числом.' });
  }
  res.locals.trainingId = id;
  next();
});

function validateTraining(req, res, next) {
  const { name, duration_minutes: duration, description } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim()
    || !Number.isInteger(duration) || duration < 1 || duration > maxInteger
    || typeof description !== 'string' || !description.trim()) {
    return res.status(400).json({
      error: 'Укажите непустые name и description и положительное целое duration_minutes.',
    });
  }
  res.locals.trainingValues = [name.trim(), duration, description.trim()];
  next();
}

function trainingNotFound(res) {
  return res.status(404).json({ error: 'Тренировка не найдена.' });
}

const parseTraining = express.json({ limit: '16kb' });

router.get('/', async (req, res) => {
  const { rows } = await query(`SELECT ${columns} FROM trainings ORDER BY id`);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows } = await query(`SELECT ${columns} FROM trainings WHERE id = $1`, [res.locals.trainingId]);
  if (!rows.length) {
    return trainingNotFound(res);
  }
  res.json(rows[0]);
});

router.post('/', parseTraining, validateTraining, async (req, res) => {
  const { rows } = await query(
    `INSERT INTO trainings (name, duration_minutes, description)
     VALUES ($1, $2, $3) RETURNING ${columns}`,
    res.locals.trainingValues,
  );
  res.location(`/api/trainings/${rows[0].id}`).status(201).json(rows[0]);
});

router.put('/:id', parseTraining, validateTraining, async (req, res) => {
  const { rows } = await query(
    `UPDATE trainings SET name = $1, duration_minutes = $2, description = $3
     WHERE id = $4 RETURNING ${columns}`,
    [...res.locals.trainingValues, res.locals.trainingId],
  );
  if (!rows.length) {
    return trainingNotFound(res);
  }
  res.json(rows[0]);
});

router.delete('/:id', async (req, res) => {
  const { rows } = await query(
    'DELETE FROM trainings WHERE id = $1 RETURNING id',
    [res.locals.trainingId],
  );
  if (!rows.length) {
    return trainingNotFound(res);
  }
  res.json({ id: rows[0].id });
});

module.exports = router;
