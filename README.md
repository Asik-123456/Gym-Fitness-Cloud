# Gym-Fitness-Cloud

Практические работы №5 и №6 по предмету «Облачные технологии». Вариант №13 — спортивный центр Fitness.

## Запуск

Установите Node.js 24 и откройте терминал в папке проекта.

```powershell
npm.cmd ci
$env:STUDENT_VARIANT = '13'
npm.cmd start
```

В Linux и macOS выполните `npm ci`, затем `STUDENT_VARIANT=13 npm start`. Сервер использует порт из переменной окружения `PORT`, по умолчанию — 3000. Если `STUDENT_VARIANT` не задана, приложение использует вариант 13.

## Проверка

| Адрес | Ожидаемый результат |
| --- | --- |
| http://localhost:3000/ | Главная страница со ссылками на два других маршрута |
| http://localhost:3000/info | JSON с информацией о центре, `"variant": 13` и `"practice": 5` |
| http://localhost:3000/trainings | JSON-массив из трёх тренировок — силовая, кардио и йога |

Проверьте статусы и данные во втором окне PowerShell.

```powershell
$baseUrl = 'http://localhost:3000'
foreach ($path in '/', '/info', '/trainings') {
    $response = Invoke-WebRequest -UseBasicParsing "$baseUrl$path"
    "GET $path -> $($response.StatusCode)"
}
Invoke-RestMethod "$baseUrl/info"
(Invoke-RestMethod "$baseUrl/trainings").Count
```

Ожидаются три статуса HTTP 200, вариант 13 и три тренировки. Чтобы остановить сервер, нажмите Ctrl+C.

## Файлы

- `server.js` — сервер Express и подключение REST API.
- `routes/trainings.js` — REST API, пул подключений PostgreSQL и обработка ошибок.
- `sql/init.sql` — таблица PostgreSQL и три начальные записи. Повторный запуск сохраняет существующие записи.
- `trainings.json` — данные о тренировках.
- `package.json` — зависимости, версия Node.js и команда запуска.
- `package-lock.json` — зафиксированные версии зависимостей для `npm ci`.
- `.gitignore` — исключения для Git.
- `render.yaml` — настройки веб-сервиса Render.
- `README.md` — инструкция по запуску, проверке и публикации.
- `AGENTS.md` — план практических работ и правила работы с проектом.

## Публикация на GitHub

1. Войдите в GitHub и создайте пустой репозиторий `Gym-Fitness-Cloud`. Оставьте флажки создания README, .gitignore и лицензии снятыми.
2. Выполните команды в папке проекта, заменив `YOUR-LOGIN` на свой логин. Если Git запросит имя и email для коммита, настройте `git config user.name` и `git config user.email` и повторите коммит.

```powershell
git init -b main
git add -- .gitignore AGENTS.md README.md package.json package-lock.json render.yaml server.js trainings.json
git status --short
git commit -m "Complete practice 5"
git remote add origin https://github.com/YOUR-LOGIN/Gym-Fitness-Cloud.git
git push -u origin main
```

3. Откройте репозиторий на GitHub и убедитесь, что файлы появились в ветке `main`.

## Развёртывание на Render

1. Войдите в Render, выберите **New → Blueprint** и подключите репозиторий из GitHub с веткой `main`.
2. Подтвердите создание сервиса. Render возьмёт из `render.yaml` команды `npm ci` и `npm start`, бесплатный тариф и переменную `STUDENT_VARIANT=13`.
3. Дождитесь успешного развёртывания. В настройках сервиса **Environment** проверьте значение `STUDENT_VARIANT`.
4. Скопируйте адрес сервиса и подставьте его в `$baseUrl` в командах из раздела «Проверка». Сверьте статусы, вариант и количество тренировок.

[Документация Render для Express](https://render.com/docs/deploy-node-express-app) · [Параметры Blueprint](https://render.com/docs/blueprint-spec)

## Практическая работа №6

Маршруты работы №5 продолжают работать без PostgreSQL. Маршрут `/trainings` по-прежнему читает `trainings.json`, а `/api/trainings` читает данные из PostgreSQL.

### Бесплатная база Neon

1. Зарегистрируйтесь в Neon, выберите тариф **Free** и создайте проект PostgreSQL, например `gym-fitness-cloud`. Для Free банковская карта не требуется. [Тарифы Neon](https://neon.com/pricing)
2. Откройте **SQL Editor**, выберите нужные ветку и базу, вставьте содержимое `sql/init.sql` и нажмите **Run**. Запрос `SELECT * FROM trainings ORDER BY id;` на новой базе должен показать три начальные записи. [SQL Editor](https://neon.com/docs/get-started/query-with-neon-sql-editor)
3. Нажмите **Connect**, выберите те же ветку и базу и роль с правами на чтение и добавление данных. Скопируйте URI подключения целиком, сохранив параметры TLS. [Подключение к Neon](https://neon.com/docs/connect/connect-from-any-app)
4. Для локального запуска выполните в PowerShell команды ниже. Введите URI в скрытом приглашении. Если сервер уже запущен, перезапустите его в этом же окне.

   ```powershell
   npm.cmd ci
   $env:DATABASE_URL = [System.Net.NetworkCredential]::new('', (Read-Host 'DATABASE_URL' -AsSecureString)).Password
   $env:STUDENT_VARIANT = '13'
   npm.cmd start
   ```

5. На Render откройте существующий сервис **gym-fitness-cloud → Environment → Add variable**. Укажите ключ `DATABASE_URL` и вставьте URI в поле значения. Проверьте `STUDENT_VARIANT=13`. Выберите **Save only**, если версия №6 ещё не загружена. [Переменные окружения Render](https://render.com/docs/configure-environment-variables)
6. Когда разрешите публикацию работы №6, отправьте изменения в `main` действующего репозитория. Дождитесь автоматического развёртывания или выберите **Manual Deploy → Deploy latest commit**. Убедитесь, что статус **Live**, и повторите проверки ниже с публичным адресом Render.

Храните URI только в окружении. Для отчёта снимайте имя переменной с замаскированным значением.

### Проверка REST API

| Метод и маршрут | Результат |
| --- | --- |
| `GET /api/trainings` | `200`, массив тренировок из базы |
| `GET /api/trainings/1` | `200`, силовая тренировка |
| `POST /api/trainings` | `201`, созданная запись и её адрес в заголовке `Location` |

```powershell
$baseUrl = 'http://localhost:3000'
curl.exe -i "$baseUrl/api/trainings"
curl.exe -i "$baseUrl/api/trainings/1"
$body = @{ name = 'Pilates'; duration_minutes = 40; description = 'Group training' } | ConvertTo-Json
$response = Invoke-WebRequest -UseBasicParsing -Method Post -ContentType 'application/json' -Body $body -Uri "$baseUrl/api/trainings"
$response.StatusCode
$response.Headers['Location']
$response.Content
```

Выполните GET по адресу из `Location`, чтобы проверить сохранение новой записи. Некорректные данные возвращают `400`, отсутствующий ID — `404`, недоступная база — `503`. При ошибке базы в **Logs** сервиса выводится краткое сообщение о типе сбоя без строки подключения и пароля.
