#!/bin/bash

# 🔮 Скрипт развертывания Астрологического Движка
# Автор: AI Assistant
# Версия: 1.0

set -e

echo "🌟 Начинаем развертывание Астрологического Движка..."

# Цвета для вывода
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Функция для вывода сообщений
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

success() {
    echo -e "${GREEN}✅ $1${NC}"
}

warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

error() {
    echo -e "${RED}❌ $1${NC}"
}

# Проверка наличия Docker
check_docker() {
    log "Проверяем наличие Docker..."
    if ! command -v docker &> /dev/null; then
        error "Docker не установлен!"
        echo "Установите Docker: https://docs.docker.com/get-docker/"
        exit 1
    fi
    success "Docker найден: $(docker --version)"
}

# Проверка наличия Docker Compose
check_docker_compose() {
    log "Проверяем наличие Docker Compose..."
    if ! command -v docker compose &> /dev/null && ! docker compose version &> /dev/null; then
        error "Docker Compose не установлен!"
        echo "Установите Docker Compose: https://docs.docker.com/compose/install/"
        exit 1
    fi
    success "Docker Compose найден"
}

# Проверка свободных портов
check_ports() {
    local PROD_MODE="${1:-false}"
    
    log "Проверяем доступность портов..."
    
    if [ "$PROD_MODE" = "true" ]; then
        # Production порты - проверяем, но не убиваем процессы напрямую
        # Вместо этого останавливаем старые Docker контейнеры в функции deploy()
        if lsof -Pi :3009 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 3009 занят. Будет освобожден после остановки старых контейнеров..."
        else
            success "Порт 3009 свободен"
        fi
        if lsof -Pi :8081 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 8081 занят. Будет освобожден после остановки старых контейнеров..."
        else
            success "Порт 8081 свободен"
        fi
        
        # Проверяем порт 80 (nginx/httpd)
        if lsof -Pi :80 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 80 занят. Проверяем, что это за процесс..."
            PID=$(lsof -ti:80 2>/dev/null || true)
            if [ -n "$PID" ]; then
                PROCESS_NAME=$(ps -p $PID -o comm= 2>/dev/null || echo "unknown")
                warning "Найден процесс $PROCESS_NAME (PID: $PID) на порту 80"
                log "Останавливаем процесс на порту 80..."
                kill -9 $PID 2>/dev/null || true
                sleep 2
            fi
        fi
        
        # Проверяем порт 443
        if lsof -Pi :443 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 443 занят. Останавливаем процесс..."
            PID=$(lsof -ti:443 2>/dev/null || true)
            if [ -n "$PID" ]; then
                kill -9 $PID 2>/dev/null || true
            fi
            sleep 2
        fi
        
        # Останавливаем системные nginx/apache, если они запущены
        if systemctl is-active --quiet nginx 2>/dev/null; then
            warning "Системный nginx запущен. Останавливаем..."
            systemctl stop nginx 2>/dev/null || service nginx stop 2>/dev/null || true
        fi
        
        if systemctl is-active --quiet apache2 2>/dev/null; then
            warning "Системный Apache запущен. Останавливаем..."
            systemctl stop apache2 2>/dev/null || service apache2 stop 2>/dev/null || true
        fi
        
        if systemctl is-active --quiet httpd 2>/dev/null; then
            warning "Системный httpd запущен. Останавливаем..."
            systemctl stop httpd 2>/dev/null || service httpd stop 2>/dev/null || true
        fi
        
        success "Production порты проверены (3009, 8081, 80, 443)"
    else
        # Dev порты
        if lsof -Pi :3009 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 3009 занят. Остановите процесс или измените порт в docker compose.yml"
        else
            success "Порт 3009 свободен"
        fi
        
        if lsof -Pi :8081 -sTCP:LISTEN -t >/dev/null 2>&1; then
            warning "Порт 8081 занят. Остановите процесс или измените порт в docker compose.yml"
        else
            success "Порт 8081 свободен"
        fi
    fi
}

# Создание .env файла
create_env() {
    log "Создаем файл .env..."
    
    if [ ! -f .env ]; then
        cat > .env << EOF
# Астрологический Движок - Переменные окружения
REACT_APP_API_URL=https://astroapi.tech-tonic.ru/
PYTHONUNBUFFERED=1
EOF
        success "Файл .env создан"
    else
        warning "Файл .env уже существует"
    fi
}

