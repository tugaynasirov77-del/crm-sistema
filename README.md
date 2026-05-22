# Mini CRM

Компактная CRM для обзвона салонов с AI-скорингом.

## Стек
Next.js 14 (App Router) · Prisma · Postgres · Claude API · WebRTC MediaRecorder

## Установка
```bash
cd ~/mini-crm
npm install
cp .env.example .env       # вписать DATABASE_URL и ANTHROPIC_API_KEY
npx prisma db push
npm run dev                # http://localhost:3001
```

## Postgres локально
```bash
brew install postgresql@16 && brew services start postgresql@16
createdb mini_crm
```

## Функционал
- **Салоны** — список, фильтры по рейтингу/числу мастеров, импорт CSV.
- **AI-поиск** — Claude ранжирует салоны (4+★, 4+ мастеров → высокий score).
- **Обзвон** — очередь, запись микрофона (WebRTC), 4 кнопки исхода (Закрыта/Перезвонить/Отказ/Не дозвонился).
- **История** — все звонки + проигрыватель записей.

## Формат CSV
```
name,phone,address,city,rating,mastersCount,category
"Салон Х","+7...","ул...","Москва",4.7,6,"красота"
```

## TODO
- Авторизация (NextAuth — 2 юзера).
- Реальная телефония: интеграция SIP-провайдера (сейчас запись только с микрофона браузера — менеджер говорит в гарнитуру параллельно с мобильным).
- Транскрипция записей (Whisper) + автозаметки от AI.
- Напоминания о callback'ах.
