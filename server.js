const express = require('express');
const trainings = require('./trainings.json');
const trainingsApi = require('./routes/trainings');

const app = express();
const port = Number(process.env.PORT ?? 3000);
const studentVariant = Number(process.env.STUDENT_VARIANT ?? 13);

app.get('/', (req, res) => {
  res.type('html').send(`<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Gym-Fitness-Cloud</title>
</head>
<body>
  <main>
    <h1>Gym-Fitness-Cloud</h1>
    <p>Добро пожаловать в спортивный центр Fitness!</p>
    <nav aria-label="Разделы сайта">
      <ul>
        <li><a href="/info">О спортивном центре</a></li>
        <li><a href="/trainings">Список тренировок</a></li>
      </ul>
    </nav>
  </main>
</body>
</html>`);
});

app.get('/info', (req, res) => {
  res.json({
    name: 'Gym-Fitness-Cloud',
    subject: 'Облачные технологии',
    practice: 5,
    variant: studentVariant,
    description: 'Спортивный центр Fitness',
  });
});

app.get('/trainings', (req, res) => {
  res.json(trainings);
});

app.use('/api/trainings', trainingsApi);

const server = app.listen(port, '0.0.0.0', () => {
  console.log(`Gym-Fitness-Cloud: http://localhost:${server.address().port}`);
});