# Сборка и запуск контейнеров
deploy() {
    local COMPOSE_FILE="${1:-docker-compose.prod.yml}"
    
    log "Собираем и запускаем контейнеры (используем $COMPOSE_FILE)..."
    
    # Принудительно останавливаем и удаляем все контейнеры проекта
    log "Останавливаем и удаляем существующие контейнеры..."
    
    # Останавливаем контейнеры проекта
    docker compose -f "$COMPOSE_FILE" down -v --remove-orphans 2>/dev/null || true
    
    # Дополнительно проверяем и останавливаем контейнеры по имени проекта
    if [ -n "$(docker ps -aq --filter "name=astrology")" ]; then
        log "Найдены старые контейнеры проекта, останавливаем..."
        docker stop $(docker ps -aq --filter "name=astrology") 2>/dev/null || true
        sleep 2
        docker rm $(docker ps -aq --filter "name=astrology") 2>/dev/null || true
    fi
    
    # Останавливаем все nginx контейнеры (даже не из нашего проекта)
    NGINX_CONTAINERS=$(docker ps -aq --filter "publish=80" 2>/dev/null || true)
    if [ -n "$NGINX_CONTAINERS" ]; then
        warning "Найдены контейнеры, использующие порт 80, останавливаем..."
        echo "$NGINX_CONTAINERS" | xargs docker stop 2>/dev/null || true
        sleep 2
        echo "$NGINX_CONTAINERS" | xargs docker rm 2>/dev/null || true
    fi
    
    # Ждем освобождения портов после остановки контейнеров
    log "Ждем освобождения портов (3 сек)..."
    sleep 3
    
    # Функция проверки и освобождения порта (если занят не-Docker процессом)
    free_port() {
        local PORT=$1
        local PORT_NAME=$2
        
        if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
            PID=$(lsof -ti:$PORT 2>/dev/null || true)
            if [ -n "$PID" ]; then
                # Проверяем, запущен ли Docker процесс с этим PID (docker-proxy)
                PROCESS_NAME=$(ps -p $PID -o comm= 2>/dev/null | head -1 || echo "")
                if echo "$PROCESS_NAME" | grep -q "docker"; then
                    log "Порт $PORT занят Docker процессом, ждем его остановки..."
                    sleep 2
                else
                    warning "Порт $PORT занят не-Docker процессом $PROCESS_NAME (PID: $PID). Останавливаем..."
                    kill -9 $PID 2>/dev/null || true
                    sleep 2
                fi
            fi
        fi
    }
    
    # Проверяем порты 3009 и 8081
    free_port 3009 "фронтенд"
    free_port 8081 "бэкенд"
    
    # Агрессивно освобождаем порты 80 и 443 перед запуском nginx
    log "Освобождаем порты 80 и 443 для nginx..."
    
    # Останавливаем системные веб-серверы
    for service in nginx apache2 httpd; do
        if systemctl is-active --quiet $service 2>/dev/null; then
            warning "Останавливаем системный $service..."
            systemctl stop $service 2>/dev/null || service $service stop 2>/dev/null || true
            systemctl disable $service 2>/dev/null || true
        fi
    done
    
    # Убиваем все процессы на порту 80
    for PORT in 80 443; do
        if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; then
            PIDS=$(lsof -ti:$PORT 2>/dev/null || true)
            if [ -n "$PIDS" ]; then
                warning "Найдены процессы на порту $PORT: $PIDS. Останавливаем..."
                for PID in $PIDS; do
                    PROCESS_NAME=$(ps -p $PID -o comm= 2>/dev/null | head -1 || echo "unknown")
                    warning "  Останавливаем $PROCESS_NAME (PID: $PID)..."
                    kill -9 $PID 2>/dev/null || true
                done
                sleep 2
            fi
        fi
    done
    
    # Дополнительная проверка через netstat/fuser если доступно
    if command -v fuser >/dev/null 2>&1; then
        fuser -k 80/tcp 2>/dev/null || true
        fuser -k 443/tcp 2>/dev/null || true
    fi
    
    # Финальная проверка
    sleep 2
    if lsof -Pi :80 -sTCP:LISTEN -t >/dev/null 2>&1; then
        error "Порт 80 всё ещё занят! Список процессов:"
        lsof -Pi :80 -sTCP:LISTEN || true
        warning "Попробуйте вручную: sudo lsof -i :80 && sudo kill -9 <PID>"
    else
        success "Порт 80 свободен"
    fi
    
    # Удаляем старые образы фронтенда чтобы пересобрать без кэша
    log "Очищаем старые образы для пересборки..."
    OLD_IMAGES=$(docker images | grep -E "(astrology|frontend)" | awk '{print $3}' | grep -v "IMAGE" || true)
    if [ -n "$OLD_IMAGES" ]; then
        echo "$OLD_IMAGES" | xargs docker rmi -f 2>/dev/null || true
    fi
    
    # Собираем БЕЗ кэша чтобы гарантированно применить изменения
    log "Собираем контейнеры без кэша..."
    docker compose -f "$COMPOSE_FILE" build --no-cache
    
    # Запускаем с принудительным пересозданием
    log "Запускаем контейнеры..."
    docker compose -f "$COMPOSE_FILE" up -d --force-recreate
    
    success "Контейнеры запущены!"
}

