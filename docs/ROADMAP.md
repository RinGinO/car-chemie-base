# План разработки

## Этап 0. Подготовка окружения
- Инициализация репозитория, структуры `backend/` и `frontend/`.
- Настройка Docker Compose (backend, frontend, caddy) + `.env`.
- Базовый CI (lint + build) — опционально.

## Этап 1. Backend: фундамент
- FastAPI-приложение, конфиг, подключение SQLite через SQLModel.
- Alembic: базовая миграция всех таблиц.
- Модели: users, categories, brands, products, stock_operations, notifications.
- Аутентификация: регистрация первого admin при старте, login/refresh/logout,
  JWT, зависимость `get_current_user` / `require_role`.

## Этап 2. Backend: основная функциональность
- CRUD для categories/brands/products (+ загрузка фото).
- Эндпоинты stock_operations с пересчётом остатка.
- Сервис уведомлений (low_stock при операции, expiry-check в APScheduler).
- Эндпоинты stats (overview, consumption, top-used, by-category).

## Этап 3. Frontend: фундамент
- Инициализация Vite + React + TS + Tailwind + shadcn/ui.
- Роутинг, layout (боковое меню на десктопе / нижняя навигация на мобильном).
- Настройка TanStack Query, api-клиента, обработки токенов (авто-refresh).
- Страница логина, защищённые роуты, разграничение по ролям.

## Этап 4. Frontend: основные экраны
- ProductsPage: грид/список карточек, фильтры, поиск, сортировка.
- ProductDetailsPage: карточка товара, история операций, форма
  прихода/расхода/корректировки.
- DashboardPage: краткая сводка + последние уведомления.
- NotificationsPage.
- StatsPage: графики (Recharts) по расходу, топ-средствам, категориям.
- UsersPage (admin): управление пользователями.

## Этап 5. PWA и офлайн
- Манифест, service worker (vite-plugin-pwa), кэширование статики и
  последних GET-запросов.
- Очередь офлайн-операций (IndexedDB) с синхронизацией при восстановлении сети.

## Этап 6. Деплой и эксплуатация
- Caddyfile с автоматическим HTTPS (домен/поддомен).
- Volumes для sqlite-файла и uploads, бэкап-скрипт (cron внутри контейнера
  или на хосте).
- Финальное тестирование с телефона и ПК одновременно.

## Этап 7 (опционально, после MVP)
- Экспорт отчётов в Excel/PDF.
- Мультиязычность.
- Штрихкоды/QR для быстрого поиска товара.
