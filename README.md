# Mini CRM (Telegram Mini App)

Лёгкая CRM-база клиентов для 2 менеджеров. Открывается через Telegram-бота как Mini App.

## Стек
Next.js 14 (App Router) · Prisma · Postgres · Telegram WebApp SDK

## Функционал
- Список клиентов с поиском и фильтром по статусу
- Карточка клиента: контакты (телефон, email, IG, TG, сайт), сумма сделки, заметки
- 4 статуса воронки: Новый / В работе / Закрыт / Отказ
- Звонок по тапу на телефон (`tel:...`)
- Авторизация через Telegram (whitelist по tg id)

## Установка
```bash
cd ~/mini-crm
npm install
cp .env.example .env       # вписать DATABASE_URL
npx prisma db push
npm run dev                # http://localhost:3001
```

При `DEV_BYPASS_AUTH=1` авторизация отключена — можно тестить в обычном браузере.

## Подключение к Telegram
1. Создай бота через [@BotFather](https://t.me/BotFather) → получи `TELEGRAM_BOT_TOKEN`.
2. У бота: `/newapp` → задай URL (твой HTTPS-домен с этим приложением).
3. В `.env` укажи `TELEGRAM_BOT_TOKEN` и `ALLOWED_TG_IDS=123456789,987654321` (id менеджеров, узнать через [@userinfobot](https://t.me/userinfobot)).
4. Убери `DEV_BYPASS_AUTH=1`.
5. Деплой на сервер с HTTPS (Telegram требует HTTPS для Mini Apps).

## Postgres локально
```bash
brew install postgresql@16 && brew services start postgresql@16
createdb mini_crm
```
