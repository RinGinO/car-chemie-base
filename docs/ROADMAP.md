# План разработки

Статус актуализирован по факту реализации. Основной функционал (этапы
0-4) полностью готов и находится в продакшене. Разделы ниже отмечены
статусами: ✅ готово, 🟡 частично, ⬜ не начато.

## Этап 0. Подготовка окружения ✅

- Инициализация репозитория, структуры `backend/` и `frontend/`.
- Настройка Docker Compose (backend, frontend, caddy) + `.env`.
- Код опубликован на GitHub (`RinGinO/car-chemie-base`, ветка `main`).
- ⬜ Базовый CI (lint + build) — не настроен, опционально.

## Этап 1. Backend: фундамент ✅

- FastAPI-приложение, конфиг, подключение SQLite через SQLModel.
- Модели: users, categories, brands, products, stock_operations, notifications.
- Аутентификация: регистрация первого admin при старте, login/refresh/logout,
  JWT, зависимость `get_current_user` / `require_role`.
- 🟡 Alembic подключён, но миграций пока нет — таблицы создаются через
  `SQLModel.metadata.create_all` при старте (см. `KODA.md`).

## Этап 2. Backend: основная функциональность ✅

- CRUD для categories/brands/products (+ загрузка фото).
- Эндпоинты stock_operations с пересчётом остатка.
- Сервис уведомлений (low_stock при операции, expiry-check в APScheduler).
- Эндпоинты stats (overview, consumption, top-used, by-category).

## Этап 3. Frontend: фундамент ✅

- Инициализация Vite + React + TS + Tailwind v4 + shadcn/ui.
- Роутинг (React Router v7), layout (`AppLayout`), защищённые роуты
  (`ProtectedRoute`, `adminOnly`).
- Настройка TanStack Query, api-клиента (`lib/api.ts`), авто-refresh JWT.
- Страница логина, разграничение по ролям admin/user.

## Этап 4. Frontend: основные экраны ✅

- ProductsPage: грид карточек, фильтры, поиск, сортировка, быстрое
  списание с карточки, StockGauge-индикатор остатка.
- ProductDetailsPage: карточка товара, история операций, форма
  прихода/расхода/корректировки, drag-and-drop загрузка фото.
- DashboardPage: hero-сводка + LowStockLoginNotice при входе.
- NotificationsPage, StatsPage (графики Recharts), UsersPage (admin).
- Дополнительно реализовано сверх исходного плана: настраиваемый
  акцентный цвет темы (4 варианта), индустриальный редизайн UI.

## Этап 5. PWA и офлайн 🟡

- ✅ Манифест, service worker (`vite-plugin-pwa`), кэширование статики.
- ⬜ Очередь офлайн-операций (IndexedDB) с синхронизацией при
  восстановлении сети — не реализована; операции без сети сейчас
  просто завершаются ошибкой.
- ⚠️ Офлайн-кэш PWA работает только по HTTPS/на домене — при текущем
  деплое по IP (см. этап 6) не активен.

## Этап 6. Деплой и эксплуатация 🟡

- ✅ Docker Compose (backend, frontend, caddy), volumes для sqlite-файла
  и uploads, инструкция по бэкапу/восстановлению (`docs/DEPLOYMENT.md`).
- ✅ Сайт развёрнут и доступен по IP-адресу через HTTP.
- ⬜ Caddy с автоматическим HTTPS — не настроен, требует доменного имени
  (Let's Encrypt не выдаёт сертификаты на голый IP). Появится по мере
  подключения домена — достаточно поменять `DOMAIN` в `.env`.
- ⬜ Автоматизированный бэкап (cron) — процедура задокументирована, но
  не поставлена на расписание.

## Этап 7 (опционально, после MVP) ⬜

Идеи не начаты, перенесены в расширенный бэклог `docs/FEATURE_IDEAS.md`
(30 пунктов, 3 уже реализованы — см. UX-мелочи 18-20 в файле):

- Экспорт отчётов в Excel/PDF/CSV.
- Штрихкоды/QR для быстрого поиска и списания товара.
- Уведомления в Telegram, прогноз даты окончания товара и другие идеи —
  полный список в `docs/FEATURE_IDEAS.md`.
