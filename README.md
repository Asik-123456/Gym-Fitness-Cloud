# Gym-Fitness-Cloud

Практические работы №5–9 по предмету «Облачные технологии». Вариант №13 — спортивный центр Fitness.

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
| http://localhost:3000/ | Главная страница спортивного центра с каталогом тренировок |
| http://localhost:3000/info | JSON с информацией о центре, `"variant": 13` и `"practice": 9` |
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
- `routes/trainings.js` — REST API и валидация данных тренировок.
- `db.js` — пул подключений PostgreSQL и классификация сбоев соединения.
- `middleware/http.js` — журналирование запросов и единая обработка ошибок.
- `.env.example` — шаблон локальных переменных окружения.
- `sql/init.sql` — таблица PostgreSQL и три начальные записи. Повторный запуск сохраняет существующие записи.
- `sql/practice-8-data.sql` — дополняет набор тренировок до пяти на базе с исходными данными.
- `trainings.json` — данные о тренировках.
- `package.json` — зависимости, версия Node.js и команда запуска.
- `package-lock.json` — зафиксированные версии зависимостей для `npm ci`.
- `.gitignore` — исключения для Git.
- `render.yaml` — настройки веб-сервиса Render.
- `README.md` — инструкция по запуску, проверке и публикации.
- `AGENTS.md` — план практических работ и правила работы с проектом.

## Публикация на GitHub

Проект использует репозиторий `Asik-123456/Gym-Fitness-Cloud`. Перед публикацией проверьте рабочую папку, ветку и адрес `origin`.

```powershell
git status --short --branch
git remote get-url origin
git diff --check
```

После проверки создайте коммит с файлами текущей работы и отправьте его командой `git push origin main`.

## Развёртывание на Render

1. Откройте существующий сервис **gym-fitness-cloud**, связанный с веткой `main`.
2. Проверьте синхронизацию Blueprint. В `render.yaml` указаны команды `npm ci` и `npm start`, бесплатный тариф и переменная `STUDENT_VARIANT=13`.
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

## Практическая работа №7

- `GET /health` возвращает `200`, `status: "ok"` и UTC-время в поле `timestamp` в формате ISO. Render использует этот маршрут как проверку доступности веб-сервиса.
- `GET /health/db` выполняет `SELECT 1`. Доступная база даёт `200` и `{"status":"ok","database":"connected"}`, недоступная — `503` и `{"status":"degraded","database":"unavailable"}`.
- Неожиданные ошибки возвращают безопасное сообщение с `500`. При недоступности PostgreSQL API возвращает безопасное сообщение с `503`.
- Журнал запросов содержит `timestamp`, `method`, `url`, `status` и `durationMs`. В `url` записывается только известный путь без query string. Тела запросов, заголовки и данные подключения исключены.

### Локальная проверка в PowerShell

Для POST используйте отдельную тестовую базу, инициализированную через `sql/init.sql`. Установите её `DATABASE_URL` через окружение или скопируйте `.env.example` в игнорируемый `.env`, задайте значение и запустите `node --env-file=.env server.js`. Во втором терминале выполните:

```powershell
$baseUrl = 'http://localhost:3000'
curl.exe -i "$baseUrl/api/trainings"       # 200
curl.exe -i "$baseUrl/api/trainings/1"     # 200
curl.exe -i "$baseUrl/api/trainings/99999" # 404
'{"name":"Test Pilates","duration_minutes":40,"description":"Local test"}' | curl.exe -i -H 'Content-Type: application/json' --data-binary '@-' "$baseUrl/api/trainings" # 201
'{}' | curl.exe -i -H 'Content-Type: application/json' --data-binary '@-' "$baseUrl/api/trainings" # 400
curl.exe -i "$baseUrl/health"              # 200
curl.exe -i "$baseUrl/health/db"           # 200
```

Для локальной проверки сбоя откройте отдельный терминал и запустите второй экземпляр с отключённой настройкой БД.

```powershell
Remove-Item Env:DATABASE_URL -ErrorAction SilentlyContinue
$env:PORT = '3001'
npm.cmd start
```

Из другого терминала:

```powershell
curl.exe -i 'http://localhost:3001/health'    # 200
curl.exe -i 'http://localhost:3001/health/db' # 503
```

### Публикация и скриншоты

После подтверждения результатов проверки отправьте работу №7 в `main` существующего репозитория. В Render дождитесь синхронизации Blueprint и статуса **Live** для нового коммита. При необходимости запустите **Manual Deploy → Deploy latest commit**. Повторите GET-команды и отрицательный POST с `$baseUrl = 'https://gym-fitness-cloud.onrender.com'`. Успешный POST снимайте на локальной тестовой базе, чтобы сохранить четыре записи Neon. Для снимка журнала откройте **Logs** сервиса Render после выполнения запросов.

Проверку облачного сбоя выполняйте вручную. Сохраните исходное значение `DATABASE_URL` в безопасном месте, временно уберите переменную в **Environment** и примените изменения. Выполните GET для `/health` и `/health/db` и снимите ответы `200` и `503`. Затем верните исходную переменную, примените изменения и повторите проверку. `/health/db` должен вернуть `200`, а `/api/trainings` — исходное количество записей. На скриншотах скрывайте значение переменной.

