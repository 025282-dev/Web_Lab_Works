# Лабораторна робота 8. REST API на Node.js та Express

**Дисципліна:** ОК 23. Вебпрограмування  
**Репозиторій:** https://github.com/025282-dev/Web_Lab_Works  
**Розгорнутий API (Render):** https://web-lab-works.onrender.com/api/v1/lots  
**Healthcheck:** https://web-lab-works.onrender.com/health  
**Колекція запитів:** `server/api.http`

## 1. Мета та реалізований функціонал

Розроблено серверну частину проєкту каталогу лотів (`server/`) у вигляді REST API на Node.js, Express 5 та TypeScript із дотриманням шарової архітектури:
- реалізовано всі 5 CRUD-операцій для ресурсу `/api/v1/lots` із коректними HTTP-статусами (`200`, `201` + заголовок `Location`, `204`);
- додано пагінацію (`page`, `limit`, `meta`), фільтрацію (`category`, `status`, `search`) та сортування (`sortBy`, `order`);
- реалізовано валідацію `body`, `params` і `query` через Zod із поверненням статусу `422` та списку проблемних полів;
- налаштовано єдиний формат помилок (`AppError` + завершальний `errorMiddleware` без витоку внутрішніх деталей), логування запитів та обмеження частоти запитів (`express-rate-limit`);
- параметри конфігурації винесено у змінні середовища з fail-fast перевіркою при старті (`.env` у `.gitignore`, `.env.example` у репозиторії);
- бекенд розгорнуто на Render, а шар сховища спроєктовано через асинхронний інтерфейс `ILotRepository` для подальшого підключення зовнішньої БД PostgreSQL.

## 2. Структура каталогів і призначення шарів

```text
server/
├── package.json
├── tsconfig.json
├── .env.example
├── api.http
└── src/
    ├── index.ts                              # Точка входу, запуск HTTP-сервера на env.PORT
    ├── app.ts                                # Збірка залежностей і реєстрація конвеєра middleware
    ├── config/
    │   └── env.ts                            # Завантаження та валідація змінних середовища (Zod)
    ├── types/
    │   └── lot.ts                            # Типи сутності Lot, DTO, параметрів запиту й пагінації
    ├── schemas/
    │   └── lot.schema.ts                     # Zod-схеми валідації для POST, PATCH, params і query
    ├── repositories/
    │   ├── lot.repository.ts                 # Асинхронний контракт ILotRepository
    │   └── inMemoryLot.repository.ts         # Реалізація сховища в пам'яті з початковими лотами
    ├── services/
    │   └── lot.service.ts                    # Бізнес-логіка: фільтрація, сортування, пагінація, інваріанти
    ├── controllers/
    │   └── lot.controller.ts                 # Обробка HTTP-запитів, формування відповідей і статусів
    ├── routes/
    │   └── lot.routes.ts                     # Маршрути /api/v1/lots із підключенням валідації
    ├── middlewares/
    │   ├── logger.middleware.ts              # Логування методу, URL, статусу та часу виконання
    │   ├── validate.middleware.ts            # Універсальна валідація params/query/body -> 422
    │   ├── rateLimit.middleware.ts           # Обмеження частоти запитів (100 запитів / 15 хв -> 429)
    │   ├── notFound.middleware.ts            # Обробка неіснуючих маршрутів -> 404
    │   └── error.middleware.ts               # Завершальний обробник помилок (4 параметри)
    └── utils/
        └── appError.ts                       # Клас AppError для узгодженого формату помилок
```

**Шлях запиту через шари:**  
`cors` -> `express.json` -> `loggerMiddleware` -> `rateLimitMiddleware` -> `lotRouter` -> `validate` -> `LotController` -> `LotService` -> `ILotRepository` -> HTTP-відповідь (або `next(err)` -> `errorMiddleware`). Маршрути не звертаються до сховища напряму.

## 3. Таблиця маршрутів API

