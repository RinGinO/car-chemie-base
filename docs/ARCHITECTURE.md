# Архитектура сайта учёта автохимии (Car Chemistry Inventory)

## 1. Общее описание

Веб-приложение для персонального учёта склада автохимии (шампуни, полироли,
воски, очистители и т.д.) с доступом с нескольких устройств (ПК, телефон)
через удалённый сервер. Поддерживает несколько учётных записей с разделением
прав доступа.

### Ключевые возможности
- CRUD по товарам: название, объём/остаток, категория, бренд, цена, фото.
- Учёт расхода (списание остатка) и инвентаризация текущих запасов.
- История операций (приход/расход/корректировка) по каждому товару.
- Уведомления: низкий остаток, истекающий/истёкший срок годности.
- Поиск, фильтрация и сортировка (категория, бренд, статус остатка).
- Статистика и отчёты: расход по месяцам, топ используемых средств,
  структура склада по категориям.
- Несколько пользователей с ролями (admin / user).
- PWA: установка на телефон, офлайн-просмотр данных, синхронизация при
  восстановлении сети.

---

## 2. Стек технологий

### Backend
| Компонент          | Технология                                  |
|---------------------|----------------------------------------------|
| Язык/фреймворк      | Python 3.12 + FastAPI                         |
| ORM                 | SQLModel (SQLAlchemy 2.0 + Pydantic v2)       |
| БД                  | SQLite (файл на диске, без отдельного сервера)|
| Миграции            | Alembic                                       |
| Аутентификация      | JWT (access + refresh), passlib[bcrypt]       |
| Фоновые задачи      | APScheduler (проверка остатков/сроков годности)|
| Хранение фото       | Локальная ФС (`/data/uploads`), путь — в БД   |
| Валидация           | Pydantic v2 (встроено в FastAPI)              |
| Документация API    | Swagger UI / ReDoc (автогенерация FastAPI)    |

### Frontend
| Компонент          | Технология                                  |
|---------------------|----------------------------------------------|
| Фреймворк           | React 18 + TypeScript + Vite                  |
| Стили               | Tailwind CSS + shadcn/ui                      |
| Работа с сервером   | TanStack Query (React Query)                  |
| Роутинг             | React Router                                  |
| Графики             | Recharts                                      |
| Формы               | React Hook Form + Zod                         |
| PWA                 | vite-plugin-pwa (Workbox)                     |
| Иконки              | lucide-react                                  |

### Инфраструктура
- Docker + Docker Compose (сервисы: `backend`, `frontend` (nginx static),
  `caddy` как reverse proxy + автоматический HTTPS).
- Volume для SQLite-файла и папки uploads (персистентность между
  пересборками контейнеров).
- Резервное копирование: cron-задача, копирующая файл БД и uploads в архив
  по расписанию.

---

## 3. Структура проекта

```
car-chemistry-inventory/
├── backend/
│   ├── app/
│   │   ├── main.py                 # точка входа FastAPI
│   │   ├── core/
│   │   │   ├── config.py           # настройки (env, JWT-secret и т.д.)
│   │   │   ├── security.py         # хэширование паролей, JWT
│   │   │   └── scheduler.py        # APScheduler задачи
│   │   ├── db/
│   │   │   ├── session.py          # engine, get_session
│   │   │   └── init_db.py          # создание таблиц/суперюзера при старте
│   │   ├── models/                 # SQLModel-модели (таблицы)
│   │   │   ├── user.py
│   │   │   ├── product.py
│   │   │   ├── category.py
│   │   │   ├── stock_operation.py
│   │   │   └── notification.py
│   │   ├── schemas/                 # Pydantic DTO (request/response)
│   │   ├── api/
│   │   │   ├── deps.py             # зависимости (current_user, roles)
│   │   │   └── routers/
│   │   │       ├── auth.py
│   │   │       ├── users.py
│   │   │       ├── products.py
│   │   │       ├── categories.py
│   │   │       ├── stock_operations.py
│   │   │       ├── notifications.py
│   │   │       └── stats.py
│   │   └── services/               # бизнес-логика (списание, статистика)
│   ├── alembic/                    # миграции
│   ├── data/                       # sqlite-файл + uploads (volume)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── main.tsx
│   │   ├── app/                    # роутинг, провайдеры
│   │   ├── pages/
│   │   │   ├── DashboardPage.tsx
│   │   │   ├── ProductsPage.tsx
│   │   │   ├── ProductDetailsPage.tsx
│   │   │   ├── StatsPage.tsx
│   │   │   ├── NotificationsPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   └── UsersPage.tsx       # только admin
│   │   ├── entities/                # типы + api-клиенты по сущностям
│   │   ├── components/              # переиспользуемые UI-компоненты
│   │   ├── hooks/
│   │   └── lib/                     # axios/fetch-клиент, утилиты
│   ├── public/
│   ├── index.html
│   ├── vite.config.ts
│   └── Dockerfile
├── docker-compose.yml
├── Caddyfile
└── docs/
    ├── ARCHITECTURE.md
    ├── DATA_MODEL.md
    ├── API.md
    └── ROADMAP.md
```

---

## 4. Роли и доступ

| Роль   | Права                                                            |
|--------|-------------------------------------------------------------------|
| admin  | Полный доступ: пользователи, товары, категории, настройки, отчёты |
| user   | Товары, операции по остаткам, просмотр статистики и уведомлений   |

Аутентификация — JWT access-token (короткий TTL, ~15 мин) + refresh-token
(долгий TTL, хранится в httpOnly cookie). Пароли — bcrypt.

---

## 5. Нефункциональные требования
- Адаптивный дизайн (mobile-first), тёмная/светлая тема.
- HTTPS обязателен (нужен для PWA/Service Worker).
- Офлайн-режим: кэширование последних загруженных данных через Service
  Worker; операции, сделанные офлайн, ставятся в очередь (IndexedDB) и
  отправляются при восстановлении сети.
- Логирование на backend (структурированные логи, ротация файлов).
