# Деплой на удалённый сервер

## Требования

- Docker и Docker Compose установлены на сервере.
- Доступ к серверу по IP (в нашем случае `62.182.199.197`), домен не требуется.

> **Важно про HTTPS.** Caddy умеет автоматически получать бесплатный
> HTTPS-сертификат (Let's Encrypt), но только для доменного имени — для
> голого IP-адреса такой сертификат выпустить нельзя (это ограничение
> самого Let's Encrypt, а не Caddy). Поэтому при работе по IP сайт будет
> доступен по обычному **HTTP** (`http://62.182.199.197`).
>
> Из-за этого не будет работать offline-кэширование PWA (service worker
> требует HTTPS или `localhost`) — само приложение и API при этом
> работают полностью нормально, просто без офлайн-режима и без
> установки "как приложение" на телефон. Если позже появится
> домен/поддомен — достаточно поменять `DOMAIN` в `.env` и перезапустить
> `docker compose up -d`, Caddy сам подключит HTTPS.

## Шаги

1. Скопировать проект на сервер (git clone / scp).

2. Создать `.env` в корне проекта на основе примера:

   ```bash
   cp .env.example .env
   ```

   Отредактировать:
   - `DOMAIN=62.182.199.197` (уже указано в примере).
   - `JWT_SECRET` — длинная случайная строка (например: `openssl rand -hex 32`).
   - `FIRST_ADMIN_USERNAME` / `FIRST_ADMIN_PASSWORD` — учётные данные
     первого администратора (создаётся автоматически при первом старте).

3. Собрать и запустить:

   ```bash
   docker compose up -d --build
   ```

4. Проверить статус:

   ```bash
   docker compose ps
   docker compose logs -f caddy
   ```

5. Убедиться, что порт 80 открыт в файрволе сервера (если используется
   `ufw`/`iptables`/облачный firewall):

   ```bash
   sudo ufw allow 80/tcp
   ```

6. Открыть `http://62.182.199.197` — должна открыться страница логина.

## Обновление после изменений в коде

```bash
git pull
docker compose up -d --build
```

## Резервное копирование

Данные (SQLite-файл + загруженные фото) хранятся в volume `backend_data`
(смонтирован в `/app/data` внутри контейнера backend).

Разовый бэкап:

```bash
docker compose exec backend tar czf - -C /app/data . > backup_$(date +%Y%m%d).tar.gz
```

Восстановление:

```bash
docker compose down
docker run --rm -v car-chemie-base_backend_data:/app/data -v $(pwd):/backup \
  alpine sh -c "cd /app/data && tar xzf /backup/backup_YYYYMMDD.tar.gz"
docker compose up -d
```

Рекомендуется настроить cron на хосте для регулярного вызова бэкап-команды.

## Полезные команды

```bash
# Логи конкретного сервиса
docker compose logs -f backend

# Перезапуск одного сервиса
docker compose restart backend

# Зайти внутрь контейнера backend
docker compose exec backend bash

# Полная остановка
docker compose down
```
