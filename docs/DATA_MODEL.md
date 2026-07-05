# Модель данных

## Таблицы (SQLite через SQLModel)

### users
| Поле          | Тип       | Описание                          |
|---------------|-----------|-------------------------------------|
| id            | INTEGER PK|                                      |
| username      | TEXT UNIQUE |                                    |
| password_hash | TEXT      | bcrypt-хэш                          |
| role          | TEXT      | `admin` \| `user`                   |
| is_active     | BOOLEAN   | блокировка учётной записи           |
| created_at    | DATETIME  |                                      |

### categories
| Поле  | Тип        | Описание                  |
|-------|------------|----------------------------|
| id    | INTEGER PK |                            |
| name  | TEXT UNIQUE| Шампуни, Полироли, Воски…  |

### brands
| Поле | Тип         | Описание |
|------|-------------|----------|
| id   | INTEGER PK  |          |
| name | TEXT UNIQUE |          |

### products
| Поле              | Тип        | Описание                                 |
|-------------------|------------|---------------------------------------------|
| id                | INTEGER PK |                                              |
| name              | TEXT       | название товара                             |
| category_id       | FK categories |                                           |
| brand_id          | FK brands  |                                              |
| total_volume_ml   | FLOAT      | номинальный объём/объём при последней закупке|
| current_volume_ml | FLOAT      | текущий остаток                             |
| unit              | TEXT       | `ml` \| `g` \| `pcs` (для гибкости)          |
| price             | DECIMAL    | цена (последней покупки)                    |
| photo_path        | TEXT NULL  | путь к файлу в /data/uploads                 |
| purchase_date     | DATE NULL  |                                              |
| expiry_date       | DATE NULL  |                                              |
| low_stock_threshold | FLOAT   | % или абсолютное значение для уведомления    |
| created_at        | DATETIME   |                                              |
| updated_at        | DATETIME   |                                              |
| created_by        | FK users   | кто добавил                                  |

### stock_operations (история)
| Поле         | Тип        | Описание                                     |
|--------------|------------|-----------------------------------------------|
| id           | INTEGER PK |                                                |
| product_id   | FK products|                                                |
| user_id      | FK users   | кто выполнил операцию                          |
| type         | TEXT       | `income` (приход) \| `usage` (расход) \| `adjustment` (коррекция инвентаризации) |
| amount_ml    | FLOAT      | величина изменения (+/-)                       |
| comment      | TEXT NULL  |                                                |
| created_at   | DATETIME   |                                                |

### notifications
| Поле        | Тип        | Описание                                  |
|-------------|------------|----------------------------------------------|
| id          | INTEGER PK |                                              |
| product_id  | FK products|                                              |
| type        | TEXT       | `low_stock` \| `expiring_soon` \| `expired`  |
| message     | TEXT       |                                              |
| is_read     | BOOLEAN    |                                              |
| created_at  | DATETIME   |                                              |

## Связи
- `products.category_id` → `categories.id` (many-to-one)
- `products.brand_id` → `brands.id` (many-to-one)
- `stock_operations.product_id` → `products.id` (one-to-many)
- `notifications.product_id` → `products.id` (one-to-many)

## Логика пересчёта остатка
- `current_volume_ml` не редактируется напрямую пользователем в общем случае —
  изменяется только через создание `stock_operations` (income/usage/adjustment),
  чтобы гарантировать целостность истории.
- Триггер на уровне сервиса: после вставки операции — обновление
  `products.current_volume_ml` и генерация уведомления, если остаток
  опустился ниже `low_stock_threshold`.
- Фоновая задача (APScheduler, раз в сутки) проверяет `expiry_date` по всем
  товарам и создаёт уведомления `expiring_soon` (например, за 30 дней) и
  `expired`.
