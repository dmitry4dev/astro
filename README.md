# 🔮 Астрологический Движок

Профессиональный астрологический движок с бэкендом на FastAPI и фронтендом на React.

## ✨ Возможности

- 🌟 Расчет натальных карт с высокой точностью
- 🪐 Поддержка всех планет, включая Лилит и Селену
- 🏠 Расчет домов и аспектов
- 📊 Красивая визуализация SVG
- 🔗 Поделиться картой по ссылке
- 🌍 Автокомплит городов
- 📱 Адаптивный дизайн

## 🛠️ Технологии

### Backend
- **FastAPI** - современный веб-фреймворк
- **Flatlib** - астрологические расчеты
- **Swiss Ephemeris** - точные эфемериды
- **Python 3.11**

### Frontend
- **React 18** - пользовательский интерфейс
- **React Router** - навигация
- **CSS3** - стилизация с анимациями
- **SVG** - векторная графика

### DevOps
- **Docker** - контейнеризация
- **Docker Compose** - оркестрация

## 🚀 Быстрый старт

### Локальная разработка

1. **Клонируйте репозиторий:**
```bash
git clone <your-repo-url>
cd astro
```

2. **Запустите с Docker Compose:**
```bash
docker compose up --build -d
```

3. **Откройте приложение:**
- Фронтенд: http://[api](../OnlyFart/api)localhost:3001
- API: http://localhost:8081
- API Docs: http://localhost:8081/docs

### Развертывание на сервере

#### Вариант 1: Docker Compose (рекомендуется)

1. **На сервере установите Docker и Docker Compose:**
```bash
# Ubuntu/Debian
sudo apt update
sudo apt install docker.io docker compose-plugin

# CentOS/RHEL
sudo yum install docker docker compose-plugin
```

2. **Клонируйте проект:**
```bash
git clone <your-repo-url>
cd astro
```

3. **Настройте переменные окружения:**
```bash
# Создайте .env файл
echo "REACT_APP_API_URL=http://your-server-ip:8081" > frontend/.env
```

4. **Запустите:**
```bash
docker compose up --build -d
```

5. **Настройте Nginx (опционально):**
```bash
# Установите Nginx
sudo apt install nginx

# Создайте конфиг
sudo nano /etc/nginx/sites-available/astro
```

```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/ {
        proxy_pass http://localhost:8081/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/astro /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### Вариант 2: Прямая установка

1. **Установите зависимости:**
```bash
# Python
sudo apt install python3.11 python3.11-venv python3-pip

# Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install nodejs
```

2. **Настройте бэкенд:**
```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8081
```

3. **Настройте фронтенд:**
```bash
cd frontend
npm install
npm run build
npx serve -s build -l 3001
```

## 🔧 Конфигурация

### Порты
- **Фронтенд**: 3001
- **Бэкенд**: 8081

### Переменные окружения
```bash
# Frontend
REACT_APP_API_URL=http://localhost:8081

# Backend
PYTHONUNBUFFERED=1
```

## 📁 Структура проекта

```
astro/
├── backend/                 # FastAPI бэкенд
│   ├── main.py             # Основной файл API
│   ├── requirements.txt    # Python зависимости
│   └── Dockerfile         # Docker образ
├── frontend/               # React фронтенд
│   ├── src/
│   │   ├── components/    # React компоненты
│   │   ├── data/         # Данные городов
│   │   └── App.js        # Главный компонент
│   ├── package.json       # Node.js зависимости
│   └── Dockerfile        # Docker образ
├── docker compose.yml     # Оркестрация
├── .gitignore            # Git исключения
└── README.md            # Документация
```

## 🌐 API Endpoints

- `GET /chart` - Расчет натальной карты
- `POST /share` - Создание ссылки для карты
- `GET /shared/{chart_id}` - Получение карты по ID
- `GET /health` - Проверка здоровья API

## 🔒 Безопасность

- CORS настроен для локальной разработки
- Валидация входных данных
- Ограничение размера запросов

## 🐛 Отладка

### Логи контейнеров:
```bash
docker compose logs -f backend
docker compose logs -f frontend
```

### Перезапуск сервисов:
```bash
docker compose restart backend
docker compose restart frontend
```

### Очистка:
```bash
docker compose down
docker system prune -a
```

## 📞 Поддержка

При возникновении проблем:
1. Проверьте логи контейнеров
2. Убедитесь, что порты свободны
3. Проверьте переменные окружения

## 📄 Лицензия

MIT License

---

🌟 **Звезды благоволят вашему проекту!** ✨🔮