const express = require('express');
const app = express();
const PORT = 3000;

// Middleware для парсинга JSON из тела запроса
app.use(express.json());

// ==========================================
// ЧАСТЬ B2. Первые маршруты
// ==========================================

app.get('/', (req, res) => {
  res.status(200).send('Express работает');
});

app.get('/about', (req, res) => {
  res.status(200).json({
    name: 'Егор',
    group: 'БПИ-24-РП-2',
    course: 'Backend ч. 1'
  });
});

app.get('/api/hello/:name', (req, res) => {
  const { name } = req.params;
  res.status(200).json({
    message: `Привет, ${name}!`
  });
});

app.get('/api/sum', (req, res) => {
  const { a, b } = req.query;

  // Проверяем, что параметры вообще переданы и не являются пустыми строками
  if (a === undefined || b === undefined || a.trim() === '' || b.trim() === '') {
    return res.status(400).json({ error: 'Параметры a и b должны быть числами' });
  }

  const numA = Number(a);
  const numB = Number(b);

  if (Number.isNaN(numA) || Number.isNaN(numB)) {
    return res.status(400).json({ error: 'Параметры a и b должны быть числами' });
  }

  res.status(200).json({ sum: numA + numB });
});

// ==========================================
// ЧАСТЬ C и E. API для книг
// ==========================================

let books = [
  { id: 1, title: 'Война и мир', author: 'Лев Толстой', year: 1869 },
  { id: 2, title: 'Преступление и наказание', author: 'Фёдор Достоевский', year: 1866 },
  { id: 3, title: 'Мастер и Маргарита', author: 'Михаил Булгаков', year: 1967 },
  { id: 4, title: 'Анна Каренина', author: 'Лев Толстой', year: 1877 }
];

let nextId = 5;

// Функция валидации для POST и PUT
function validateBookData({ title, author, year }) {
  const currentYear = new Date().getFullYear();

  if (typeof title !== 'string' || title.trim() === '') {
    return 'Поле title обязательно и должно быть непустой строкой';
  }
  if (typeof author !== 'string' || author.trim() === '') {
    return 'Поле author обязательно и должно быть непустой строкой';
  }
  if (typeof year !== 'number' || Number.isNaN(year) || year > currentYear) {
    return `Поле year обязательно, должно быть числом и не больше ${currentYear}`;
  }

  return null; // Ошибок нет
}

// GET /api/books (с фильтрацией по автору и сортировкой из E2)
app.get('/api/books', (req, res) => {
  let result = [...books]; // Делаем копию массива, чтобы не мутировать оригинал
  const { author, sort } = req.query;

  // Фильтрация по автору (регистронезависимый поиск по подстроке)
  if (author) {
    result = result.filter((book) =>
      book.author.toLowerCase().includes(author.toLowerCase())
    );
  }

  // Сортировка (Часть E2)
  if (sort === 'year') {
    result.sort((a, b) => a.year - b.year);
  } else if (sort === 'title') {
    result.sort((a, b) => a.title.localeCompare(b.title));
  }

  res.status(200).json(result);
});

// GET /api/books/stats (ОБЯЗАТЕЛЬНО выше /api/books/:id)
app.get('/api/books/stats', (req, res) => {
  if (books.length === 0) {
    return res.status(200).json({
      count: 0,
      oldestYear: null,
      newestYear: null
    });
  }

  const years = books.map((b) => b.year);
  res.status(200).json({
    count: books.length,
    oldestYear: Math.min(...years),
    newestYear: Math.max(...years)
  });
});

// GET /api/books/:id
app.get('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((b) => b.id === id);

  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  res.status(200).json(book);
});

// POST /api/books
app.post('/api/books', (req, res) => {
  const { title, author, year } = req.body || {};

  const validationError = validateBookData({ title, author, year });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const newBook = {
    id: nextId++,
    title: title.trim(),
    author: author.trim(),
    year
  };

  books.push(newBook);
  res.status(201).json(newBook);
});

// PUT /api/books/:id (полная замена)
app.put('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const bookIndex = books.findIndex((b) => b.id === id);

  // Сначала проверяем существование книги (404)
  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  // Затем проверяем валидность данных (400)
  const { title, author, year } = req.body || {};
  const validationError = validateBookData({ title, author, year });
  if (validationError) {
    return res.status(400).json({ error: validationError });
  }

  const updatedBook = {
    id,
    title: title.trim(),
    author: author.trim(),
    year
  };

  books[bookIndex] = updatedBook;
  res.status(200).json(updatedBook);
});

// PATCH /api/books/:id (Часть E1 — частичное обновление)
app.patch('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const book = books.find((b) => b.id === id);

  if (!book) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  const { title, author, year } = req.body || {};
  const currentYear = new Date().getFullYear();

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim() === '') {
      return res.status(400).json({ error: 'Поле title должно быть непустой строкой' });
    }
  }

  if (author !== undefined) {
    if (typeof author !== 'string' || author.trim() === '') {
      return res.status(400).json({ error: 'Поле author должно быть непустой строкой' });
    }
  }

  if (year !== undefined) {
    if (typeof year !== 'number' || Number.isNaN(year) || year > currentYear) {
      return res.status(400).json({ error: `Поле year должно быть числом и не больше ${currentYear}` });
    }
  }

  // Обновляем только переданные поля
  if (title !== undefined) book.title = title.trim();
  if (author !== undefined) book.author = author.trim();
  if (year !== undefined) book.year = year;

  res.status(200).json(book);
});

// DELETE /api/books/:id
app.delete('/api/books/:id', (req, res) => {
  const id = Number(req.params.id);
  const bookIndex = books.findIndex((b) => b.id === id);

  if (bookIndex === -1) {
    return res.status(404).json({ error: 'Книга не найдена' });
  }

  books.splice(bookIndex, 1);
  res.status(204).send();
});

// Обработчик 404 для всех неизвестных маршрутов (В САМОМ КОНЦЕ)
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на http://localhost:${PORT}`);
});