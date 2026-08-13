# Backend заявок

Backend принимает заявки с формы сайта и отправляет их в Telegram и email.

## Файлы

- `server.js` — обработчик заявок.
- `.env.example` — шаблон переменных окружения.
- `.env` — реальный файл секретов на сервере. Не публиковать.
- `package.json` — зависимости и команды запуска.

## Настройка

1. Скопировать `.env.example` в `.env`.
2. Заполнить:

```env
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
EMAIL_TO=irinavantukh@mail.ru
```

3. Для email через SMTP заполнить:

```env
SMTP_HOST=
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

Если SMTP не заполнен, email-отправка будет пропущена. Telegram будет работать, если заполнены bot token и chat_id.

## Локальный запуск

```bash
npm install
npm start
```

Проверка:

```bash
curl http://127.0.0.1:3000/health
```

## Важно

`TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID` и SMTP-пароли нельзя размещать в `public/`, `index.html` или `app.js`.

