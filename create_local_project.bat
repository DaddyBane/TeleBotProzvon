@echo off
echo 🤖 Создание локального проекта Russian Telegram Bot...

REM Создание структуры папок
echo 📁 Создание структуры папок...
if not exist "src\mastra" mkdir src\mastra
if not exist "src\triggers" mkdir src\triggers
if not exist "src\utils" mkdir src\utils

REM Копирование package.json
echo 📦 Настройка package.json...
copy package_local.json package.json

REM Создание .env файла
echo ⚙️ Создание .env из шаблона...
if not exist ".env" (
    copy .env.example .env
    echo ✅ Создан .env файл. Отредактируйте его перед запуском!
) else (
    echo ⚠️  .env уже существует, пропускаем...
)

REM Установка зависимостей
echo 📥 Установка зависимостей...
npm install

echo.
echo ✅ Проект создан успешно!
echo.
echo 🔧 Следующие шаги:
echo 1. Отредактируйте .env файл с вашими настройками
echo 2. Добавьте ваш Telegram User ID в src\utils\auth.ts
echo 3. Создайте PostgreSQL базу данных
echo 4. Запустите: npm run dev
echo.
echo 📖 Подробные инструкции в README_LOCAL_SETUP.md
pause