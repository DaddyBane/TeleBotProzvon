# 🤖 Русский Telegram Бот - Локальный Запуск

## 📋 Описание
Telegram бот для генерации российских баз данных телефонов и обработки файлов с имитацией дозвона.

### ⚡ Возможности:
- **База данных**: Генерация реалистичных российских домашних номеров по городам (2000-5000 записей)
- **Дозвон**: Обработка Excel/CSV файлов с добавлением статусов ДЗВ/НЕДЗВ
- **Авторизация**: Контроль доступа по Telegram User ID
- **Русский интерфейс**: Полная локализация

## 🚀 Быстрая установка

### 1. Клонирование проекта
```bash
git clone https://github.com/ваш-репозиторий/russian-phone-bot.git
cd russian-phone-bot
```

### 2. Установка зависимостей
```bash
npm install
```

### 3. Настройка окружения
Создайте файл `.env`:
```env
DATABASE_URL=postgresql://username:password@localhost:5432/russian_bot_db
TELEGRAM_BOT_TOKEN=YOUR_BOT_TOKEN_HERE
NODE_ENV=development
```

### 4. Настройка PostgreSQL
```bash
# Создайте базу данных
createdb russian_bot_db

# Примените миграции (если есть)
npm run db:push
```

### 5. Добавьте разрешенные Telegram ID
Откройте `src/utils/auth.ts` и добавьте ваши ID:
```javascript
const ALLOWED_TELEGRAM_IDS = new Set([
  123456789, // Ваш Telegram User ID
  // Добавьте другие ID здесь
]);
```

**Как узнать свой ID:**
1. Найдите @userinfobot в Telegram
2. Отправьте ему сообщение
3. Скопируйте ваш User ID

### 6. Запуск
```bash
npm run dev
```

## 📁 Структура проекта
```
src/
├── mastra/
│   ├── index.ts              # Основная конфигурация Mastra
│   ├── storage.ts            # Настройки PostgreSQL
│   └── inngest.ts           # Конфигурация Inngest
├── triggers/
│   └── telegramTriggers.ts  # Telegram webhook обработчик
├── utils/
│   ├── auth.ts              # Система авторизации
│   ├── stateManager.ts      # Управление состояниями пользователей
│   ├── russianDataGenerator.ts # Генератор российских данных
│   ├── excelGenerator.ts    # Работа с Excel/CSV
│   └── telegram.ts          # API Telegram
└── telegramBot.ts           # Основная логика бота
```

## ⚙️ Настройка Telegram бота

### 1. Создание бота
1. Найдите @BotFather в Telegram
2. Отправьте команду `/newbot`
3. Введите имя и username бота
4. Скопируйте токен в `.env`

### 2. Настройка webhook (для продакшена)
```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://ваш-домен.com/api/telegram/webhook"}'
```

## 🛠️ Команды разработки
```bash
npm run dev        # Запуск в режиме разработки
npm run build      # Сборка проекта
npm run start      # Запуск продакшен версии
npm run db:push    # Применение изменений схемы БД
```

## 📊 Использование бота
1. Запустите `/start` в боте
2. Выберите "📊 База данных" для генерации
3. Выберите "☎️ Дозвон" для обработки файлов

## 🐛 Решение проблем

### Порты заняты
```bash
# Найти процессы на портах
lsof -i :5000
lsof -i :3000

# Остановить процессы
kill -9 <PID>
```

### База данных не подключается
- Проверьте DATABASE_URL в `.env`
- Убедитесь что PostgreSQL запущен
- Проверьте права доступа к БД

### Ошибки Telegram API
- Проверьте TELEGRAM_BOT_TOKEN
- Убедитесь что webhook настроен правильно
- Проверьте логи в консоли

## 📝 Логи
Все действия логируются с эмодзи:
- 🔧 Выполнение инструментов
- 📝 Обработка сообщений
- ✅ Успешные операции
- ❌ Ошибки

## 🔐 Безопасность
- Все секретные ключи в переменных окружения
- Авторизация только для разрешенных пользователей
- Логирование всех действий
- Ограничение размера файлов (20MB)