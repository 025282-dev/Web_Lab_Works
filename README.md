# Web_Lab_Works
В роботі було використано Gemini. Gemini використовувався, щоб розібратись в конфліктах з Git, коли у мене не виходило запушити локальні зміни. 
Також Gemini використовувався, щоб зробити файл style.css і розібратись які параметри потрібні, щоб зробити охайний вигляд сторінки.
Gemini ще був використаний для форматування звіту. Текст я писав самостійно, але у нього попросив структуру, щоб краще виглядало.



# Web_Lab_Works — Міні-аукціон

Full-stack вебзастосунок для проведення міні-аукціону з каталогом лотів, пошуком, фільтрацією за категоріями, створенням/редагуванням/видаленням лотів, ставками та підтримкою світлої й темної теми.

## Демо

- **Frontend (GitHub Pages):** https://025282-dev.github.io/Web_Lab_Works/
- **Backend API (Render):** https://web-lab-works.onrender.com
- **Healthcheck:** https://web-lab-works.onrender.com/health

> Примітка: на безкоштовному тарифі Render сервер переходить у режим сну після 15 хвилин неактивності, тому перший запит може тривати 30–50 секунд.

## Стек технологій

- **Frontend:** React 19, TypeScript, Vite, React Router, CSS custom properties (світла/темна тема), стиснення зображень через Canvas API.
- **Backend:** Node.js, Express 5, TypeScript, Zod (валідація запитів та `env`), `express-rate-limit`.
- **База даних:** PostgreSQL (`pg`), SQL-міграції та сідер (`server/db/migrations`, `server/src/db/seed.ts`).
- **CI/CD:** GitHub Actions (автодеплой клієнта на GitHub Pages), Render (деплой API).

## Структура проєкту

```text
Web_Lab_Works/
├── client/                  # React + Vite SPA
│   ├── src/
│   │   ├── api/             # HTTP-клієнт для REST API
│   │   ├── components/      # UI-компоненти (LotCard, LotForm, BidModal, FilterBar)
│   │   ├── hooks/           # Стан та мутації лотів (useLots)
│   │   ├── pages/           # Сторінки каталогу, деталей лота та 404
│   │   └── utils/           # Обробка та стиснення зображень
├── server/                  # Express REST API
│   ├── db/migrations/       # SQL-міграції PostgreSQL
│   ├── src/
│   │   ├── config/          # Валідація змінних середовища (Zod)
│   │   ├── controllers/     # Обробники HTTP-запитів
│   │   ├── db/              # Пул з'єднань, мігратор, сідер
│   │   ├── middlewares/     # Логер, rate-limit, валідація, обробка помилок
│   │   ├── repositories/    # Робота з PostgreSQL (параметризовані запити)
│   │   ├── routes/          # Маршрути /api/v1/lots
│   │   ├── schemas/         # Zod-схеми валідації
│   │   └── services/        # Бізнес-логіка
│   └── api.http             # Колекція HTTP-запитів для тестування API
└── .github/workflows/       # Автоматичний білд і деплой клієнта
```

## Локальний запуск

### Вимоги
- Node.js 22+
- База даних PostgreSQL (локально або Neon)

### 1. Запуск бекенду (`server/`)

```bash
cd server
npm install
```

Створіть файл `server/.env` на основі `server/.env.example`:

```env
PORT=3000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://user:password@host/dbname?sslmode=require
```

Застосуйте міграції, заповніть БД тестовими даними та запустіть сервер:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Сервер запуститься на `http://localhost:3000`.

### 2. Запуск фронтенду (`client/`)

У новому терміналі:

```bash
cd client
npm install
npm run dev
```

За замовчуванням клієнт звертається до `http://localhost:3000`. Щоб вказати інший бекенд, створіть `client/.env` зі змінною `VITE_API_URL=https://your-api-url`.

Корисні скрипти клієнта:
- `npm run lint` — перевірка ESLint
- `npm run build` — перевірка типів (`tsc --noEmit`) та продакшн-збірка

## Опис REST API

Базовий префікс: `/api/v1/lots`

| Метод | Ендпоінт | Опис | Статус |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Перевірка стану сервера | `200` |
| `GET` | `/api/v1/lots` | Список лотів (фільтрація, пошук, сортування, пагінація) | `200` |
| `GET` | `/api/v1/lots/:id` | Деталі конкретного лота | `200` |
| `POST` | `/api/v1/lots` | Створення нового лота | `201` |
| `PATCH` | `/api/v1/lots/:id` | Оновлення лота або підвищення ставки (`currentPrice`) | `200` |
| `DELETE` | `/api/v1/lots/:id` | Видалення лота | `204` |

### Query-параметри для `GET /api/v1/lots`
- `page` (число `>= 1`, за замовчуванням `1`)
- `limit` (число `1..50`, за замовчуванням `10`)
- `category` (`pets` | `tech` | `household` | `other`)
- `status` (`active` | `closed`)
- `search` (рядок для пошуку по `title` та `description`)
- `sortBy` (`id` | `title` | `startingPrice` | `currentPrice`, за замовчуванням `id`)
- `order` (`asc` | `desc`, за замовчуванням `asc`)

### Приклад тіла запиту (`POST /api/v1/lots`)

```json
{
  "title": "Механічна клавіатура",
  "description": "Стан хороший, сині свічі",
  "category": "tech",
  "imageUrl": "logo.jpg",
  "startingPrice": 250
}
```

### Формат відповідей та помилок
- Успішний список повертається у форматі `{ "data": [...], "meta": { "page", "limit", "total", "totalPages" } }`.
- Одиночний об'єкт повертається у форматі `{ "data": { ... } }`.
- Помилки повертаються у форматі `{ "error": { "code": "...", "message": "...", "details": [...] } }`:
  - `400` (`INVALID_JSON`, `INVALID_INPUT`) — некоректний JSON або синтаксис
  - `404` (`LOT_NOT_FOUND`, `ROUTE_NOT_FOUND`) — лот або маршрут не знайдено
  - `422` (`VALIDATION_ERROR`, `CHECK_VIOLATION`) — помилка валідації полів або обмежень БД (наприклад, `currentPrice < startingPrice`)
  - `429` (`TOO_MANY_REQUESTS`) — перевищено ліміт запитів (100 запитів за 15 хв)

Приклади готових HTTP-запитів також доступні у файлі `server/api.http`.