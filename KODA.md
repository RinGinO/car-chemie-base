# KODA.md

Инструкционный контекст для работы с проектом. Проект — это программное
обеспечение (веб-приложение) с чёткой архитектурой backend/frontend.

## Обзор проекта

**Car Chemistry Inventory** — веб-приложение для персонального учёта
склада автохимии для ухода за автомобилем (шампуни, полироли, воски,
очистители и т.д.). Разрабатывается для использования одним человеком с
доступом с разных устройств (ПК и телефон) через сервер в локальной сети
или в интернете.

Ключевые особенности:
- Учёт товаров: название, объём/остаток, категория, бренд, цена, фото,
  сроки годности.
- Учёт расхода (списание) и приход (пополнение), полная история операций
  по каждому товару.
- Автоматические уведомления о низком остатке и истекающем/истёкшем сроке
  годности (фоновая проверка раз в сутки).
- Статистика: общая сводка, расход по периодам, топ используемых средств,
  структура склада по категориям.
- Несколько учётных записей (роли `admin` / `user`), полная изоляция
  данных между пользователями — **каждый пользователь видит только свои
  товары**, категории и бренды при этом общие для всех.
- PWA: возможность установки на телефон (полноценно работает только по
  HTTPS/на домене; при развёртывании по голому IP офлайн-кэш не работает).

### Технологический стек

**Backend** (`backend/`):
- Python 3.12, FastAPI
- SQLModel (SQLAlchemy 2.0 + Pydantic v2) поверх SQLite (файл на диске,
  без отдельного сервера БД)
- Alembic — для миграций (папка `backend/alembic/`, пока не содержит
  версий — таблицы создаются автоматически при старте через
  `SQLModel.metadata.create_all`)
- JWT-аутентификация (access + refresh) через `python-jose`, пароли —
  `passlib[bcrypt]`
- APScheduler — фоновая задача проверки уведомлений (раз в 24 часа)
- Загруженные фото хранятся в файловой системе (`backend/data/uploads`),
  в БД — только путь

**Frontend** (`frontend/`):
- React 19 + TypeScript + Vite
- Tailwind CSS v4 (CSS-first конфигурация, без `tailwind.config.js`) +
  компоненты в стиле shadcn/ui (Radix UI примитивы + `class-variance-authority`)
- TanStack Query — работа с API/кэширование
- React Router v7 — роутинг
- Recharts — графики статистики
- `vite-plugin-pwa` — PWA-манифест и service worker
- Alias `@/*` → `frontend/src/*`

**Инфраструктура:**
- Docker Compose: сервисы `backend`, `frontend` (статика через nginx),
  `caddy` (reverse proxy)
- Caddy настроен на работу **по HTTP с IP-адресом** (сейчас `62.182.199.197`,
  задаётся через `DOMAIN` в `.env`) — автоматический HTTPS через Let's
  Encrypt возможен только при смене на доменное имя
- Данные персистентны через Docker volume `backend_data`
  (SQLite-файл + uploads)

## Структура репозитория (верхний уровень)

```
.
├── backend/            # FastAPI-приложение
│   ├── app/
│   │   ├── main.py             # точка входа, регистрация роутеров
│   │   ├── core/                # конфиг, security (JWT/bcrypt), scheduler
│   │   ├── db/                   # engine, init_db (создание таблиц + первого admin)
│   │   ├── models/               # SQLModel-модели (User, Product, Category, Brand,
│   │   │                          #   StockOperation, Notification)
│   │   ├── schemas/               # Pydantic DTO для запросов/ответов
│   │   ├── api/routers/            # auth, users, categories, products,
│   │   │                            #   stock_operations, notifications, stats
│   │   └── services/               # бизнес-логика (stock.py, notifications.py)
│   ├── alembic/                    # миграции (versions/ пока пуста)
│   ├── data/                       # sqlite-файл + uploads (не в git)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/            # React SPA
│   ├── src/
│   │   ├── app/                    # AuthContext, ThemeContext
│   │   ├── components/             # layout/, products/, ui/ (shadcn-style)
│   │   ├── entities/                # типизированные API-клиенты по сущностям
│   │   ├── pages/                   # страницы (Dashboard, Products, ProductDetails,
│   │   │                            #   Notifications, Stats, Users, Login)
│   │   ├── lib/                     # api.ts (axios + auto-refresh), utils.ts
│   │   └── main.tsx / App.tsx
│   ├── vite.config.ts               # алиасы, tailwindcss, PWA-плагин
│   ├── nginx.conf                   # конфиг для продакшен-контейнера
│   └── Dockerfile
├── docker-compose.yml    # backend + frontend + caddy
├── Caddyfile             # reverse proxy: /api/v1/*, /uploads/* -> backend; остальное -> frontend
├── .env.example           # шаблон переменных окружения (DOMAIN, JWT_SECRET, первый админ)
└── docs/                  # проектная документация (см. ниже)
```

