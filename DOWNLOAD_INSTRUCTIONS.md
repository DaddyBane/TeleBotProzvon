# 📥 Инструкции по скачиванию проекта

## 🎯 Что нужно скачать

### 📋 **Основные файлы проекта:**

1. **📄 Конфигурационные файлы:**
   - `package_local.json` → переименуйте в `package.json`
   - `.env.example` → скопируйте в `.env` и заполните
   - `README_LOCAL_SETUP.md`
   - `create_local_project.sh` (для Linux/Mac)
   - `create_local_project.bat` (для Windows)

2. **🗂️ Исходный код (папка src/):**
   ```
   src/
   ├── mastra/
   │   ├── index.ts
   │   ├── inngest/
   │   │   ├── index.ts
   │   │   └── client.ts
   │   └── storage/
   │       └── index.ts
   ├── triggers/
   │   └── telegramTriggers.ts
   ├── utils/
   │   ├── auth.ts
   │   ├── excelGenerator.ts
   │   ├── russianDataGenerator.ts
   │   ├── stateManager.ts
   │   └── telegram.ts
   ├── telegramBot.ts
   └── global.d.ts
   ```

## 🚀 Быстрый старт

### Для Linux/Mac:
```bash
# 1. Создайте папку проекта
mkdir russian-telegram-bot
cd russian-telegram-bot

# 2. Скопируйте все файлы из Replit в эту папку
# (скачайте вручную или используйте git clone если есть репозиторий)

# 3. Запустите скрипт установки
chmod +x create_local_project.sh
./create_local_project.sh
```

### Для Windows:
```cmd
# 1. Создайте папку проекта
mkdir russian-telegram-bot
cd russian-telegram-bot

# 2. Скопируйте все файлы из Replit в эту папку

# 3. Запустите скрипт установки
create_local_project.bat
```

## 📁 Ручное скачивание файлов

Если скрипты не работают, создайте файлы вручную:

### 1. Создайте структуру папок:
```
russian-telegram-bot/
├── src/
│   ├── mastra/
│   │   ├── inngest/
│   │   └── storage/
│   ├── triggers/
│   └── utils/
└── (корневые файлы)
```

### 2. Скопируйте содержимое каждого файла из Replit

### 3. Установите зависимости:
```bash
npm install
```

### 4. Настройте окружение:
```bash
cp .env.example .env
# Отредактируйте .env файл
```

## ⚙️ Настройка перед запуском

### 1. **Настройте базу данных (.env):**
```env
DATABASE_URL=postgresql://username:password@localhost:5432/russian_bot_db
TELEGRAM_BOT_TOKEN=ваш_токен_бота
```

### 2. **Добавьте ваш Telegram ID (src/utils/auth.ts):**
```javascript
const ALLOWED_TELEGRAM_IDS = new Set([
  123456789, // Ваш Telegram User ID
]);
```

### 3. **Создайте базу данных:**
```bash
createdb russian_bot_db
```

### 4. **Запустите проект:**
```bash
npm run dev
```

## 🐛 Проблемы и решения

**Q: Где взять Telegram Bot Token?**
A: У @BotFather в Telegram → /newbot

**Q: Как узнать мой Telegram User ID?**
A: У @userinfobot в Telegram → отправьте любое сообщение

**Q: База данных не подключается**
A: Проверьте PostgreSQL и DATABASE_URL в .env

**Q: Порт 5000 занят**
A: Измените порт в src/mastra/index.ts или остановите другое приложение

## 📞 Использование бота

После запуска:
1. Найдите вашего бота в Telegram
2. Отправьте `/start`
3. Используйте кнопки:
   - 📊 **База данных** → генерация российских номеров
   - ☎️ **Дозвон** → обработка ваших файлов

## 🎉 Готово!

Бот должен работать локально и отвечать в Telegram! 🤖