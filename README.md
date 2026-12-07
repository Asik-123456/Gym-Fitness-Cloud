# Gym-Fitness-Cloud

Практическая работа №5 по предмету «Облачные технологии». Вариант №13 — спортивный центр Fitness.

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

- `server.js` — приложение Express с тремя маршрутами.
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
