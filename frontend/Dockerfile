FROM node:18-alpine

WORKDIR /app

# Принимаем build аргументы
ARG REACT_APP_API_URL
ENV REACT_APP_API_URL=$REACT_APP_API_URL

# Настройки для React dev server (должен слушать на всех интерфейсах)
ENV HOST=0.0.0.0
ENV WDS_SOCKET_HOST=localhost
ENV WDS_SOCKET_PORT=3000

# Копирование package.json и package-lock.json
COPY package*.json ./

# Установка зависимостей
RUN npm install

# Копирование исходного кода
COPY . .

# Переменные окружения должны быть доступны при сборке
# Для production build раскомментируйте следующее:
# RUN npm run build
# RUN npm install -g serve
# CMD ["serve", "-s", "build", "-l", "3000"]

# Для dev режима (текущий вариант)
EXPOSE 3000
CMD ["npm", "start"]
