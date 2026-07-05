# 🚗 Car Chemistry Inventory

Веб-приложение для персонального учёта склада автохимии для ухода за
автомобилем (шампуни, полироли, воски, очистители и т.д.). Работает с
разных устройств (ПК и телефон) через сервер в локальной сети или в
интернете.

## Возможности

- Учёт товаров: название, объём/остаток, категория, бренд, цена, фото,
  сроки годности.
- Учёт расхода и пополнения с полной историей операций по каждому товару.
- Автоматические уведомления о низком остатке и истекающем/истёкшем сроке
  годности (фоновая проверка раз в сутки).
- Всплывающее уведомление о заканчивающихся товарах при входе в аккаунт.
- Статистика: общая сводка, расход по периодам, топ используемых средств,
  структура склада по категориям.
- Несколько учётных записей (роли `admin` / `user`) с полной изоляцией
  данных между пользователями — каждый видит только свои товары.
  Категории и бренды — общий справочник для всех.
- PWA — возможность установки на телефон как приложение.

## Технологический стек

**Backend:** Python 3.12, FastAPI, SQLModel (SQLAlchemy 2.0 + Pydantic v2)
поверх SQLite, JWT-аутентификация (access + refresh), APScheduler для
фоновых проверок.

**Frontend:** React 19 + TypeScript + Vite, Tailwind CSS v4, компоненты в
стиле shadcn/ui (Radix UI), TanStack Query, React Router v7, Recharts,
`vite-plugin-pwa`.

**Инфраструктура:** Docker Compose (backend, frontend/nginx, Caddy reverse
proxy).

## Быстрый старт (локально)

### Backend

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Swagger UI — `http://localhost:8000/docs`, health-check — `GET /health`.
Первый администратор создаётся автоматически при первом старте (логин и
пароль — из `.env`, по умолчанию `admin` / `admin123`).

### Frontend

```bash
cd frontend
npm install
npm run dev       # dev-сервер на :5173
```

Создайте `frontend/.env` на основе `frontend/.env.example` и укажите
`VITE_API_BASE_URL` (например, `http://localhost:8000/api/v1`).

## Запуск через Docker Compose

```bash
cp .env.example .env    # заполнить DOMAIN, JWT_SECRET, пароль админа
docker compose up -d --build
```

Подробности деплоя на сервер, процедура бэкапа/восстановления — в
[`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

## Документация

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — архитектура, стек,
  структура проекта.
- [`docs/DATA_MODEL.md`](docs/DATA_MODEL.md) — схема таблиц БД, связи.
- [`docs/API.md`](docs/API.md) — спецификация REST-эндпоинтов.
- [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) — деплой на сервер.
- [`docs/ROADMAP.md`](docs/ROADMAP.md) — поэтапный план разработки.
- [`docs/FEATURE_IDEAS.md`](docs/FEATURE_IDEAS.md) — бэклог идей развития.
- [`KODA.md`](KODA.md) — расширенный контекст проекта для AI-ассистентов.

## Структура репозитория

```
.
├── backend/            # FastAPI-приложение
├── frontend/            # React SPA
├── docker-compose.yml    # backend + frontend + caddy
├── Caddyfile             # reverse proxy
├── .env.example           # шаблон переменных окружения
└── docs/                  # проектная документация
```

## Лицензия

Проект для личного использования, публичной лицензии не предусмотрено.