## Практическая работа №8

### Архитектура

- `server.js` запускает Express, обслуживает главную страницу и прежние маршруты, подключает REST API и проверки состояния.
- `routes/trainings.js` проверяет ID и JSON, выполняет CRUD и формирует HTTP-ответы. `db.js` делает запросы к PostgreSQL через пул `pg` и читает `DATABASE_URL` из окружения.
- `middleware/http.js` записывает безопасные журналы запросов и преобразует непредвиденные ошибки в `500`, сбои подключения — в `503`.
- GitHub хранит код, Render запускает Node.js, Neon хранит тренировки. `/trainings` сохраняет статический список из `trainings.json`, а `/api/trainings` показывает данные PostgreSQL.

### Данные и CRUD

Для отдельной локальной базы выполните `sql/init.sql`, затем `sql/practice-8-data.sql`. Второй файл добавляет отсутствующие «Функциональную тренировку» и «Растяжку» (30 минут), не правит существующие строки и допускает повторный запуск. Используйте локальный `DATABASE_URL` при запуске тестового приложения.

| Запрос | Успех |
| --- | --- |
| `GET /api/trainings` | `200`, список |
| `GET /api/trainings/:id` | `200`, одна запись |
| `POST /api/trainings` | `201`, созданная запись и `Location` |
| `PUT /api/trainings/:id` | `200`, обновлённая запись |
| `DELETE /api/trainings/:id` | `200`, JSON с ID удалённой записи |

POST и PUT требуют все три поля. `name` и `description` должны быть непустыми строками, `duration_minutes` — положительным целым числом. Неверные данные или ID дают `400`, корректный ID отсутствующей записи — `404`.

В PowerShell выполните полный цикл на локальной базе. ID автоматически берётся из ответа POST, чтобы PUT и DELETE затронули только временную запись.

```powershell
$base = 'http://localhost:3000'
$api = "$base/api/trainings"
curl.exe -i "$api"
$post = '{"name":"Temporary training","duration_minutes":20,"description":"CRUD test"}'
$created = Invoke-WebRequest -UseBasicParsing -Method Post -Uri $api -ContentType 'application/json' -Body $post
if ($created.StatusCode -ne 201) { throw 'Expected HTTP 201' }
$created.StatusCode
$created.Content
$location = [string]$created.Headers['Location']
$location
curl.exe -i "$base$location"
$put = '{"name":"Temporary training updated","duration_minutes":25,"description":"CRUD test"}'
$put | curl.exe -i -X PUT -H 'Content-Type: application/json' --data-binary '@-' "$base$location"
'{}' | curl.exe -i -X PUT -H 'Content-Type: application/json' --data-binary '@-' "$base$location"
curl.exe -i -X DELETE "$base$location"
curl.exe -i "$base$location"
curl.exe -i "$api"
curl.exe -i "$base/info"
curl.exe -i "$base/health"
curl.exe -i "$base/health/db"
```

## Практическая работа №9

Главная страница находится в `public/index.html`. Express отдаёт HTML, `public/style.css`, `public/script.js` и локальные фотографии из `public/images`. Браузер отправляет запросы через `fetch()` к REST API на том же адресе. Данные для каталога возвращает PostgreSQL. Прежний `/trainings` продолжает отдавать статический JSON.

- Список и поиск по названию работают из каталога. Длительность указана на каждой карточке в минутах.
- Кнопка «Добавить тренировку» открывает форму POST. «Редактировать» открывает ту же форму для PUT. «Удалить» запрашивает подтверждение перед DELETE.
- Браузер проверяет название, длительность и описание, сервер повторно проверяет их перед SQL-запросом.
- Интерфейс показывает загрузку, пустой каталог, отсутствие результатов поиска, подтверждение действий и ошибки. При ошибке загрузки можно повторить запрос.

### Локальная проверка и снимки для отчёта

1. Подготовьте отдельную тестовую PostgreSQL по инструкции работы №8, выполнив `sql/init.sql` и `sql/practice-8-data.sql`. Установите её `DATABASE_URL` через окружение либо через игнорируемый Git файл `.env`.
2. Выполните `npm.cmd ci` и запустите `npm.cmd start`. При запуске из файла `.env` используйте `node --env-file=.env server.js`.
3. Откройте `http://localhost:3000/`. Снимите главную страницу и каталог из пяти тренировок. Введите «раст» в поиск и снимите результат.
4. Откройте форму, нажмите «Сохранить» с пустыми полями и снимите ошибки. Затем создайте отдельную временную запись, снимите подтверждение и откройте редактирование. Измените длительность и сохраните.
5. Для снимка подтверждения удаления нажмите «Удалить» только на временной карточке. Подтвердите удаление и снимите итоговый каталог из пяти записей.
6. Откройте инструменты разработчика, переключитесь в режим мобильного устройства и установите ширину около 390 пикселей. Снимите главную страницу и каталог. Во вкладке **Network** можно снять статусы запросов при повторном тесте на отдельной базе.
