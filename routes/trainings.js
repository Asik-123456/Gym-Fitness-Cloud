const express = require('express');
const { query } = require('../db');

const router = express.Router();
const columns = 'id, name, duration_minutes, description';
const maxInteger = 2147483647;

router.get('/', async (req, res) => {
  const { rows } = await query(`SELECT ${columns} FROM trainings ORDER BY id`);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const id = Number(req.params.id);
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(id) || id < 1 || id > maxInteger) {
    return res.status(400).json({ error: 'ID должен быть положительным целым числом.' });
  }

  const { rows } = await query(`SELECT ${columns} FROM trainings WHERE id = $1`, [id]);
  if (!rows.length) {
    return res.status(404).json({ error: 'Тренировка не найдена.' });
  }
  res.json(rows[0]);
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

  const { rows } = await query(
    `INSERT INTO trainings (name, duration_minutes, description)
     VALUES ($1, $2, $3) RETURNING ${columns}`,
    [name.trim(), duration, description.trim()],
  );
  res.location(`/api/trainings/${rows[0].id}`).status(201).json(rows[0]);
});

module.exports = router;