| Метод | Шлях | Параметри | Можливі статуси |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | — | `200` |
| `GET` | `/api/v1/lots` | Query: `page`, `limit`, `category`, `status`, `search`, `sortBy`, `order` | `200`, `422`, `429` |
| `GET` | `/api/v1/lots/:id` | Params: `id` (ціле додатне число) | `200`, `404`, `422`, `429` |
| `POST` | `/api/v1/lots` | Body (JSON): `title`, `description`, `category`, `imageUrl`, `startingPrice` | `201`, `400`, `422`, `429` |
| `PATCH` | `/api/v1/lots/:id` | Params: `id`; Body (JSON): часткові поля `Lot` (мін. 1 поле) | `200`, `400`, `404`, `422`, `429` |
| `DELETE` | `/api/v1/lots/:id` | Params: `id` | `204`, `404`, `422`, `429` |

## 4. Приклади запитів і відповідей

### Успішні сценарії

**1. Отримання переліку з пагінацією (`GET /api/v1/lots?page=1&limit=2`)**  
Статус: `200 OK`
```json
{
  "data": [
    {
      "id": 1,
      "title": "Руфус",
      "category": "pets",
      "description": "Кіт дефолтний, не винятковий",
      "startingPrice": 2.23,
      "currentPrice": 2.35,
      "imageUrl": "logo.jpg",
      "status": "active"
    },
    {
      "id": 2,
      "title": "Щур-помийний",
      "category": "pets",
      "description": "Щур, неймовірно розумний, знає багато, майже не хворий",
      "startingPrice": 5.99,
      "currentPrice": 6.5,
      "imageUrl": "logo.jpg",
      "status": "active"
    }
  ],
  "meta": {
    "page": 1,
    "limit": 2,
    "total": 6,
    "totalPages": 3
  }
}
```

**2. Створення нового лота (`POST /api/v1/lots`)**  
Запит:
```json
{
  "title": "Старий паяльник",
  "description": "Гріється довго, але ще живий",
  "category": "tech",
  "imageUrl": "logo.jpg",
  "startingPrice": 12.5
}
```
Відповідь — статус `201 Created`, заголовок `Location: /api/v1/lots/7`:
```json
{
  "data": {
    "id": 7,
    "title": "Старий паяльник",
    "description": "Гріється довго, але ще живий",
    "category": "tech",
    "imageUrl": "logo.jpg",
    "startingPrice": 12.5,
    "status": "active",
    "currentPrice": 12.5
  }
}
```

**3. Видалення лота (`DELETE /api/v1/lots/7`)**  
Відповідь — статус `204 No Content` (тіло відповіді порожнє).

### Помилкові сценарії

**1. Помилка валідації вхідних даних (`POST /api/v1/lots`)**  
Запит:
```json
{
  "title": "А",
  "description": "123",
  "category": "cars",
  "imageUrl": "",
  "startingPrice": -5
}
```
Відповідь — статус `422 Unprocessable Entity`:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Validation failed",
    "details": [
      { "field": "title", "message": "Title must be at least 2 characters" },
      { "field": "description", "message": "Description must be at least 5 characters" },
      { "field": "category", "message": "Invalid option: expected one of \"pets\"|\"tech\"|\"household\"|\"other\"" },
      { "field": "imageUrl", "message": "Image URL is required" },
      { "field": "startingPrice", "message": "Starting price must be greater than 0" }
    ]
  }
}
```

**2. Неіснуючий ресурс (`GET /api/v1/lots/999`)**  
Відповідь — статус `404 Not Found`:
```json
{
  "error": {
    "code": "LOT_NOT_FOUND",
    "message": "Lot with id 999 not found"
  }
}
```

**3. Некоректний JSON у тілі запиту (`POST /api/v1/lots`)**  
Відповідь — статус `400 Bad Request`:
```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Malformed JSON in request body"
  }
}
```

## 5. Змінні середовища

Файл `server/.env.example` містить шаблон необхідних змінних (`PORT`, `NODE_ENV`, `CORS_ORIGIN`). Файл `.env` виключено з контролю версій у `.gitignore`. За відсутності обов'язкової змінної (`CORS_ORIGIN`) модуль `src/config/env.ts` зупиняє запуск сервера з діагностичним повідомленням і кодом виходу `1`.c