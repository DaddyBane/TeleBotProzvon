#!/bin/bash

echo "🤖 Создание локального проекта Russian Telegram Bot..."

# Создание структуры папок
echo "📁 Создание структуры папок..."
mkdir -p src/mastra
mkdir -p src/triggers
mkdir -p src/utils

# Копирование package.json
echo "📦 Настройка package.json..."
cp package_local.json package.json

# Создание .env файла
echo "⚙️ Создание .env из шаблона..."
if [ ! -f .env ]; then
    cp .env.example .env
    echo "✅ Создан .env файл. Отредактируйте его перед запуском!"
else
    echo "⚠️  .env уже существует, пропускаем..."
fi

# Установка зависимостей
echo "📥 Установка зависимостей..."
npm install

echo ""
echo "✅ Проект создан успешно!"
echo ""
echo "🔧 Следующие шаги:"
echo "1. Отредактируйте .env файл с вашими настройками"
echo "2. Добавьте ваш Telegram User ID в src/utils/auth.ts"
echo "3. Создайте PostgreSQL базу данных"
echo "4. Запустите: npm run dev"
echo ""
echo "📖 Подробные инструкции в README_LOCAL_SETUP.md"