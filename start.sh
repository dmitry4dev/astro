#!/bin/bash

# Скрипт для быстрого запуска астрологического движка

echo "🪐 Запуск астрологического движка..."

# Проверяем наличие Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен. Установите Docker и попробуйте снова."
    exit 1
fi

if ! command -v docker compose &> /dev/null; then
    echo "❌ Docker Compose не установлен. Установите Docker Compose и попробуйте снова."
    exit 1
fi

# Останавливаем существующие контейнеры
echo "🛑 Остановка существующих контейнеров..."
docker compose down

# Собираем и запускаем контейнеры
echo "🔨 Сборка и запуск контейнеров..."
docker compose up --build -d

# Ждем запуска сервисов
echo "⏳ Ожидание запуска сервисов..."
sleep 10

# Проверяем статус
echo "📊 Проверка статуса сервисов..."
docker compose ps

echo ""
echo "🎉 Астрологический движок запущен!"
echo ""
echo "📱 Доступные URL:"
echo "   • Фронтенд: http://localhost:3000"
echo "   • API: http://localhost:8000"
echo "   • API Docs: http://localhost:8000/docs"
echo "   • Полное приложение: http://localhost:80"
echo ""
echo "📋 Полезные команды:"
echo "   • Просмотр логов: docker compose logs -f"
echo "   • Остановка: docker compose down"
echo "   • Перезапуск: docker compose restart"
echo ""
echo "🔍 Для тестирования API запустите:"
echo "   python backend/test_api.py"
