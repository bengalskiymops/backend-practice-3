# Backend Практика 3 — Первое API на Express

Практическая работа №3 по дисциплине «Backend ч. 1». Тема: основы Express — маршрутизация, параметры (`req.params`), query-параметры (`req.query`), тело запроса (`req.body`), CRUD API для книг с валидацией и методами PUT/PATCH.

## Состав работы

| Файл / папка | Что содержит |
| --- | --- |
| `lesson02-practice/app.js` | Express-приложение: базовые маршруты, `/api/sum`, полный CRUD `/api/books` с валидацией |
| `lesson02-practice/answers.md` | Ответы на теоретические вопросы практики (части A, B1, B2, C, E1) |
| `lesson02-practice/package.json` | Зависимости: `express` (dependencies), `nodemon` (devDependencies) |
| `Lesson 02 - Books API.postman_collection.json` | Postman-коллекция с запросами для проверки API |

## Запуск

```bash
cd lesson02-practice
npm install
npm start     # запуск через node app.js
npm run dev   # запуск через nodemon с автоперезапуском
```

Сервер поднимается на `http://localhost:3000`.

## Маршруты

| Метод | Адрес | Что делает |
| --- | --- | --- |
| GET | `/` | Текст «Express работает» (200) |
| GET | `/about` | JSON с именем, группой и названием курса (200) |
| GET | `/api/hello/:name` | Приветствие с именем из параметра пути (200) |
| GET | `/api/sum?a=2&b=3` | Сумма двух чисел; 400, если параметры не числа |
| GET | `/api/books` | Список книг (200) |
| GET | `/api/books/stats` | Статистика по книгам (объявлен выше `/:id`) |
| GET | `/api/books/:id` | Книга по id; 404, если не найдена |
| POST | `/api/books` | Создание книги с валидацией (201); 400 при неверных полях |
| PUT | `/api/books/:id` | Полное обновление книги (200) |
| PATCH | `/api/books/:id` | Частичное обновление книги (200) |
| DELETE | `/api/books/:id` | Удаление книги (204) |

## Тестирование

Импортируйте коллекцию `Lesson 02 - Books API.postman_collection.json` в Postman. Данные хранятся в памяти процесса: после перезапуска сервера список книг сбрасывается к исходному.