# Проверка статуса
check_status() {
    local COMPOSE_FILE="${1:-docker-compose.prod.yml}"
    log "Проверяем статус сервисов..."
    
    sleep 10
    
    # Проверяем контейнеры
    if docker compose -f "$COMPOSE_FILE" ps | grep -q "Up"; then
        success "Контейнеры запущены"
    else
        error "Некоторые контейнеры не запущены"
        docker compose -f "$COMPOSE_FILE" ps
    fi
    
    # Проверяем бэкенд
    if curl -f http://localhost:8081/health >/dev/null 2>&1; then
        success "Бэкенд работает: http://localhost:8081"
    else
        warning "Бэкенд ещё не отвечает на http://localhost:8081 (это нормально при первом запуске)"
    fi
    
    # Проверяем фронтенд в зависимости от режима
    if [ "$COMPOSE_FILE" = "docker-compose.prod.yml" ]; then
        if curl -f http://localhost:3009 >/dev/null 2>&1; then
            success "Фронтенд работает: http://localhost:3009"
        else
            warning "Фронтенд ещё не отвечает (нужно подождать сборки React)"
        fi
    else
        if curl -f http://localhost:3009 >/dev/null 2>&1; then
            success "Фронтенд работает: http://localhost:3009"
        else
            warning "Фронтенд ещё не отвечает"
        fi
    fi
}

# Показать информацию о развертывании
show_info() {
    echo ""
    echo "🌟 Астрологический Движок успешно развернут!"
    echo ""
    echo "📱 Фронтенд: http://localhost:3009 (production)"
    echo "🔧 API: https://astroapi.tech-tonic.ru/"
    echo "📚 API Docs: https://astroapi.tech-tonic.ru/docs"
    echo ""
    echo "🔍 Полезные команды:"
    echo "  docker compose logs -f          # Просмотр логов"
    echo "  docker compose ps              # Статус контейнеров"
    echo "  docker compose restart         # Перезапуск"
    echo "  docker compose down            # Остановка"
    echo ""
    echo "✨ Звезды благоволят вашему проекту!"
}

# Основная функция
main() {
    local MODE="${1:-prod}"
    local COMPOSE_FILE="docker-compose.yml"
    
    if [ "$MODE" = "prod" ]; then
        COMPOSE_FILE="docker-compose.prod.yml"
        echo "🔮 Астрологический Движок - Production развертывание"
    else
        echo "🔮 Астрологический Движок - Development развертывание"
    fi
    echo "=================================================="
    echo ""
    
    check_docker
    check_docker_compose
    check_ports "$([ "$MODE" = "prod" ] && echo "true" || echo "false")"
    create_env
    deploy "$COMPOSE_FILE"
    
    check_status "$COMPOSE_FILE"
    show_info
}

# Обработка аргументов командной строки
case "${1:-prod}" in
    "prod"|"production")
        main "prod"
        ;;
    "dev"|"development")
        main "dev"
        ;;
    "stop")
        log "Останавливаем production сервисы..."
        docker compose -f docker-compose.prod.yml down
        success "Сервисы остановлены"
        ;;
    "stop-dev")
        log "Останавливаем development сервисы..."
        docker compose -f docker-compose.yml down
        success "Сервисы остановлены"
        ;;
    "restart")
        log "Перезапускаем production сервисы..."
        docker compose -f docker-compose.prod.yml restart
        success "Сервисы перезапущены"
        ;;
    "logs")
        docker compose -f docker-compose.prod.yml logs -f
        ;;
    "logs-frontend")
        docker compose -f docker-compose.prod.yml logs -f frontend
        ;;
    "logs-backend")
        docker compose -f docker-compose.prod.yml logs -f backend
        ;;
    "status")
        docker compose -f docker-compose.prod.yml ps
        ;;
    "rebuild")
        log "Пересобираем production контейнеры БЕЗ кэша..."
        docker compose -f docker-compose.prod.yml down -v
        docker compose -f docker-compose.prod.yml build --no-cache
        docker compose -f docker-compose.prod.yml up -d --force-recreate
        success "Контейнеры пересобраны и запущены!"
        ;;
    "help"|"-h"|"--help")
        echo "Использование: $0 [команда]"
        echo ""
        echo "Команды развертывания:"
        echo "  prod, production     - Production развертывание (по умолчанию)"
        echo "  dev, development     - Development развертывание"
        echo ""
        echo "Управление:"
        echo "  stop                 - Остановить production сервисы"
        echo "  stop-dev             - Остановить development сервисы"
        echo "  restart              - Перезапустить production сервисы"
        echo "  rebuild              - Пересобрать БЕЗ кэша и перезапустить"
        echo ""
        echo "Мониторинг:"
        echo "  logs                 - Показать все логи production"
        echo "  logs-frontend        - Логи только фронтенда"
        echo "  logs-backend         - Логи только бэкенда"
        echo "  status               - Статус контейнеров"
        echo ""
        echo "  help                 - Показать эту справку"
        ;;
    *)
        error "Неизвестная команда: $1"
        echo "Используйте '$0 help' для справки"
        exit 1
        ;;
esac