### Документация в `docs/`
- `ARCHITECTURE.md` — полное описание архитектуры, стека, структуры проекта
- `DATA_MODEL.md` — схема таблиц БД, связи, логика пересчёта остатков
- `API.md` — спецификация REST-эндпоинтов
- `DEPLOYMENT.md` — инструкция по деплою на сервер (сейчас — IP `62.182.199.197`, без домена, по HTTP)
- `ROADMAP.md` — поэтапный план разработки
- `FEATURE_IDEAS.md` — бэклог идей для будущего развития (ещё не реализовано)

## Сборка, запуск и тестирование

### Backend (локально)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
- Swagger UI: `http://localhost:8000/docs`
- Health-check: `GET /health`
- Первый администратор создаётся автоматически при первом старте
  (логин/пароль берутся из `.env`: `FIRST_ADMIN_USERNAME`/`FIRST_ADMIN_PASSWORD`,
  по умолчанию `admin`/`admin123`)
- Проверка импортов/неиспользуемых переменных: `python -m pyflakes app/`
- TODO: автоматические тесты (pytest) пока не настроены — добавить при
  необходимости регресс-тестирования (`backend/requirements.txt` не
  содержит pytest).

### Frontend (локально)
```bash
cd frontend
npm install
npm run dev       # dev-сервер на :5173
npm run build     # tsc -b && vite build — проверка типов + продакшен-сборка
npm run lint      # oxlint
npm run preview   # локальный просмотр production-сборки
```
- Переменная `VITE_API_BASE_URL` (файл `.env` в `frontend/`) указывает на
  backend, например `http://localhost:8000/api/v1`.

### Полный стек через Docker Compose
```bash
cp .env.example .env    # заполнить DOMAIN, JWT_SECRET, пароль админа
docker compose up -d --build
```
Подробности и процедура бэкапа/восстановления — в `docs/DEPLOYMENT.md`.

## Правила разработки и соглашения

### Backend
- Все Python-модели/схемы аннотируются с `Optional[X]` из `typing`
  вместо синтаксиса `X | None` — для совместимости с Python 3.9,
  используемым локально при разработке (хотя в Docker используется
  Python 3.12). При добавлении нового кода придерживаться того же стиля.
- Роутеры организованы по одной сущности на файл в `app/api/routers/`,
  подключаются в `app/main.py` с общим префиксом `settings.api_prefix`
  (`/api/v1`).
- Бизнес-логика (пересчёт остатков, генерация уведомлений) вынесена в
  `app/services/`, а не в роутеры.
- **Множественная изоляция данных по пользователю**: товары,
  операции по остаткам, уведомления и статистика фильтруются по
  `Product.created_by == current_user.id`. При добавлении новых
  эндпоинтов, связанных с товарами, обязательно учитывать эту
  изоляцию (проверять владельца, иначе будет утечка чужих данных).
  Категории и бренды при этом — общий справочник для всех пользователей.
- Роли: `admin` (полный доступ + управление пользователями) и `user`
  (доступ только к своим товарам/операциям/статистике). Проверка роли —
  через зависимость `require_admin` в `app/api/deps.py`.
- Пароли — только через `hash_password`/`verify_password`
  (`app/core/security.py`), никогда не хранить в открытом виде.

### Frontend
- Алиас `@/` используется во всех импортах вместо относительных путей
  (`../../`).
- Компоненты уровня UI-кита (`components/ui/`) написаны в стиле
  shadcn/ui: `forwardRef`, `cva` для вариантов, `cn()` (`clsx` +
  `tailwind-merge`) для объединения классов.
- Работа с сервером — только через функции в `entities/*.ts` (типизированные
  обёртки над `api` из `lib/api.ts`), а не прямые вызовы `axios` в компонентах.
- `lib/api.ts` содержит автоматический refresh JWT-токена при 401 с
  очередью параллельных запросов — не дублировать эту логику в других
  местах.
- Роутинг и защита страниц — через `ProtectedRoute` (`adminOnly` проп для
  admin-only страниц).
- Tailwind v4: тема (светлая/тёмная) настраивается через CSS-переменные
  в `src/index.css`, а не через `tailwind.config.js` (его нет в проекте).

### Общее
- `.env` в корне репозитория — не коммитить (в `.gitignore`), содержит
  секреты (JWT_SECRET, пароль администратора). Пример — `.env.example`.
- При деплое — see `docs/DEPLOYMENT.md`: сервер сейчас настроен на работу
  по IP-адресу `62.182.199.197` без HTTPS (ограничение Let's Encrypt для
  IP-адресов), Caddyfile использует `http://{$DOMAIN}`.
